import React from 'react';
import { useHealpixLevelContext } from './hooks/HealpixLevelContext';
import { useMapSelectors } from './hooks/useMapSelectors';
import { useAggregationData } from './hooks/useAggregationData';
import LevelSidebar from './LevelSidebar';
import { HealpixLevelProvider } from './HealpixLevelProvider.jsx';
import ThemeToggle from './ThemeToggle';
import InfoPanel from './InfoPanel';
import TimelineSlicer from './TimelineSlicer';
import MapEventsHandler from './MapEventsHandler';
import MapMoveHandler from './MapMoveHandler';
import HEALPixCanvasOverlay from './HEALPixCanvasOverlay';
import SceneOverlay from './SceneOverlay';
import { MapContainer, TileLayer } from 'react-leaflet';
import config from '../../config.json';


const MapLayout = (props) => {
  const {
    styles,
    theme,
    isDarkMode,
    setIsDarkMode,
    renderingMode,
    setRenderingMode,
    availableCollections,
    selectedCollection,
    setSelectedCollection,
    availableModes,
    currentZoom,
    temporalFilter,
    setTemporalFilter,
    selectedAsset,
    setSelectedAsset,
    availableAssets,
    availableLevels,
    mapBounds,
    setMapBounds,
    immediateMapBounds,
    setImmediateMapBounds,
    setCurrentZoom,
    mapRef,
    allAvailableAggregations,
    collectionMetadata,
    tileCacheRef,
    fetchingRef,
  } = props;

  return (
    <div style={styles.container}>
      <HealpixLevelProvider availableLevels={availableLevels} currentZoom={currentZoom}>
        <LevelSidebar
          availableCollections={availableCollections}
          selectedCollection={selectedCollection}
          onCollectionSelect={setSelectedCollection}
          renderingMode={renderingMode}
          onRenderingModeChange={setRenderingMode}
          availableModes={availableModes}
          currentZoom={currentZoom}
          temporalFilter={temporalFilter}
          onTemporalFilterChange={setTemporalFilter}
          selectedAsset={selectedAsset}
          onAssetSelect={setSelectedAsset}
          availableAssets={availableAssets}
          theme={theme}
        />
        <HealpixBucketsWrapper
          renderingMode={renderingMode}
          availableLevels={availableLevels}
          styles={styles}
          theme={theme}
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
          currentZoom={currentZoom}
          temporalFilter={temporalFilter}
          setTemporalFilter={setTemporalFilter}
          selectedAsset={selectedAsset}
          setSelectedAsset={setSelectedAsset}
          availableAssets={availableAssets}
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
          selectedCollection={selectedCollection}
          aggregationByMode={null} // Placeholder, adjust as needed
        />
      </HealpixLevelProvider>
    </div>
  );
}

function HealpixBucketsWrapper({
  renderingMode,
  availableLevels,
  styles,
  theme,
  isDarkMode,
  setIsDarkMode,
  currentZoom,
  temporalFilter,
  setTemporalFilter,
  selectedAsset,
  setSelectedAsset,
  availableAssets,
  mapBounds,
  setMapBounds,
  immediateMapBounds,
  setImmediateMapBounds,
  setCurrentZoom,
  mapRef,
  allAvailableAggregations,
  collectionMetadata,
  tileCacheRef,
  fetchingRef,
  selectedCollection,
  aggregationByMode,
}) {
  const healpix = useHealpixLevelContext();
  const selectedLevel = renderingMode === 'healpix' ? healpix?.selectedLevel : null;
  // Local state for fetched data
  const [aggregationData, setAggregationData] = React.useState(null);
  const [itemCount, setItemCount] = React.useState(0);
  const [levelMaxFrequency, setLevelMaxFrequency] = React.useState({});
  useAggregationData({
    selectedCollection,
    mapBounds,
    renderingMode,
    selectedLevel,
    aggregationByMode,
    temporalFilter,
    setAggregationData,
    setItemCount,
    setLevelMaxFrequency,
    setError: () => {},
    fetchingRef,
    tileCacheRef,
    currentLevelRef: healpix?.currentLevelRef
  });
  const { buckets, maxFrequency } = useMapSelectors(aggregationData, selectedLevel, levelMaxFrequency || {});

  return (
      <div style={styles.mapContainer}>
        <ThemeToggle
          theme={theme}
          isDark={isDarkMode}
          onToggle={() => setIsDarkMode(!isDarkMode)}
        />
        <InfoPanel
          currentZoom={currentZoom}
          bucketCount={buckets.length}
          maxFrequency={maxFrequency}
          itemCount={itemCount}
          renderingMode={renderingMode}
          theme={theme}
        />
        <TimelineSlicer
          temporalFilter={temporalFilter}
          onTemporalFilterChange={setTemporalFilter}
          collectionMetadata={collectionMetadata}
          theme={theme}
          collectionId={collectionMetadata?.id}
          bounds={mapBounds}
          availableAggregations={allAvailableAggregations}
        />
        <MapContainer
          center={config.map.initialCenter}
          zoom={config.map.initialZoom}
          style={styles.mapStyle}
          ref={mapRef}
          whenReady={(map) => {
            const bounds = map.target.getBounds();
            const zoom = map.target.getZoom();
            setMapBounds(bounds);
            setImmediateMapBounds(bounds);
            setCurrentZoom(zoom);
          }}
        >
          <MapEventsHandler onBoundsChange={setMapBounds} onZoomChange={setCurrentZoom} />
          <MapMoveHandler onBoundsChange={setImmediateMapBounds} />
          <TileLayer
            key={isDarkMode ? 'dark' : 'light'}
            url={config.map.tileLayer[isDarkMode ? 'dark' : 'light'].url}
            attribution={config.map.tileLayer[isDarkMode ? 'dark' : 'light'].attribution}
          />
          {renderingMode === 'healpix' && availableLevels.length > 0 && buckets.length > 0 && (
            <HEALPixCanvasOverlay
              buckets={buckets}
              maxFrequency={maxFrequency}
              theme={theme}
            />
          )}
          {renderingMode === 'scene' && collectionMetadata && (
            <SceneOverlay
              key={collectionMetadata.id}
              selectedCollection={collectionMetadata.id}
              collectionMetadata={collectionMetadata}
              temporalFilter={temporalFilter}
              selectedAsset={selectedAsset}
              onItemCountChange={() => {}}
              theme={theme}
            />
          )}
        </MapContainer>
      </div>
    );
  }

export default MapLayout;
