import React from 'react';

/** Compact, consistent page header reused by the dashboard and library. */
export default function Heading({ small, title, detail }) {
  return (
    <div className="mb-4">
      {small && (
        <p className="text-primary font-semibold text-[10px] uppercase tracking-widest mb-1">
          {small}
        </p>
      )}
      <h1 className="font-semibold text-xl tracking-tight">{title}</h1>
      {detail && <p className="text-xs text-base-content/60 mt-1">{detail}</p>}
    </div>
  );
}
