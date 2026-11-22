import React from 'react';
function Bar({ name, value }) {
  return (
    <div>
      <div className="flex justify-between text-sm mb-1.5">
        <span className="capitalize">{name}</span>
        <b>{value == null ? '—' : value + '/100'}</b>
      </div>
      <div className="metric-track">
        <div className="metric-fill" style={{ width: (value || 0) + '%' }} />
      </div>
    </div>
  );
}

export default Bar;
