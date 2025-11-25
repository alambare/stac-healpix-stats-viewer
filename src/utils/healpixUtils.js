import * as healpix from '@hscmap/healpix';

/**
 * Convert HEALPix pixel index to corner coordinates
 * @param {number} nside - HEALPix nside parameter
 * @param {number} pixelIndex - HEALPix pixel index
 * @returns {Array<[number, number]>|null} Array of [lat, lon] corners or null if error
 */
export const healpixToCorners = (nside, pixelIndex) => {
  try {
    const cornerVectors = healpix.corners_nest(nside, pixelIndex);
    
    const latLonCorners = cornerVectors.map(corner => {
      const angResult = healpix.vec2ang(corner);
      const theta = angResult.theta;
      const phi = angResult.phi;
      
      const lat = 90 - (theta * 180 / Math.PI);
      let lon = (phi * 180 / Math.PI);
      if (lon > 180) lon -= 360;
      
      return [lat, lon];
    });
    
    return latLonCorners;
  } catch (error) {
    console.error(`Error getting corners for pixel ${pixelIndex}:`, error);
    return null;
  }
};

/**
 * Get color for frequency value using gradient
 * @param {number} frequency - Frequency value
 * @param {number} maxFreq - Maximum frequency for normalization
 * @returns {string} RGB color string
 */
export const getColorForFrequency = (frequency, maxFreq) => {
  const ratio = frequency / maxFreq;
  
  // Smooth gradient from blue to red
  const r = Math.round(ratio * 255);
  const g = Math.round((1 - Math.abs(ratio - 0.5) * 2) * 255);
  const b = Math.round((1 - ratio) * 255);
  
  return `rgb(${r}, ${g}, ${b})`;
};
