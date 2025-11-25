import { useRef } from 'react';
import { useMapEvents } from 'react-leaflet';
import config from '../../config.json';

/**
 * Component to handle Leaflet map events with debouncing
 */
const MapEventsHandler = ({ onBoundsChange, onZoomChange }) => {
  const lastUpdateRef = useRef({ bounds: null, zoom: null });
  
  const map = useMapEvents({
    moveend: () => {
      const bounds = map.getBounds();
      const zoom = map.getZoom();
      
      // Debounce: only update if bounds changed significantly
      const prev = lastUpdateRef.current;
      if (prev.bounds) {
        const deltaLat = Math.abs(bounds.getNorth() - prev.bounds.getNorth());
        const deltaLon = Math.abs(bounds.getEast() - prev.bounds.getEast());
        const thresholdPercent = config.performance.movementThresholdPercent / 100;
        // Only update if moved more than threshold of the view
        if (deltaLat < thresholdPercent * (bounds.getNorth() - bounds.getSouth()) && 
            deltaLon < thresholdPercent * (bounds.getEast() - bounds.getWest())) {
          return;
        }
      }
      
      lastUpdateRef.current = { bounds, zoom };
      onBoundsChange(bounds);
      onZoomChange(zoom);
    },
    zoomend: () => {
      const bounds = map.getBounds();
      const zoom = map.getZoom();
      lastUpdateRef.current = { bounds, zoom };
      onBoundsChange(bounds);
      onZoomChange(zoom);
    }
  });
  
  return null;
};

export default MapEventsHandler;
