import { useState } from 'react';
import { getTheme } from '../../styles/themeStyles';

/**
 * Custom hook to manage theme state for HEALPixMap
 */
export function useThemeState() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const theme = getTheme(isDarkMode ? 'dark' : 'light');
  return {
    isDarkMode,
    setIsDarkMode,
    theme
  };
}
