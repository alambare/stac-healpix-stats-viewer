import { useMapEvents } from 'react-leaflet';

/**
 * Component to track map movement immediately (no debouncing)
 * Used for instant cache rendering during pan/zoom
 */
const MapMoveHandler = ({ onBoundsChange }) => {
  useMapEvents({
    move: (e) => {
      const bounds = e.target.getBounds();
      onBoundsChange(bounds);
    },
    zoom: (e) => {
      const bounds = e.target.getBounds();
      onBoundsChange(bounds);
    }
  });
  
  return null;
};

export default MapMoveHandler;
