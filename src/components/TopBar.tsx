import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { AccentTheme, AppViewMode, ProductCategory } from '../types';

interface TopBarProps {
  appName: string;
  accentTheme: AccentTheme;
  viewMode: AppViewMode;
  selectedCategory: ProductCategory | 'Tous';
  cartCount: number;
  onSelectCategory: (cat: ProductCategory | 'Tous') => void;
  onSwitchView: (mode: AppViewMode) => void;
  onOpenCart: () => void;
}

const ACCENT_UNDERLINE: Record<AccentTheme, string> = {
  orange: 'decoration-[#C81E4B]',
  emerald: 'decoration-emerald-700',
  blue: 'decoration-blue-700',
  stone: 'decoration-stone-900',
};

const ACCENT_TEXT: Record<AccentTheme, string> = {
  orange: 'text-[#C81E4B]',
  emerald: 'text-emerald-700',
  blue: 'text-blue-700',
  stone: 'text-stone-900',
};

export const TopBar: React.FC<TopBarProps> = ({
  appName,
  accentTheme,
  viewMode,
  selectedCategory,
  cartCount,
  onSelectCategory,
  onSwitchView,
  onOpenCart,
}) => {
  const handleCategoryNav = (cat: ProductCategory | 'Tous') => {
    onSwitchView('storefront');
    onSelectCategory(cat);
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#EAE0DA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleCategoryNav('Tous')}
          className="font-display text-xl font-bold tracking-tight text-[#141210] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E4B] rounded"
        >
          {appName}
        </button>

        {/* Zone 2: 5 concise single-line SHEIN-style department nav links */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600"
        >
          <button
            type="button"
            onClick={() => handleCategoryNav('Tous')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer hover:text-[#141210] ${
              viewMode === 'storefront' && selectedCategory === 'Tous'
                ? `text-[#141210] font-semibold underline underline-offset-8 decoration-2 ${ACCENT_UNDERLINE[accentTheme]}`
                : ''
            }`}
          >
            Nouveautés
          </button>
          <button
            type="button"
            onClick={() => handleCategoryNav('Vêtements')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer hover:text-[#141210] ${
              viewMode === 'storefront' && selectedCategory === 'Vêtements'
                ? `text-[#141210] font-semibold underline underline-offset-8 decoration-2 ${ACCENT_UNDERLINE[accentTheme]}`
                : ''
            }`}
          >
            Vêtements
          </button>
          <button
            type="button"
            onClick={() => handleCategoryNav('Chaussures')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer hover:text-[#141210] ${
              viewMode === 'storefront' && selectedCategory === 'Chaussures'
                ? `text-[#141210] font-semibold underline underline-offset-8 decoration-2 ${ACCENT_UNDERLINE[accentTheme]}`
                : ''
            }`}
          >
            Chaussures
          </button>
          <button
            type="button"
            onClick={() => handleCategoryNav('Sacs & Accessoires')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer hover:text-[#141210] ${
              viewMode === 'storefront' && selectedCategory === 'Sacs & Accessoires'
                ? `text-[#141210] font-semibold underline underline-offset-8 decoration-2 ${ACCENT_UNDERLINE[accentTheme]}`
                : ''
            }`}
          >
            Sacs &amp; Bijoux
          </button>
          <button
            type="button"
            onClick={() => onSwitchView('seller')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer hover:text-[#141210] ${
              viewMode === 'seller'
                ? `${ACCENT_TEXT[accentTheme]} font-semibold underline underline-offset-8 decoration-2 ${ACCENT_UNDERLINE[accentTheme]}`
                : ''
            }`}
          >
            Espace Vendeur
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onSwitchView(viewMode === 'seller' ? 'storefront' : 'seller')}
            className="md:hidden text-xs font-medium text-stone-700 hover:text-[#141210] whitespace-nowrap shrink-0 px-2 py-2"
          >
            {viewMode === 'seller' ? 'Boutique' : 'Vendeur'}
          </button>
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#141210] hover:bg-stone-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E4B]"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Panier</span>
            <span className="font-mono tabular-nums text-xs text-rose-200">
              ({cartCount})
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
