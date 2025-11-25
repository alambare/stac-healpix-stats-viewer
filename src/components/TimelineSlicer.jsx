import React, { useMemo, useEffect, useState, useRef } from 'react';
// Global flag to suppress map tooltip when hovering histogram
window.__HISTOGRAM_HOVER__ = false;
import { Range } from 'react-range';
import Histogram from './Histogram';
import { fetchAggregationData } from '../api/stacApi';
import { timelineSlicerStyles } from '../styles/themeStyles';

const getTemporalExtent = (collectionMetadata) => {
  if (!collectionMetadata || !collectionMetadata.extent || !collectionMetadata.extent.temporal) {
    return { min: null, max: null, minDate: '2000-01-01', maxDate: new Date().toISOString().slice(0, 10) };
  }
  const [min, max] = collectionMetadata.extent.temporal.interval[0];
  const minDate = min ? min.slice(0, 10) : '2000-01-01';
  const maxDate = max ? max.slice(0, 10) : new Date().toISOString().slice(0, 10);
  return { min, max, minDate, maxDate };
};

const TimelineSlicer = ({ temporalFilter, onTemporalFilterChange, collectionMetadata, theme, bounds, collectionId, availableAggregations }) => {
  // Wait for collectionMetadata before rendering or requesting
  const { minDate, maxDate } = getTemporalExtent(collectionMetadata);
  if (!minDate && !maxDate) return null;


  // Histogram state
  const [histogram, setHistogram] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Only show histogram if datetime_frequency aggregation is available
  let hasDatetimeFrequency = true;
  if (Array.isArray(availableAggregations)) {
    hasDatetimeFrequency = availableAggregations.some(agg =>
      typeof agg.name === 'string' && agg.name.toLowerCase().includes('datetime_frequency')
    );
  }

  // Only fetch histogram when collectionMetadata, collectionId, and bounds are all stable and have changed
  const lastParamsRef = useRef({ collectionId: null, bounds: null, minDate: null, maxDate: null });
  useEffect(() => {
    if (!collectionId || !collectionMetadata || !hasDatetimeFrequency) return;
    const { minDate, maxDate } = getTemporalExtent(collectionMetadata);
    // Use bounds if available, otherwise use null (API will use full extent)
    const effectiveBounds = bounds || null;

    // Only fetch if params have changed
    const last = lastParamsRef.current;
    if (
      last.collectionId === collectionId &&
      JSON.stringify(last.bounds) === JSON.stringify(effectiveBounds) &&
      last.minDate === minDate &&
      last.maxDate === maxDate
    ) {
      return;
    }
    lastParamsRef.current = { collectionId, bounds: effectiveBounds, minDate, maxDate };

    setLoading(true);
    setError(null);
    fetchAggregationData({
      collection: collectionId,
      aggregationName: 'datetime_frequency',
      bounds: effectiveBounds,
      temporalFilter: { start: minDate, end: maxDate }
    })
      .then(res => {
        // Try to extract buckets from the first aggregation if present
        let buckets = [];
        if (Array.isArray(res.aggregations) && res.aggregations.length > 0) {
          if (res.aggregations[0].buckets) {
            buckets = res.aggregations[0].buckets;
          }
        } else if (res.aggregations?.datetime_frequency?.buckets) {
          buckets = res.aggregations.datetime_frequency.buckets;
        }
        // Use 'key' for date and 'frequency' for count
        const hist = buckets.map(b => ({ date: b.key.slice(0, 7), count: b.frequency }));
        setHistogram(hist);
      })
      .catch(e => {
        console.error('[TimelineSlicer] Histogram fetch error:', e);
        setError(e.message);
      })
      .finally(() => setLoading(false));
  }, [collectionId, collectionMetadata, bounds]);

  // Only show histogram if data is available and not loading/error
  const showHistogram = hasDatetimeFrequency && !loading && !error && histogram.length > 0;
  // If histogram is available, align slider to histogram bins (months)
  const histogramMonths = showHistogram ? histogram.map(h => h.date) : [];
  // Use index-based slider if histogram is present, else fallback to days
  const minIdx = 0;
  const maxIdx = histogramMonths.length > 0 ? histogramMonths.length - 1 : 0;
  // Find current slider positions as indices in histogramMonths
  const getMonthIdx = (date) => histogramMonths.findIndex(m => m === date?.slice(0, 7));
  const startIdx = temporalFilter.start ? getMonthIdx(temporalFilter.start) : minIdx;
  const endIdx = temporalFilter.end ? getMonthIdx(temporalFilter.end) : maxIdx;
  // Clamp indices
  const sliderValues = useMemo(() => [
    Math.max(minIdx, Math.min(startIdx, endIdx)),
    Math.min(maxIdx, Math.max(startIdx, endIdx))
  ], [startIdx, endIdx, minIdx, maxIdx]);
  // Detect dark mode by background color
  const isDark = theme.colors.background !== 'white';
  const styles = timelineSlicerStyles(theme, showHistogram);
  return (
    <div style={styles.container}>
      {/* Histogram above the slicer */}
      <div
        style={{ width: '100%', marginBottom: 4, minHeight: 48 }}
        onMouseEnter={() => { window.__HISTOGRAM_HOVER__ = true; }}
        onMouseLeave={() => { window.__HISTOGRAM_HOVER__ = false; }}
      >
        {hasDatetimeFrequency && loading && <div style={{ color: theme.colors.textSecondary, fontSize: 13, opacity: 0.7 }}>Loading histogram…</div>}
        {hasDatetimeFrequency && error && <div style={{ color: theme.colors.error, fontSize: 13 }}>{error}</div>}
        {hasDatetimeFrequency && !loading && !error && histogram.length > 0 && (
          <Histogram data={histogram} minDate={minDate} maxDate={maxDate} theme={theme} />
        )}
        {hasDatetimeFrequency && !loading && !error && histogram.length === 0 && (
          <div style={{ fontSize: 12, color: theme.colors.textMuted }}>No histogram data</div>
        )}
      </div>
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 8, pointerEvents: 'auto' }}>
        {minIdx < maxIdx ? (
          <>
            <Range
              step={1}
              min={minIdx}
              max={maxIdx}
              values={sliderValues}
              onChange={([newStart, newEnd]) => {
                // If full extent (matches collection), clear filter
                if (newStart === minIdx && newEnd === maxIdx) {
                  onTemporalFilterChange({ start: '', end: '' });
                  return;
                }
                // Only set filter if not exactly min/max
                const startMonth = histogramMonths[newStart];
                const endMonth = histogramMonths[newEnd];
                // If invalid interval, clear filter
                if (!startMonth || !endMonth || newStart > newEnd) {
                  onTemporalFilterChange({ start: '', end: '' });
                  return;
                }
                if (newStart === minIdx && newEnd === maxIdx) {
                  onTemporalFilterChange({ start: '', end: '' });
                } else {
                  // Use first day of month for both
                  onTemporalFilterChange({ start: `${startMonth}-01`, end: `${endMonth}-01` });
                }
              }}
              renderTrack={({ props, children }) => (
                <div
                  {...props}
                  style={{
                    ...props.style,
                    height: '4px',
                    width: '100%',
                    background: theme.colors.border,
                    borderRadius: 2,
                    margin: '10px 0',
                    position: 'relative'
                  }}
                >
                  <div style={{
                    position: 'absolute',
                    left: `${((sliderValues[0] - minIdx) / (maxIdx - minIdx || 1)) * 100}%`,
                    width: `${((sliderValues[1] - sliderValues[0]) / (maxIdx - minIdx || 1)) * 100}%`,
                    height: '100%',
                    background: theme.colors.secondary,
                    borderRadius: 2
                  }} />
                  {children}
                </div>
              )}
              renderThumb={({ props, index }) => {
                // Remove key from props and pass it directly
                const { key, ...rest } = props;
                return (
                  <div
                    key={key}
                    {...rest}
                    style={{
                      ...props.style,
                      height: '30px',
                      width: '18px',
                      borderRadius: '50%',
                      background: theme.colors.secondary,
                      border: `2px solid ${theme.colors.background}`,
                      boxShadow: `0 2px 6px ${theme.colors.shadow}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      zIndex: 2
                    }}
                  >
                    <div style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: theme.colors.background,
                      border: `2px solid ${theme.colors.secondary}`
                    }} />
                  </div>
                );
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, color: theme.colors.text, width: '100%' }}>
                <span>{histogramMonths[sliderValues[0]] || ''}</span>
                <span>{histogramMonths[sliderValues[1]] || ''}</span>
            </div>
          </>
        ) : (
          <div style={{ fontSize: 13, color: theme.colors.textMuted, textAlign: 'center' }}>No timeline data available</div>
        )}
        {/* Reset button removed as requested */}
      </div>
    </div>
  );
};

export default TimelineSlicer;
