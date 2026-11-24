import React from 'react';
import { Mic2 } from 'lucide-react';
function Logo() {
  return (
    <div className="muni-logo flex items-center gap-2.5">
      <span className="brand-mark" aria-hidden="true">
        <Mic2 size={17} strokeWidth={1.8} />
      </span>
      <strong className="brand-wordmark text-[19px] font-semibold tracking-[-.045em] text-base-content">
        Munnicato<span className="text-primary">.</span>
      </strong>
    </div>
  );
}

export default Logo;
