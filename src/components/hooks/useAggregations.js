// src/components/hooks/useAggregations.js
import { useEffect, useState, useRef } from 'react';
import { fetchAggregations } from '../../api/stacApi';

export function useAggregations(selectedCollection, availableCollections) {
  const [availableLevels, setAvailableLevels] = useState([]);
  const [availableAssets, setAvailableAssets] = useState([]);
  const [aggregationByMode, setAggregationByMode] = useState({});
  const [allAvailableAggregations, setAllAvailableAggregations] = useState([]);
  const [availableModes, setAvailableModes] = useState({ healpix: false, scene: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [collectionMetadata, setCollectionMetadata] = useState(null);

  useEffect(() => {
    if (!selectedCollection || availableCollections.length === 0) return;
    const loadAggregations = async () => {
      try {
        setLoading(true);
        setAvailableLevels([]);
        // Get collection metadata from available collections (already loaded)
        const metadata = availableCollections.find(c => c.id === selectedCollection);
        if (metadata) {
          setCollectionMetadata(metadata);
          const assets = metadata.item_assets ? Object.entries(metadata.item_assets).map(([key, asset]) => ({
            key,
            title: asset.title || key,
            type: asset.type,
            roles: asset.roles || [],
            description: asset.description
          })) : [];
          setAvailableAssets(assets);
        }
        const data = await fetchAggregations(selectedCollection);
        setAllAvailableAggregations(data.aggregations || []);
        const healpixLevels = data.aggregations
          .filter(agg => agg.name.match(/healpix_level_\d+_frequency/))
          .map(agg => {
            const match = agg.name.match(/healpix_level_(\d+)_frequency/);
            return {
              name: agg.name,
              level: parseInt(match[1]),
              nside: Math.pow(2, parseInt(match[1]))
            };
          })
          .sort((a, b) => a.level - b.level);
        // Removed hex, gridCode, geotile aggregation lookups
        const aggregations = {
          // Removed hex, gridCode, geotile from availableModes
        };
        setAggregationByMode(aggregations);
        const modes = {
          healpix: healpixLevels.length > 0,
          // Removed hex, gridCode, geotile from availableModes
          scene: true
        };
        setAvailableModes(modes);
        setAvailableLevels(healpixLevels);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadAggregations();
  }, [selectedCollection, availableCollections]);

  return {
    availableLevels,
    // selectedLevel and setSelectedLevel removed; handled by useHealpixLevel
    availableAssets,
    aggregationByMode,
    allAvailableAggregations,
    availableModes,
    loading,
    error,
    collectionMetadata,
    setCollectionMetadata
  };
}
