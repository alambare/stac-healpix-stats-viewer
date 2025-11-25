import React, { createContext, useContext } from 'react';

// Context for HEALPix level state
export const HealpixLevelContext = createContext(null);

export function useHealpixLevelContext() {
  return useContext(HealpixLevelContext);
}
