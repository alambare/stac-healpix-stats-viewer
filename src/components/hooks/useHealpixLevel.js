import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Custom hook to manage HEALPix level state and auto-level logic
 */
export function useHealpixLevel({ availableLevels, currentZoom, autoLevelDefault = true }) {
  const [autoLevel, setAutoLevel] = useState(autoLevelDefault);
  const [selectedLevel, setSelectedLevel] = useState(
    availableLevels && availableLevels.length > 0 ? availableLevels[0] : null
  );
  const currentLevelRef = useRef(selectedLevel ? selectedLevel.level : null);

  // Auto-adjust HEALPix level based on zoom
  useEffect(() => {
    if (!autoLevel || !availableLevels || availableLevels.length === 0) return;
    const desiredLevel = Math.min(
      currentZoom,
      availableLevels[availableLevels.length - 1].level
    );
    const closestLevel = availableLevels.reduce((prev, curr) => {
      return Math.abs(curr.level - desiredLevel) < Math.abs(prev.level - desiredLevel) ? curr : prev;
    });
    if (selectedLevel?.level !== closestLevel.level) {
      currentLevelRef.current = closestLevel.level;
      setSelectedLevel(closestLevel);
    }
  }, [autoLevel, availableLevels, currentZoom, selectedLevel]);

  // Handler for manual level selection
  const handleLevelSelect = useCallback((level) => {
    setAutoLevel(false);
    setSelectedLevel(level);
  }, []);

  // Update ref when selectedLevel changes
  useEffect(() => {
    if (selectedLevel) {
      currentLevelRef.current = selectedLevel.level;
    }
  }, [selectedLevel]);

  return {
    autoLevel,
    setAutoLevel,
    selectedLevel,
    setSelectedLevel,
    handleLevelSelect,
    currentLevelRef
  };
}
