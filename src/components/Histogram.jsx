import React from 'react';

const Histogram = ({ data, minDate, maxDate, theme }) => {
  if (!data || data.length === 0) return null;

  // Find max count for scaling
  const maxCount = Math.max(...data.map(d => d.count));

  return (
    <div style={{
      width: '100%',
      height: 48,
      display: 'flex',
      alignItems: 'flex-end',
      gap: 1,
      padding: '0 4px',
      background: 'none',
      pointerEvents: 'auto',
    }}>
      {data.map((d, i) => (
        <div
          key={d.date || i}
          title={`${d.date}: ${d.count}`}
          style={{
            flex: 1,
            height: `${(d.count / maxCount) * 100}%`,
            background: theme.colors.secondary,
            borderRadius: 2,
            opacity: 0.7,
            minWidth: 2,
            pointerEvents: 'auto',
            transition: 'height 0.2s',
            position: 'relative',
            cursor: 'pointer',
          }}
        />
      ))}
    </div>
  );
};

export default Histogram;
