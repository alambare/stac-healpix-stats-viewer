import React from 'react';
import { useHealpixLevel } from './hooks/useHealpixLevel';
import { HealpixLevelContext } from './hooks/HealpixLevelContext';

export function HealpixLevelProvider({ availableLevels, currentZoom, children }) {

  const levelState = useHealpixLevel({ availableLevels, currentZoom });
  return (
    <HealpixLevelContext.Provider value={{ ...levelState, availableLevels }}>
      {children}
    </HealpixLevelContext.Provider>
  );
}
