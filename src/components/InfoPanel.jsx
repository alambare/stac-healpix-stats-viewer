import React from 'react';
import { useHealpixLevelContext } from './hooks/HealpixLevelContext';
import { infoPanelStyles } from '../styles/themeStyles';

/**
 * Info panel component showing current HEALPix level statistics
 */
const InfoPanel = ({ currentZoom, bucketCount, maxFrequency, itemCount, renderingMode, theme }) => {
  const styles = infoPanelStyles(theme);
  // Use context for HEALPix state if in healpix mode
  const healpix = renderingMode === 'healpix' ? useHealpixLevelContext() : {};
  const selectedLevel = renderingMode === 'healpix' ? healpix?.selectedLevel : undefined;
  const autoLevel = renderingMode === 'healpix' ? healpix?.autoLevel : undefined;

  // Determine mode title and rendering-specific info
  const getModeTitle = () => {
    switch (renderingMode) {
      case 'healpix':
        return selectedLevel ? `HEALPix Level ${selectedLevel.level}` : 'HEALPix';
      case 'scene':
        return 'Scene View';
      default:
        return 'Loading...';
    }
  };

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>
        {getModeTitle()}
      </h3>

      {/* Mode-specific attributes */}
      {renderingMode === 'healpix' && selectedLevel && bucketCount !== undefined && (
        <>
          <div style={styles.infoRow}>
            <strong>nside:</strong> {selectedLevel.nside}
          </div>
          <div style={styles.infoRow}>
            <strong>Cells:</strong> {bucketCount}
          </div>
          {/* Max frequency removed as requested */}
          <div style={styles.legend}>
            <div style={styles.legendTitle}>Cell Density:</div>
            <div style={{ ...styles.legendGradient, width: '100%' }}></div>
            <div style={styles.legendLabels}>
              <span>{bucketCount > 0 ? 1 : 0}</span>
              <span>{maxFrequency.toLocaleString()}</span>
            </div>
          </div>
        </>
      )}

      {renderingMode === 'scene' && (
        <>
          <div style={styles.sectionTitle}>Scene Attributes</div>
          <div style={styles.infoRow}>
            <strong>Items displayed:</strong> {itemCount !== undefined ? itemCount.toLocaleString() : 0}
          </div>
        </>
      )}

      {/* Generic attributes */}
      {(renderingMode === 'healpix' || renderingMode === 'scene') && (
        <>
          <div style={{...styles.sectionTitle, marginTop: '15px'}}>General</div>
          <div style={styles.infoRow}>
            <strong>Zoom:</strong> {currentZoom} {autoLevel && renderingMode === 'healpix' && '(auto)'}
          </div>
          <div style={styles.infoRow}>
            <strong>Total items:</strong> {itemCount !== undefined ? itemCount.toLocaleString() : 0}
          </div>
        </>
      )}

      {!selectedLevel && renderingMode === 'healpix' && (
        <div style={styles.loading}>Loading data...</div>
      )}
    </div>
  );
};

export default InfoPanel;
