/**
 * Utility functions for formatting dates and times
 */

/**
 * Format a date string to ISO 8601 datetime with start of day
 */
export const formatDateStart = (dateString) => {
  return dateString ? `${dateString}T00:00:00Z` : null;
};

/**
 * Format a date string to ISO 8601 datetime with end of day
 */
export const formatDateEnd = (dateString) => {
  return dateString ? `${dateString}T23:59:59Z` : null;
};

/**
 * Format temporal filter to ISO 8601 interval with open bounds support
 */
export const formatTemporalInterval = (temporalFilter) => {
  if (!temporalFilter.start && !temporalFilter.end) {
    return null;
  }
  
  const start = formatDateStart(temporalFilter.start) || '..';
  const end = formatDateEnd(temporalFilter.end) || '..';
  
  return `${start}/${end}`;
};

/**
 * Convert Leaflet bounds to bbox array [west, south, east, north]
 * @param {Object} bounds - Leaflet bounds object
 * @param {number} bufferPercent - Optional buffer percentage to expand bounds (e.g., 20 for 20%)
 */
export const boundsToBbox = (bounds, bufferPercent = 0) => {
  const west = bounds.getWest();
  const south = bounds.getSouth();
  const east = bounds.getEast();
  const north = bounds.getNorth();
  
  let w = west, s = south, e = east, n = north;
  if (bufferPercent > 0) {
    const latSpan = north - south;
    const lonSpan = east - west;
    const latBuffer = (latSpan * bufferPercent) / 100;
    const lonBuffer = (lonSpan * bufferPercent) / 100;
    w = west - lonBuffer;
    s = south - latBuffer;
    e = east + lonBuffer;
    n = north + latBuffer;
  }
  // Clamp after buffer
  w = Math.max(-180, Math.min(180, w));
  e = Math.max(-180, Math.min(180, e));
  s = Math.max(-90, Math.min(90, s));
  n = Math.max(-90, Math.min(90, n));
  return [w, s, e, n];
};
