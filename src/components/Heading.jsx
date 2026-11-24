import React from 'react';

/** Compact, consistent page header reused by the dashboard and library. */
export default function Heading({ small, title, detail }) {
  return (
    <div className="mb-4">
      {small && (
        <p className="muni-page-kicker mb-1">
          {small}
        </p>
      )}
      <h1 className="muni-page-heading">{title}</h1>
      {detail && <p className="muni-page-description mt-1">{detail}</p>}
    </div>
  );
}
