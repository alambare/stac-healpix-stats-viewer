import { useEffect, useState, useRef } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import config from '../../config.json';
import { searchItems } from '../api/stacApi';
// import { findCogAsset } from '../utils/assetUtils';
// import CogLayer from './CogLayer';
import { createPortal } from 'react-dom';

/**
 * Scene overlay component for rendering STAC items (footprints and COG assets)
 */
const SceneOverlay = ({ selectedCollection, collectionMetadata, temporalFilter, selectedAsset, onItemCountChange, theme }) => {
  const map = useMap();
  const [items, setItems] = useState([]);
  // const [cogLayers, setCogLayers] = useState([]);
  const layersRef = useRef([]);
  const fetchingRef = useRef(false);

  useEffect(() => {
    if (!selectedCollection) return;

    const fetchItemsData = async () => {
      if (fetchingRef.current) return;
      
      const bounds = map.getBounds();

      try {
        fetchingRef.current = true;
        
        const data = await searchItems({
          collection: selectedCollection,
          bounds: bounds,
          temporalFilter: temporalFilter,
          limit: config.search.itemLimit
        });
        
        setItems(data.features || []);
        
        // Update item count
        const totalItems = data.context?.matched || data.features?.length || 0;
        if (onItemCountChange) {
          onItemCountChange(totalItems);
        }
      } catch (err) {
        console.error('Error fetching scenes:', err);
      } finally {
        fetchingRef.current = false;
      }
    };

    const handleMapUpdate = () => {
      fetchItemsData();
    };

    handleMapUpdate();
    
    map.on('moveend', handleMapUpdate);
    map.on('zoomend', handleMapUpdate);

    return () => {
      map.off('moveend', handleMapUpdate);
      map.off('zoomend', handleMapUpdate);
    };
  }, [map, selectedCollection, temporalFilter]);

  useEffect(() => {
    // Clear previous layers
    layersRef.current.forEach(layer => {
      if (map.hasLayer(layer)) {
        map.removeLayer(layer);
      }
    });
    layersRef.current = [];
    
    // COG rendering disabled - just show footprints

    // Add footprint layers for each item
    items.forEach(item => {
      // Filter based on selected asset - if an asset is selected, only show items that have it
      if (selectedAsset && selectedAsset !== 'all') {
        if (!item.assets || !item.assets[selectedAsset]) {
          return; // Skip items that don't have the selected asset
        }
      }
      
      const geom = item.geometry;
      if (!geom || geom.type !== 'Polygon' || !geom.coordinates?.[0]) {
        return;
      }
      
      const coords = geom.coordinates[0];
      
      // Render footprint
      // Only show footprints, no COG rendering
      const fillOpacity = 0.1;
      const color = theme.colors.secondary;
      
      const polygon = L.polygon(coords.map(c => [c[1], c[0]]), {
        color: color,
        fillColor: color,
        fillOpacity: fillOpacity,
        weight: 2
      });
      
      // Build item_assets info from collection metadata
      const itemAssetsInfo = collectionMetadata?.item_assets 
        ? `<br/><br/><strong>Collection Item Assets:</strong><br/>${Object.entries(collectionMetadata.item_assets).map(([key, asset]) => {
            const desc = asset.description ? ` (${asset.description})` : '';
            return `- ${key}: ${asset.type || 'unknown'}${desc}`;
          }).join('<br/>')}`
        : '';
      
      polygon.bindPopup(`
        <strong>${item.id}</strong><br/>
        Collection: ${item.collection}<br/>
        <br/><strong>Item Assets:</strong><br/>
        ${Object.entries(item.assets || {}).map(([key, asset]) => 
          `- ${key}: <a href="${asset.href}" target="_blank">${asset.type || 'unknown'}</a>`
        ).join('<br/>')}
        ${itemAssetsInfo}
      `);
      
      polygon.addTo(map);
      layersRef.current.push(polygon);
    });

    return () => {
      layersRef.current.forEach(layer => {
        if (map.hasLayer(layer)) {
          map.removeLayer(layer);
        }
      });
      layersRef.current = [];
    };
  }, [items, map, theme, collectionMetadata, selectedAsset]);

  return null;
};

export default SceneOverlay;
