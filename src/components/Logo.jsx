import React from 'react';
import { Mic2 } from 'lucide-react';
function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="brand-mark">
        <Mic2 size={17} />
      </span>
      <strong className="brand-wordmark text-[19px] font-semibold tracking-[-.045em] text-base-content">
        Munnicato<span className="text-primary">.</span>
      </strong>
    </div>
  );
}

export default Logo;
