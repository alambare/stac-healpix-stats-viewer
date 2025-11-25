// Utility functions for HEALPixCanvasOverlay rendering and geometry
import { healpixToCorners } from '../utils/healpixUtils';

/**
 * Returns polygon corners for a HEALPix cell
 */
export function getHealpixCellCorners(nside, pixelIndex) {
  return healpixToCorners(nside, pixelIndex);
}

/**
 * Returns bounding box for a set of corners
 */
export function getBoundingBox(corners) {
  const lats = corners.map(c => c[0]);
  const lons = corners.map(c => c[1]);
  return {
    minLat: Math.min(...lats),
    maxLat: Math.max(...lats),
    minLon: Math.min(...lons),
    maxLon: Math.max(...lons)
  };
}

/**
 * Determines if a point is inside a bounding box (with antimeridian support)
 */
export function isPointInBoundingBox(lat, lon, bbox) {
  if (lat < bbox.minLat || lat > bbox.maxLat) return false;
  if (bbox.maxLon - bbox.minLon > 180) {
    // Crosses antimeridian
    return lon >= bbox.minLon || lon <= bbox.maxLon;
  } else {
    return lon >= bbox.minLon && lon <= bbox.maxLon;
  }
}
