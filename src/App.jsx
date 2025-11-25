import React, { useState } from 'react';
import { useMapSelectors } from './components/hooks/useMapSelectors';
import { useAggregationData } from './components/hooks/useAggregationData';
import { useAggregations } from './components/hooks/useAggregations';
import { useCollections } from './components/hooks/useCollections';
import { useThemeState } from './components/hooks/useThemeState';
import { useMapState } from './components/hooks/useMapState';
import config from '../config.json';
import { layoutStyles } from './styles/themeStyles';
import MapLayout from './components/MapLayout';

function App() {
  const { isDarkMode, setIsDarkMode, theme } = useThemeState();
  const styles = layoutStyles(theme);
  const {
    mapBounds,
    setMapBounds,
    immediateMapBounds,
    setImmediateMapBounds,
    currentZoom,
    setCurrentZoom,
    mapRef
  } = useMapState(config.map.initialZoom);
  const [renderingMode, setRenderingMode] = useState('healpix');
  const [temporalFilter, setTemporalFilter] = useState({ start: '', end: '' });
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [itemCount, setItemCount] = useState(0);
  const [aggregationData, setAggregationData] = useState(null);
  const [levelMaxFrequency, setLevelMaxFrequency] = useState({});
  const tileCacheRef = React.useRef(new Map());
  const fetchingRef = React.useRef(new Set());

  const {
    availableCollections,
    selectedCollection,
    setSelectedCollection,
    collectionMetadata,
    setCollectionMetadata
  } = useCollections();
  const {
    availableLevels,
    availableAssets,
    aggregationByMode,
    allAvailableAggregations,
    availableModes,
    loading,
    error
  } = useAggregations(selectedCollection, availableCollections);

  if (loading) {
    return <div style={styles.loadingMessage}>Loading collection aggregations...</div>;
  }
  if (error) {
    return <div style={styles.errorMessage}>Error: {error}</div>;
  }
  if (availableLevels.length === 0 && renderingMode === 'healpix') {
    return <div style={styles.loadingMessage}>No aggregations available for this collection</div>;
  }
  return (
    <div className="App">
      <MapLayout
        styles={styles}
        theme={theme}
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
        renderingMode={renderingMode}
        setRenderingMode={setRenderingMode}
        availableCollections={availableCollections}
        selectedCollection={selectedCollection}
        setSelectedCollection={setSelectedCollection}
        availableModes={availableModes}
        currentZoom={currentZoom}
        temporalFilter={temporalFilter}
        setTemporalFilter={setTemporalFilter}
        selectedAsset={selectedAsset}
        setSelectedAsset={setSelectedAsset}
        availableAssets={availableAssets}
        availableLevels={availableLevels}
        itemCount={itemCount}
        aggregationData={aggregationData}
        mapBounds={mapBounds}
        setMapBounds={setMapBounds}
        immediateMapBounds={immediateMapBounds}
        setImmediateMapBounds={setImmediateMapBounds}
        setCurrentZoom={setCurrentZoom}
        mapRef={mapRef}
        allAvailableAggregations={allAvailableAggregations}
        collectionMetadata={collectionMetadata}
        tileCacheRef={tileCacheRef}
        fetchingRef={fetchingRef}
      />
    </div>
  );
}

export default App;
