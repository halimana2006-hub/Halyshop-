import React from 'react';

interface CategoryVisualProps {
  id: string;
  label: string;
  imageUrl?: string;
}

export const CategoryVisual: React.FC<CategoryVisualProps> = ({
  id,
  label,
  imageUrl,
}) => {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={label}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
    );
  }

  return (
    <div className="w-full h-full flex items-center justify-center p-2 bg-[#F8F8FA] transition-transform duration-300 group-hover:scale-105">
      {renderCategoryIllustration(id)}
    </div>
  );
};

function renderCategoryIllustration(id: string) {
  switch (id) {
    case 'vetements-homme':
      return (
        <svg viewBox="0 0 80 80" className="w-4/5 h-4/5" aria-hidden="true">
          <path
            d="M16 26c3-7 9-11 15-11h6c6 0 12 4 15 11l6 17-9 4-4-11v27H23V36l-4 11-9-4 6-17z"
            fill="#1F2937"
          />
          <path d="M30 15c1 4 4 6 7 6s6-2 7-6" fill="none" stroke="#9CA3AF" strokeWidth="2" />
          <path
            d="M33 27c2-5 7-8 12-8h5c5 0 10 3 12 8l5 15-8 3-3-9v25H37V36l-3 9-8-3 7-15z"
            fill="#C7AE94"
            opacity="0.95"
          />
          <rect x="42" y="42" width="16" height="10" rx="2" fill="#B5987B" />
        </svg>
      );
    case 'vetements-enfants':
      return (
        <svg viewBox="0 0 80 80" className="w-4/5 h-4/5" aria-hidden="true">
          <path
            d="M22 26c3-7 9-12 18-12s15 5 18 12l7 16-10 5-4-10v28H29V37l-4 10-10-5 7-16z"
            fill="#D4A373"
          />
          <circle cx="40" cy="40" r="8" fill="#FFF8F1" />
          <circle cx="34" cy="34" r="2.5" fill="#A47148" />
          <circle cx="46" cy="34" r="2.5" fill="#A47148" />
          <circle cx="37.5" cy="39" r="1.1" fill="#3F2A1D" />
          <circle cx="42.5" cy="39" r="1.1" fill="#3F2A1D" />
          <ellipse cx="40" cy="42.5" rx="2.5" ry="1.8" fill="#7F4F24" />
        </svg>
      );
    case 'tshirts':
      return (
        <svg viewBox="0 0 80 80" className="w-4/5 h-4/5" aria-hidden="true">
          <path
            d="M25 18h10c1 4 9 4 10 0h10l12 13-9 9-6-6v30H28V34l-6 6-9-9 12-13z"
            fill="#18181B"
          />
          <path d="M35 18c1.5 4.5 8.5 4.5 10 0" fill="none" stroke="#52525B" strokeWidth="2" />
          <path d="M46 31l5-1.5-3.5 3.5z" fill="#F4F4F5" />
        </svg>
      );
    case 'jupes':
      return (
        <svg viewBox="0 0 80 80" className="w-4/5 h-4/5" aria-hidden="true">
          <rect x="27" y="16" width="26" height="6" rx="2" fill="#B5835A" />
          <path d="M27 22h26l14 42H13L27 22z" fill="#D9A87E" />
          <path d="M35 22l-5 42M40 22v42M45 22l5 42" stroke="#BC8A60" strokeWidth="1.5" />
        </svg>
      );
    case 'shorts':
      return (
        <svg viewBox="0 0 80 80" className="w-4/5 h-4/5" aria-hidden="true">
          <path d="M20 20h40l6 38-20 2-6-18-6 18-20-2 6-38z" fill="#4B79A1" />
          <rect x="20" y="18" width="40" height="6" rx="1.5" fill="#355C7D" />
          <path d="M40 24v12" stroke="#2C4964" strokeWidth="1.5" />
          <path d="M23 30c3 2 6 2 8-1M57 30c-3 2-6 2-8-1" fill="none" stroke="#93C5FD" strokeWidth="1.2" />
        </svg>
      );
    case 'vestes-manteaux':
      return (
        <svg viewBox="0 0 80 80" className="w-4/5 h-4/5" aria-hidden="true">
          <path
            d="M23 17h34l10 18-5 24-9-2-3-16v24H30V41l-3 16-9 2-5-24 10-18z"
            fill="#1F2937"
          />
          <path d="M26 30h28M27 42h26M29 54h22" stroke="#374151" strokeWidth="2" />
          <line x1="40" y1="17" x2="40" y2="65" stroke="#9CA3AF" strokeWidth="1.6" />
        </svg>
      );
    case 'ensembles':
      return (
        <svg viewBox="0 0 80 80" className="w-4/5 h-4/5" aria-hidden="true">
          <path d="M13 18h20l6 14-5 13H12L7 32l6-14z" fill="#27272A" />
          <path d="M15 44h16l2 20h-6l-2-12-2 12h-6l-2-20z" fill="#18181B" />
          <path d="M44 18h20l6 14-5 13H43l-5-13 6-14z" fill="#D1D5DB" />
          <path d="M46 44h16l2 20h-6l-2-12-2 12h-6l-2-20z" fill="#9CA3AF" />
        </svg>
      );
    case 'sacs-a-dos':
      return (
        <svg viewBox="0 0 80 80" className="w-4/5 h-4/5" aria-hidden="true">
          <path d="M32 16c0-5 16-5 16 0" fill="none" stroke="#18181B" strokeWidth="3" />
          <rect x="20" y="18" width="40" height="46" rx="12" fill="#1F2937" />
          <rect x="25" y="38" width="30" height="20" rx="5" fill="#111827" />
          <line x1="25" y1="44" x2="55" y2="44" stroke="#F59E0B" strokeWidth="1.6" />
          <circle cx="40" cy="29" r="2.2" fill="#F59E0B" />
        </svg>
      );
    case 'valises':
      return (
        <svg viewBox="0 0 80 80" className="w-4/5 h-4/5" aria-hidden="true">
          <path d="M33 12h14v10H33z" fill="none" stroke="#57534E" strokeWidth="2.5" />
          <rect x="22" y="22" width="36" height="42" rx="6" fill="#A17255" />
          <path d="M30 27v32M40 27v32M50 27v32" stroke="#78513A" strokeWidth="2" />
          <circle cx="28" cy="67" r="3" fill="#292524" />
          <circle cx="52" cy="67" r="3" fill="#292524" />
        </svg>
      );
    case 'accessoires':
      return (
        <svg viewBox="0 0 80 80" className="w-4/5 h-4/5" aria-hidden="true">
          <rect x="14" y="18" width="22" height="12" rx="4" fill="#18181B" />
          <rect x="44" y="18" width="22" height="12" rx="4" fill="#18181B" />
          <line x1="36" y1="22" x2="44" y2="22" stroke="#18181B" strokeWidth="2.5" />
          <path d="M22 54c0-11 8-17 19-17s19 6 19 17H22z" fill="#27272A" />
          <path d="M58 54l12 3-12 3z" fill="#18181B" />
        </svg>
      );
    case 'montres':
      return (
        <svg viewBox="0 0 80 80" className="w-4/5 h-4/5" aria-hidden="true">
          <rect x="31" y="10" width="18" height="16" rx="2" fill="#292524" />
          <rect x="31" y="54" width="18" height="16" rx="2" fill="#292524" />
          <circle cx="40" cy="40" r="17" fill="#D97706" />
          <circle cx="40" cy="40" r="14" fill="#1C1917" />
          <line x1="40" y1="40" x2="40" y2="30" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
          <line x1="40" y1="40" x2="48" y2="43" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'bijoux':
      return (
        <svg viewBox="0 0 80 80" className="w-4/5 h-4/5" aria-hidden="true">
          <path
            d="M18 18c4 22 14 31 22 31s18-9 22-31"
            fill="none"
            stroke="#D97706"
            strokeWidth="2.4"
          />
          <circle cx="40" cy="56" r="8" fill="#F59E0B" />
          <circle cx="40" cy="56" r="4.5" fill="#FDE68A" />
        </svg>
      );
    case 'ceintures':
      return (
        <svg viewBox="0 0 80 80" className="w-4/5 h-4/5" aria-hidden="true">
          <ellipse cx="40" cy="40" rx="24" ry="15" fill="none" stroke="#1C1917" strokeWidth="10" />
          <rect x="28" y="45" width="16" height="12" rx="2" fill="none" stroke="#D97706" strokeWidth="3.5" />
          <line x1="36" y1="45" x2="36" y2="57" stroke="#D97706" strokeWidth="2.5" />
        </svg>
      );
    case 'chapeaux':
      return (
        <svg viewBox="0 0 80 80" className="w-4/5 h-4/5" aria-hidden="true">
          <ellipse cx="40" cy="50" rx="28" ry="8" fill="#D4A373" />
          <path d="M24 49c2-15 6-24 16-24s14 9 16 24H24z" fill="#E6B88A" />
          <rect x="24.5" y="44" width="31" height="4.5" rx="1" fill="#1F2937" />
        </svg>
      );
    case 'echarpes':
      return (
        <svg viewBox="0 0 80 80" className="w-4/5 h-4/5" aria-hidden="true">
          <path d="M24 22c0-7 32-7 32 0v14c0 6-32 6-32 0V22z" fill="#A97458" />
          <path d="M25 36l-4 28h14l4-28z" fill="#8C5B42" />
          <path d="M43 34l6 28h14l-5-28z" fill="#B98568" />
        </svg>
      );
    case 'produits-capillaires':
      return (
        <svg viewBox="0 0 80 80" className="w-4/5 h-4/5" aria-hidden="true">
          <rect x="17" y="26" width="13" height="38" rx="3" fill="#1F2937" />
          <rect x="33" y="20" width="14" height="44" rx="3" fill="#4C1D95" />
          <rect x="49" y="28" width="13" height="36" rx="3" fill="#6D28D9" />
          <rect x="20" y="19" width="7" height="7" fill="#111827" />
          <rect x="36" y="13" width="8" height="7" fill="#3B0764" />
          <rect x="52" y="21" width="7" height="7" fill="#4C1D95" />
        </svg>
      );
    case 'beaute-maquillage':
      return (
        <svg viewBox="0 0 80 80" className="w-4/5 h-4/5" aria-hidden="true">
          <rect x="16" y="24" width="32" height="38" rx="3" fill="#1F2937" />
          <rect x="20" y="28" width="10" height="8" rx="1" fill="#E8998D" />
          <rect x="34" y="28" width="10" height="8" rx="1" fill="#D4746A" />
          <rect x="20" y="40" width="10" height="8" rx="1" fill="#F2B8A2" />
          <rect x="34" y="40" width="10" height="8" rx="1" fill="#A4504A" />
          <rect x="54" y="34" width="9" height="28" rx="2" fill="#B91C1C" />
          <path d="M55 24l7 4v6h-7z" fill="#EA580C" />
        </svg>
      );
    case 'hygiene-soins':
      return (
        <svg viewBox="0 0 80 80" className="w-4/5 h-4/5" aria-hidden="true">
          <rect x="18" y="30" width="16" height="34" rx="3" fill="#E5E7EB" />
          <rect x="38" y="22" width="18" height="42" rx="4" fill="#F3F4F6" stroke="#D1D5DB" />
          <path d="M44 22v-6h11" fill="none" stroke="#1F2937" strokeWidth="2.5" />
          <circle cx="62" cy="55" r="8" fill="#A7F3D0" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 80 80" className="w-4/5 h-4/5" aria-hidden="true">
          <rect x="18" y="18" width="44" height="44" rx="10" fill="#FDBA74" opacity="0.35" />
          <path d="M28 38h24M40 26v24" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
  }
}
