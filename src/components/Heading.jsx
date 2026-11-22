import React from 'react';
function Heading({ small, title, detail }) {
  return (
    <div className="mb-6">
      <p className="text-primary font-extrabold text-[11px] uppercase tracking-[.16em] mb-2">
        {small}
      </p>
      <h2 className="font-semibold text-2xl md:text-3xl tracking-tight">{title}</h2>
      {detail && <p className="text-sm text-[#947b8a] mt-1">{detail}</p>}
    </div>
  );
}

export default Heading;
