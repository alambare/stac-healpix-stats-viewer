import React from 'react';
import { themeToggleStyles } from '../styles/themeStyles';

/**
 * Theme toggle button component
 */
const ThemeToggle = ({ theme, isDark, onToggle }) => {
  const styles = themeToggleStyles(theme);
  const [isHovered, setIsHovered] = React.useState(false);

  return (
    <button
      onClick={onToggle}
      style={{
        ...styles.button,
        ...(isHovered ? styles.buttonHover : {})
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <span>{isDark ? '☀️' : '🌙'}</span>
      <span style={{ color: theme.colors.text }}>{isDark ? 'Light' : 'Dark'} Mode</span>
    </button>
  );
};

export default ThemeToggle;
