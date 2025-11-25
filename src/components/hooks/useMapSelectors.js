import { useMemo } from 'react';

/**
 * Custom hook to select buckets and maxFrequency from aggregationData and selectedLevel
 */
export function useMapSelectors(aggregationData, selectedLevel, levelMaxFrequency) {
  const buckets = useMemo(() => {
    return (aggregationData?._level === selectedLevel?.level)
      ? (aggregationData?.aggregations?.[0]?.buckets || [])
      : [];
  }, [aggregationData, selectedLevel]);

  const maxFrequency = useMemo(() => {
    return levelMaxFrequency[selectedLevel?.level] ||
      (buckets.length > 0 ? Math.max(...buckets.map(b => b.frequency)) : 0);
  }, [levelMaxFrequency, selectedLevel, buckets]);

  return { buckets, maxFrequency };
}
