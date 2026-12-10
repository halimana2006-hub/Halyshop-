import React, { useState } from 'react';
import { VisualVariant } from '../types';

interface ProductVisualProps {
  imageUrl?: string;
  visualVariant?: VisualVariant;
  title: string;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  imageUrl,
  visualVariant = 'bag',
  title,
  className = 'w-full h-full object-cover',
}) => {
  const [failed, setFailed] = useState(false);

  if (imageUrl && !failed) {
    return (
      <img
        src={imageUrl}
        alt={title}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={className}
      />
    );
  }

  return (
    <div
      className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#F3F1EC] via-[#EAE6DD] to-[#DFD9CC] text-stone-700 select-none"
      role="img"
      aria-label={title}
    >
      {visualVariant === 'watch' && (
        <svg viewBox="0 0 180 140" className="w-3/5 h-3/5 drop-shadow-sm" fill="none">
          <rect x="74" y="10" width="32" height="28" rx="4" fill="#57534E" />
          <rect x="74" y="102" width="32" height="28" rx="4" fill="#57534E" />
          <circle cx="90" cy="70" r="36" fill="#E7E5E4" stroke="#292524" strokeWidth="4" />
          <circle cx="90" cy="70" r="29" fill="#FAFAF9" stroke="#D6D3D1" strokeWidth="1.5" />
          <line x1="90" y1="70" x2="90" y2="49" stroke="#1C1917" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="90" y1="70" x2="106" y2="78" stroke="#EA580C" strokeWidth="2" strokeLinecap="round" />
          <circle cx="90" cy="70" r="2.5" fill="#1C1917" />
        </svg>
      )}
      {visualVariant === 'bag' && (
        <svg viewBox="0 0 180 140" className="w-3/5 h-3/5 drop-shadow-sm" fill="none">
          <path
            d="M66 48V38C66 25.8497 75.8497 16 88 16H92C104.15 16 114 25.8497 114 38V48"
            stroke="#78350F"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <rect x="44" y="46" width="92" height="74" rx="10" fill="#92400E" />
          <rect x="44" y="94" width="92" height="26" rx="6" fill="#78350F" />
          <rect x="82" y="56" width="16" height="10" rx="2" fill="#FBBF24" />
        </svg>
      )}
      {visualVariant === 'speaker' && (
        <svg viewBox="0 0 180 140" className="w-3/5 h-3/5 drop-shadow-sm" fill="none">
          <rect x="58" y="26" width="64" height="88" rx="16" fill="#D97706" />
          <rect x="58" y="26" width="64" height="14" rx="8" fill="#B45309" />
          <circle cx="90" cy="64" r="14" fill="#292524" />
          <circle cx="90" cy="64" r="6" fill="#57534E" />
          <circle cx="90" cy="95" r="9" fill="#292524" />
        </svg>
      )}
      {visualVariant === 'lamp' && (
        <svg viewBox="0 0 180 140" className="w-3/5 h-3/5 drop-shadow-sm" fill="none">
          <path d="M54 58L72 22H108L126 58H54Z" fill="#292524" />
          <rect x="87" y="58" width="6" height="54" fill="#78716C" />
          <rect x="64" y="110" width="52" height="8" rx="4" fill="#292524" />
        </svg>
      )}
    </div>
  );
};
