import { useState, useRef } from 'react';

/**
 * Custom hook to manage map-related state for HEALPixMap
 */
export function useMapState(initialZoom = 2) {
  const [mapBounds, setMapBounds] = useState(null);
  const [immediateMapBounds, setImmediateMapBounds] = useState(null);
  const [currentZoom, setCurrentZoom] = useState(initialZoom);
  const mapRef = useRef(null);
  return {
    mapBounds,
    setMapBounds,
    immediateMapBounds,
    setImmediateMapBounds,
    currentZoom,
    setCurrentZoom,
    mapRef
  };
}
