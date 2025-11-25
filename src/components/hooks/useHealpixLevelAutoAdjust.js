// src/components/hooks/useHealpixLevelAutoAdjust.js
import { useEffect } from 'react';

export function useHealpixLevelAutoAdjust(autoLevel, availableLevels, currentZoom, selectedLevel, setSelectedLevel, currentLevelRef) {
  useEffect(() => {
    if (!autoLevel || availableLevels.length === 0) return;
    const desiredLevel = Math.min(
      currentZoom,
      availableLevels[availableLevels.length - 1].level
    );
    const closestLevel = availableLevels.reduce((prev, curr) => {
      return Math.abs(curr.level - desiredLevel) < Math.abs(prev.level - desiredLevel) ? curr : prev;
    });
    if (selectedLevel?.level !== closestLevel.level) {
      if (currentLevelRef) currentLevelRef.current = closestLevel.level;
      setSelectedLevel(closestLevel);
    }
  }, [autoLevel, availableLevels, currentZoom, selectedLevel, setSelectedLevel, currentLevelRef]);
}
