import themeConfig from '../../theme.json';

/**
 * Get theme based on mode (light/dark)
 */
export const getTheme = (mode = 'light') => {
  return {
    colors: themeConfig[mode].colors,
    spacing: themeConfig.spacing,
    fontSize: themeConfig.fontSize,
    borderRadius: themeConfig.borderRadius,
    transitions: themeConfig.transitions,
    zIndex: themeConfig.zIndex
  };
};

/**
 * Sidebar styles with theme
 */
export const sidebarStyles = (theme) => ({
  container: {
    width: '250px',
    height: '100vh',
    background: theme.colors.backgroundAlt,
    borderRight: `1px solid ${theme.colors.border}`,
    overflowY: 'auto',
    overflowX: 'hidden',
    padding: theme.spacing.md,
    boxShadow: `2px 0 5px ${theme.colors.shadow}`,
    zIndex: theme.zIndex.sidebar,
    position: 'relative',
    flexShrink: 0
  },
  title: {
    margin: `0 0 ${theme.spacing.md} 0`,
    fontSize: theme.fontSize.xl,
    fontWeight: 'bold',
    color: theme.colors.text
  },
  subtitle: {
    margin: `${theme.spacing.md} 0 ${theme.spacing.md} 0`,
    fontSize: theme.fontSize.lg,
    fontWeight: 'bold',
    color: theme.colors.text
  },
  collectionSelector: {
    marginBottom: theme.spacing.md,
    paddingBottom: theme.spacing.md,
    borderBottom: `1px solid ${theme.colors.border}`
  },
  collectionLabel: {
    display: 'block',
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
    fontWeight: '500'
  },
  collectionDropdown: {
    width: '100%',
    padding: '8px',
    fontSize: theme.fontSize.base,
    background: theme.colors.background,
    color: theme.colors.text,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: theme.borderRadius.sm,
    cursor: 'pointer',
    transition: `all ${theme.transitions.fast}`,
    outline: 'none'
  },
  modeSelector: {
    marginBottom: theme.spacing.md,
    paddingBottom: theme.spacing.md,
    borderBottom: `1px solid ${theme.colors.border}`
  },
  modeButtons: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: theme.spacing.xs
  },
  modeButton: (isSelected, isEnabled) => ({
    padding: '8px 12px',
    fontSize: theme.fontSize.base,
    background: isSelected ? theme.colors.secondary : theme.colors.background,
    color: isSelected ? theme.colors.background : theme.colors.text,
    border: `1px solid ${isSelected ? theme.colors.secondary : theme.colors.border}`,
    borderRadius: theme.borderRadius.sm,
    cursor: isEnabled ? 'pointer' : 'not-allowed',
    transition: `all ${theme.transitions.fast}`,
    fontWeight: isSelected ? 'bold' : 'normal',
    opacity: isEnabled ? 1 : 0.4,
    textAlign: 'center'
  }),
  temporalFilter: {
    marginBottom: theme.spacing.md,
    paddingBottom: theme.spacing.md,
    borderBottom: `1px solid ${theme.colors.border}`
  },
  temporalInputs: {
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing.xs
  },
  temporalInput: {
    width: '100%',
    padding: '8px',
    fontSize: theme.fontSize.base,
    background: theme.colors.background,
    color: theme.colors.text,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: theme.borderRadius.sm,
    outline: 'none'
  },
  clearButton: {
    marginTop: theme.spacing.xs,
    padding: '6px 12px',
    fontSize: theme.fontSize.sm,
    background: theme.colors.background,
    color: theme.colors.error,
    border: `1px solid ${theme.colors.error}`,
    borderRadius: theme.borderRadius.sm,
    cursor: 'pointer',
    transition: `all ${theme.transitions.fast}`,
    width: '100%'
  },
  assetSelector: {
    marginBottom: theme.spacing.md,
    paddingBottom: theme.spacing.md,
    borderBottom: `1px solid ${theme.colors.border}`
  },
  assetDescription: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    margin: `${theme.spacing.xs} 0 0 0`,
    fontStyle: 'italic'
  },
  checkboxContainer: {
    marginBottom: theme.spacing.md
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    fontSize: theme.fontSize.md,
    cursor: 'pointer',
    color: theme.colors.text
  },
  checkbox: {
    marginRight: '8px'
  },
  description: {
    marginBottom: theme.spacing.md
  },
  descriptionText: {
    fontSize: theme.fontSize.base,
    color: theme.colors.textSecondary,
    margin: `0 0 ${theme.spacing.sm} 0`
  },
  levelButton: (isSelected, autoLevel) => ({
    width: '100%',
    padding: '12px',
    marginBottom: '8px',
    border: isSelected ? `2px solid ${theme.colors.secondary}` : `1px solid ${theme.colors.border}`,
    background: isSelected ? (theme.colors.background === 'white' ? theme.colors.backgroundAlt : '#1a3a5a') : theme.colors.background,
    borderRadius: theme.borderRadius.sm,
    cursor: 'pointer',
    textAlign: 'left',
    fontSize: theme.fontSize.lg,
    fontWeight: isSelected ? 'bold' : 'normal',
    transition: `all ${theme.transitions.fast}`,
    opacity: autoLevel ? 0.7 : 1,
    color: theme.colors.text
  }),
  levelButtonHover: {
    background: theme.colors.backgroundAlt
  },
  levelTitle: {
    fontWeight: 'bold',
    marginBottom: '4px',
    color: theme.colors.text
  },
  levelInfo: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary
  }
});

/**
 * Timeline slicer styles with theme
 */
export const timelineSlicerStyles = (theme, showHistogram) => ({
  container: {
    position: 'absolute',
    left: '50%',
    bottom: '30px',
    transform: 'translateX(-50%)',
    background: theme.colors.background !== 'white'
      ? 'rgba(24, 24, 32, 0.75)'
      : 'rgba(255, 255, 255, 0.65)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    borderRadius: '18px',
    boxShadow: '0 2px 16px 0 rgba(0,0,0,0.10)',
    padding: showHistogram ? '10px 24px 18px 24px' : '10px 24px',
    zIndex: 1200,
    minWidth: 0,
    // Responsive width: shrink more on small screens, always leave room for InfoPanel (260px + 15px + 12px)
    width: 'clamp(220px, 70vw, calc(100vw - 287px))',
    maxWidth: 'calc(1200px - 287px)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
    overflow: 'visible',
    pointerEvents: 'none',
  }
});

/**
 * Info panel styles with theme
 */
export const infoPanelStyles = (theme) => ({
  container: {
    position: 'absolute',
    bottom: '30px',
    right: '15px',
    zIndex: theme.zIndex.infoPanel,
    background: theme.colors.background === 'white'
      ? 'rgba(255,255,255,0.65)'
      : 'rgba(24,24,32,0.75)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    borderRadius: '12px',
    boxShadow: '0 2px 16px 0 rgba(0,0,0,0.10)',
    padding: '8px 14px',
    width: '200px', // moderate width
    border: 'none',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '4px',
    pointerEvents: 'auto',
  },
  title: {
    margin: `0 0 ${theme.spacing.sm} 0`,
    fontSize: theme.fontSize.lg,
    fontWeight: 'bold',
    color: theme.colors.text
  },
  sectionTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
    marginBottom: theme.spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  infoRow: {
    fontSize: theme.fontSize.base,
    marginBottom: theme.spacing.xs,
    color: theme.colors.text
  },
  legend: {
    marginTop: theme.spacing.sm,
    width: '100%',
    fontSize: '1em',
  },
  legendTitle: {
    fontSize: theme.fontSize.sm,
    marginBottom: theme.spacing.xs,
    fontWeight: 'bold',
    color: theme.colors.text
  },
  legendGradient: {
    height: '14px',
    width: '100%',
    background: 'linear-gradient(to right, rgb(0,0,255), rgb(0,255,255), rgb(0,255,0), rgb(255,255,0), rgb(255,0,0))',
    borderRadius: '4px',
    margin: 0,
    padding: 0,
    display: 'block',
    alignSelf: 'stretch',
    boxSizing: 'border-box',
  },
  legendLabels: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: theme.fontSize.xs,
    color: theme.colors.textSecondary
  },
  loading: {
    fontSize: theme.fontSize.base,
    color: theme.colors.textSecondary
  }
});

/**
 * Tooltip styles with theme
 */
export const tooltipStyles = (theme) => ({
  container: {
    position: 'absolute',
    background: theme.colors.overlay,
    color: theme.colors.background === 'white' ? 'white' : theme.colors.text,
    padding: '8px 12px',
    borderRadius: theme.borderRadius.sm,
    fontSize: theme.fontSize.base,
    pointerEvents: 'none',
    zIndex: theme.zIndex.tooltip,
    whiteSpace: 'nowrap',
    boxShadow: `0 2px 8px ${theme.colors.shadow}`
  }
});

/**
 * Main layout styles with theme
 */
export const layoutStyles = (theme) => ({
  container: {
    height: '100vh',
    width: '100vw',
    display: 'flex',
    overflow: 'hidden'
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
    height: '100vh',
    overflow: 'hidden'
  },
  mapStyle: {
    height: '100%',
    width: '100%'
  },
  loadingMessage: {
    padding: theme.spacing.md,
    color: theme.colors.text
  },
  errorMessage: {
    padding: theme.spacing.md,
    color: theme.colors.error
  }
});

/**
 * Theme toggle button styles
 */
export const themeToggleStyles = (theme) => ({
  button: {
    position: 'absolute',
    top: '10px',
    left: '270px',
    zIndex: theme.zIndex.themeToggle,
    background: theme.colors.background,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: theme.borderRadius.sm,
    padding: '8px 12px',
    cursor: 'pointer',
    fontSize: theme.fontSize.base,
    color: theme.colors.text,
    boxShadow: `0 2px 4px ${theme.colors.shadow}`,
    transition: `all ${theme.transitions.fast}`,
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  },
  buttonHover: {
    background: theme.colors.backgroundAlt,
    boxShadow: `0 2px 6px ${theme.colors.shadowHover}`
  }
});
