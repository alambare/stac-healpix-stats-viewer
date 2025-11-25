

import React, { useEffect, useRef, useState } from 'react';
import { useMap } from 'react-leaflet';
import { getHealpixCellCorners, getBoundingBox, isPointInBoundingBox } from '../utils/healpixRenderUtils';
import { tooltipStyles } from '../styles/themeStyles';
import config from '../../config.json';
import { useHealpixLevelContext } from './hooks/HealpixLevelContext';

const HEALPixCanvasOverlay = ({ buckets, maxFrequency, theme, children }) => {
  // Debug: log props and context
  // ...existing code...
  // Use shared context for HEALPix level state
  const { selectedLevel } = useHealpixLevelContext();
  // ...existing code...
  const nside = selectedLevel?.nside;
  const level = selectedLevel?.level;
  const map = useMap();
  const canvasRef = useRef(null);
  const layerRef = useRef(null);
  const [hoverInfo, setHoverInfo] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const styles = tooltipStyles(theme);

  // Provide context to children (e.g., LevelSidebar)
  // Only wrap children if present
  const content = (
    <>
      {hoverInfo && !window.__HISTOGRAM_HOVER__ && (
        <div
          style={{
            ...styles.container,
            position: 'fixed',
            left: mousePos.x + 15,
            top: mousePos.y + 15,
            pointerEvents: 'none',
            display: window.__HISTOGRAM_HOVER__ ? 'none' : 'block',
          }}
        >
          <div><strong>Cell ID:</strong> {hoverInfo.cellId}</div>
          <div><strong>Frequency:</strong> {hoverInfo.frequency.toLocaleString()}</div>
        </div>
      )}
      {children}
    </>
  );
  // Create canvas layer once on mount
  useEffect(() => {
    // ...existing code...
    if (!map) return;
    const CanvasLayer = L.Layer.extend({
      onAdd: function(map) {
        const canvas = L.DomUtil.create('canvas', 'healpix-canvas-layer');
        const size = map.getSize();
        canvas.width = size.x;
        canvas.height = size.y;
        canvas.style.position = 'absolute';
        canvas.style.zIndex = 200;
        this._canvas = canvas;
        this._map = map;
        canvasRef.current = canvas;
        map.getPanes().overlayPane.appendChild(canvas);
        map.on('resize', this._resize, this);
      },
      onRemove: function(map) {
        L.DomUtil.remove(this._canvas);
        map.off('resize', this._resize, this);
        canvasRef.current = null;
      },
      _resize: function() {
        const size = this._map.getSize();
        this._canvas.width = size.x;
        this._canvas.height = size.y;
      }
    });
    layerRef.current = new CanvasLayer();
    layerRef.current.addTo(map);
    // Add mouse move handler for hover detection
    const handleMouseMove = (e) => {
      const canvas = canvasRef.current;
      if (!canvas || !buckets || buckets.length === 0) {
        setHoverInfo(null);
        return;
      }
      const point = map.mouseEventToLatLng(e.originalEvent);
      const lat = point.lat;
      const lon = point.lng;
      let foundCell = null;
      for (const bucket of buckets) {
        if (!bucket || bucket.key === undefined) continue;
        const pixelIndex = Math.floor(bucket.key);
        const corners = getHealpixCellCorners(nside, pixelIndex);
        if (!corners) continue;
        const bbox = getBoundingBox(corners);
        if (isPointInBoundingBox(lat, lon, bbox)) {
          foundCell = {
            cellId: pixelIndex,
            frequency: bucket.frequency
          };
          break;
        }
      }
      if (foundCell) {
        setHoverInfo(foundCell);
        setMousePos({ x: e.originalEvent.clientX, y: e.originalEvent.clientY });
      } else {
        setHoverInfo(null);
      }
    };
    map.on('mousemove', handleMouseMove);
    // ...existing code...
    return () => {
      // ...existing code...
      if (layerRef.current) {
        map.removeLayer(layerRef.current);
        layerRef.current = null;
      }
      map.off('mousemove', handleMouseMove);
    };
  }, [map, buckets, nside]);



  // Render buckets whenever they change
  useEffect(() => {
    // ...existing code...
    if (!map || !canvasRef.current || !buckets || buckets.length === 0) {
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
      return;
    }
    // ...existing code...
    function drawPolygon(ctx, map, corners, frequency, maxFrequency) {
      ctx.beginPath();
      let first = true;
      corners.forEach(([lat, lon]) => {
        const point = map.latLngToContainerPoint([lat, lon]);
        if (first) {
          ctx.moveTo(point.x, point.y);
          first = false;
        } else {
          ctx.lineTo(point.x, point.y);
        }
      });
      ctx.closePath();
      const ratio = frequency / maxFrequency;
      const r = Math.round(ratio * 255);
      const g = Math.round((1 - Math.abs(ratio - 0.5) * 2) * 255);
      const b = Math.round((1 - ratio) * 255);
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${config.visualization.cellOpacity})`;
      ctx.fill();
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }
    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const size = map.getSize();
      const topLeft = map.containerPointToLayerPoint([0, 0]);
      L.DomUtil.setPosition(canvas, topLeft);
      if (canvas.width !== size.x || canvas.height !== size.y) {
        canvas.width = size.x;
        canvas.height = size.y;
      }
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      buckets.forEach(bucket => {
        if (!bucket || bucket.key === undefined || bucket.frequency === undefined) return;
        const pixelIndex = Math.floor(bucket.key);
        const frequency = bucket.frequency;
        const corners = getHealpixCellCorners(nside, pixelIndex);
        if (!corners) return;
        const lons = corners.map(c => c[1]);
        const minLon = Math.min(...lons);
        const maxLon = Math.max(...lons);
        if (maxLon - minLon > 180) {
          const westCorners = corners.map(([lat, lon]) => [lat, lon < 0 ? lon : lon - 360]);
          const eastCorners = corners.map(([lat, lon]) => [lat, lon > 0 ? lon : lon + 360]);
          drawPolygon(ctx, map, westCorners, frequency, maxFrequency);
          drawPolygon(ctx, map, eastCorners, frequency, maxFrequency);
        } else {
          drawPolygon(ctx, map, corners, frequency, maxFrequency);
        }
      });
    };
    render();
    // ...existing code...
    let rafId = null;
    const handleMapUpdate = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(render);
    };
    map.on('move', handleMapUpdate);
    map.on('zoom', handleMapUpdate);
    map.on('moveend', handleMapUpdate);
    map.on('zoomend', handleMapUpdate);
    map.on('zoomstart', handleMapUpdate);
    map.on('resize', handleMapUpdate);
    return () => {
      // ...existing code...
      if (rafId) cancelAnimationFrame(rafId);
      map.off('move', handleMapUpdate);
      map.off('zoom', handleMapUpdate);
      map.off('moveend', handleMapUpdate);
      map.off('zoomend', handleMapUpdate);
      map.off('zoomstart', handleMapUpdate);
      map.off('resize', handleMapUpdate);
    };
  }, [map, buckets, nside, maxFrequency, level]);

  // ...existing code...
  return content;
}

export default HEALPixCanvasOverlay;