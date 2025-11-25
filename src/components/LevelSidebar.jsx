import React from 'react';
import { useHealpixLevelContext } from './hooks/HealpixLevelContext';
import { sidebarStyles } from '../styles/themeStyles';
import config from '../../config.json';

/**
 * Sidebar component for HEALPix level selection
 */
const LevelSidebar = ({ 
  availableCollections,
  selectedCollection,
  onCollectionSelect,
  renderingMode,
  onRenderingModeChange,
  availableModes,
  currentZoom,
  temporalFilter,
  onTemporalFilterChange,
  selectedAsset,
  onAssetSelect,
  availableAssets,
  theme
}) => {
  // Use context for HEALPix level state
  const healpix = useHealpixLevelContext();
  const styles = sidebarStyles(theme);
  
  const modeLabels = {
    healpix: 'HEALPix',
    scene: 'Scene'
  };
  
  // Scene mode requires minimum zoom from config
  const minZoomForScene = config.visualization.sceneMinZoom;
  const isSceneAvailable = currentZoom >= minZoomForScene;
  
  return (
    <div style={styles.container}>
      <h2 style={styles.title}>
        STAC Viewer
      </h2>
      
      {availableCollections.length > 0 && (
        <div style={styles.collectionSelector}>
          <label style={styles.collectionLabel}>
            Collection:
          </label>
          <select
            value={selectedCollection || ''}
            onChange={(e) => onCollectionSelect(e.target.value)}
            style={styles.collectionDropdown}
          >
            {availableCollections.map(collection => (
              <option key={collection.id} value={collection.id}>
                {collection.title || collection.id}
              </option>
            ))}
          </select>
        </div>
      )}
      
      {/* Temporal filter moved to TimelineSlicer overlay */}
      
      <div style={styles.modeSelector}>
        <label style={styles.collectionLabel}>
          Rendering Mode:
        </label>
        <div style={styles.modeButtons}>
          {Object.keys(modeLabels).map(mode => {
            const isEnabled = mode === 'scene' 
              ? (availableModes[mode] && isSceneAvailable)
              : availableModes[mode];
            
            return (
              <button
                key={mode}
                onClick={() => isEnabled && onRenderingModeChange(mode)}
                disabled={!isEnabled}
                style={styles.modeButton(renderingMode === mode, isEnabled)}
                title={mode === 'scene' && !isSceneAvailable 
                  ? `Zoom to level ${minZoomForScene}+ to enable Scene mode (current: ${currentZoom})`
                  : ''}
              >
                {modeLabels[mode]}
              </button>
            );
          })}
        </div>
      </div>
      
      {/* Asset to Display selector removed: only footprints are shown in scene mode */}
      
      {renderingMode === 'healpix' && healpix && (
        <>
          <h2 style={styles.subtitle}>
            HEALPix Levels
          </h2>
          <div style={styles.checkboxContainer}>
            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={healpix.autoLevel}
                onChange={(e) => healpix.setAutoLevel(e.target.checked)}
                style={styles.checkbox}
              />
              Auto-adjust level on zoom
            </label>
          </div>
          <div style={styles.description}>
            <p style={styles.descriptionText}>
              Select a resolution level:
            </p>
          </div>
          {healpix.availableLevels.map(level => {
            const isSelected = healpix.selectedLevel?.level === level.level;
            return (
              <button
                key={level.name}
                onClick={() => healpix.handleLevelSelect(level)}
                style={styles.levelButton(isSelected, healpix.autoLevel)}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    Object.assign(e.target.style, styles.levelButtonHover);
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.target.style.background = styles.levelButton(false, healpix.autoLevel).background;
                  }
                }}
              >
                <div style={styles.levelTitle}>
                  Level {level.level}
                </div>
                <div style={styles.levelInfo}>
                  nside: {level.nside}
                </div>
                <div style={styles.levelInfo}>
                  cells: {12 * level.nside * level.nside}
                </div>
              </button>
            );
          })}
        </>
      )}
    </div>
  );
};

export default LevelSidebar;
