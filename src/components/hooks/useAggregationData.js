// src/components/hooks/useAggregationData.js
import { useEffect } from 'react';
import { fetchAggregationData } from '../../api/stacApi';
import { boundsToBbox } from '../../utils/formatUtils';
import config from '../../../config.json';

export function useAggregationData({
  selectedCollection,
  mapBounds,
  renderingMode,
  selectedLevel,
  aggregationByMode,
  temporalFilter,
  setAggregationData,
  setItemCount,
  setLevelMaxFrequency,
  setError,
  fetchingRef,
  tileCacheRef,
  currentLevelRef
}) {
  useEffect(() => {
      // ...existing code...
    if (!selectedCollection) {
        // ...existing code...
      return;
    }
    if (!mapBounds) {
        // ...existing code...
      return;
    }
    if (!selectedLevel) {
        // ...existing code...
      return;
    }
    if (renderingMode === 'scene') {
        // ...existing code...
      return;
    }
    let aggregationName = null;
    if (renderingMode === 'healpix' && selectedLevel) {
      aggregationName = selectedLevel.name;
    }
    if (!aggregationName) {
        // ...existing code...
      return;
    }
    if (selectedLevel && currentLevelRef) {
      currentLevelRef.current = selectedLevel.level;
    }
    const renderFromCache = () => {
      if (!mapBounds) return;
      const bbox = boundsToBbox(mapBounds, config.performance.viewportBufferPercent);
      const roundBbox = bbox.map(v => Math.round(v * 100) / 100);
      const temporalKey = `${temporalFilter.start || ''}-${temporalFilter.end || ''}`;
      const cachedTiles = [];
      for (const [tileKey, tile] of tileCacheRef.current.entries()) {
        if (tileKey.startsWith(`${selectedLevel?.level}-`) && tileKey.includes(temporalKey)) {
          cachedTiles.push(tile);
        }
      }
      if (cachedTiles.length > 0 && selectedLevel) {
        const aggregationData = {
          type: "AggregationCollection",
          aggregations: [{
            name: aggregationName,
            data_type: "frequency_distribution",
            buckets: cachedTiles
          }],
          _level: selectedLevel.level,
          _nside: selectedLevel.nside
        };
        // Only update if data actually changed
        setAggregationData(prev => {
          if (
            prev &&
            prev._level === aggregationData._level &&
            prev._nside === aggregationData._nside &&
            prev.aggregations?.[0]?.buckets?.length === aggregationData.aggregations[0].buckets.length
          ) {
            // Optionally, do a deeper check if needed
            return prev;
          }
          return aggregationData;
        });
      }
    };
    // Only call renderFromCache if cache is not empty
    if (tileCacheRef.current.size > 0) {
        // ...existing code...
      renderFromCache();
    }
    const timeoutId = setTimeout(() => {
        // ...existing code...
      if (selectedLevel && currentLevelRef && currentLevelRef.current !== selectedLevel.level) {
        return;
      }
      const fetchData = async () => {
        try {
          const levelAtFetchStart = selectedLevel?.level;
          const bbox = boundsToBbox(mapBounds, config.performance.viewportBufferPercent);
          const roundBbox = bbox.map(v => Math.round(v * 100) / 100);
          const temporalKey = `${temporalFilter.start || ''}-${temporalFilter.end || ''}`;
          const fetchKey = `${renderingMode}-${aggregationName}-[${roundBbox.join(',')}]-${temporalKey}`;
          if (fetchingRef.current.has(fetchKey)) {
            return;
          }
          fetchingRef.current.add(fetchKey);
          const data = await fetchAggregationData({
            collection: selectedCollection,
            aggregationName: aggregationName,
            bounds: mapBounds,
            temporalFilter
          });
          fetchingRef.current.delete(fetchKey);
          if (levelAtFetchStart !== (currentLevelRef?.current)) {
            return;
          }
          const buckets = data?.aggregations?.[0]?.buckets || [];
          const totalItems = data?.context?.matched || buckets.reduce((sum, b) => sum + b.frequency, 0);
          setItemCount(totalItems);
          buckets.forEach(bucket => {
            const pixelId = Math.floor(bucket.key);
            const tileKey = `${selectedLevel.level}-${pixelId}-${temporalKey}`;
            if (!tileCacheRef.current.has(tileKey)) {
              tileCacheRef.current.set(tileKey, {
                key: bucket.key,
                frequency: bucket.frequency
              });
            }
          });
          const tilesAtThisLevel = Array.from(tileCacheRef.current.entries())
            .filter(([key]) => key.startsWith(`${selectedLevel.level}-`))
            .map(([, tile]) => tile.frequency);
          if (tilesAtThisLevel.length > 0) {
            const levelMax = Math.max(...tilesAtThisLevel);
            setLevelMaxFrequency(prev => ({
              ...prev,
              [selectedLevel.level]: levelMax
            }));
          }
          const MAX_CACHE_SIZE = config.cache.maxSize;
          if (tileCacheRef.current.size > MAX_CACHE_SIZE) {
            const toRemove = Math.floor(MAX_CACHE_SIZE * config.cache.prunePercentage);
            const iterator = tileCacheRef.current.keys();
            for (let i = 0; i < toRemove; i++) {
              const key = iterator.next().value;
              if (key) tileCacheRef.current.delete(key);
            }
          }
          const tilesForView = buckets
            .map(bucket => {
              const pixelId = Math.floor(bucket.key);
              const tileKey = `${selectedLevel.level}-${pixelId}-${temporalKey}`;
              return tileCacheRef.current.get(tileKey);
            })
            .filter(tile => tile !== undefined);
          const aggregationData = {
            type: "AggregationCollection",
            aggregations: [{
              name: selectedLevel.name,
              data_type: "frequency_distribution",
              buckets: tilesForView
            }],
            _level: selectedLevel.level,
            _nside: selectedLevel.nside
          };
          setAggregationData(aggregationData);
        } catch (err) {
          fetchingRef.current.clear();
          setError(err.message);
        }
      };
      fetchData();
      // End fetchData
    }, config.performance.fetchDebounceMs + 10); // Add 10ms delay for context propagation
    return () => clearTimeout(timeoutId);
  }, [selectedLevel, mapBounds, selectedCollection, temporalFilter, renderingMode, aggregationByMode, fetchingRef, tileCacheRef, currentLevelRef]);
}
