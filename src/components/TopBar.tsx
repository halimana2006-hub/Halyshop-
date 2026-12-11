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
  orange: 'decoration-[#F97316]',
  emerald: 'decoration-emerald-700',
  blue: 'decoration-blue-700',
  stone: 'decoration-stone-900',
};

const ACCENT_TEXT: Record<AccentTheme, string> = {
  orange: 'text-[#EA580C]',
  emerald: 'text-emerald-700',
  blue: 'text-blue-700',
  stone: 'text-stone-900',
};

const ACCENT_BTN: Record<AccentTheme, string> = {
  orange: 'bg-[#F97316] hover:bg-[#EA580C]',
  emerald: 'bg-emerald-700 hover:bg-emerald-800',
  blue: 'bg-blue-700 hover:bg-blue-800',
  stone: 'bg-[#111827] hover:bg-stone-800',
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
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-orange-100/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleCategoryNav('Tous')}
          className="font-display text-xl font-bold tracking-tight text-[#111827] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded"
        >
          {appName}
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600"
        >
          <button
            type="button"
            onClick={() => handleCategoryNav('Tous')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer hover:text-[#111827] ${
              viewMode === 'storefront' && selectedCategory === 'Tous'
                ? `text-[#111827] font-semibold underline underline-offset-8 decoration-2 ${ACCENT_UNDERLINE[accentTheme]}`
                : ''
            }`}
          >
            Accueil
          </button>
          <button
            type="button"
            onClick={() => handleCategoryNav('Vêtements')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer hover:text-[#111827] ${
              viewMode === 'storefront' && selectedCategory === 'Vêtements'
                ? `text-[#111827] font-semibold underline underline-offset-8 decoration-2 ${ACCENT_UNDERLINE[accentTheme]}`
                : ''
            }`}
          >
            Vêtements
          </button>
          <button
            type="button"
            onClick={() => handleCategoryNav('Chaussures')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer hover:text-[#111827] ${
              viewMode === 'storefront' && selectedCategory === 'Chaussures'
                ? `text-[#111827] font-semibold underline underline-offset-8 decoration-2 ${ACCENT_UNDERLINE[accentTheme]}`
                : ''
            }`}
          >
            Chaussures
          </button>
          <button
            type="button"
            onClick={() => handleCategoryNav('Beauté & Soins')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer hover:text-[#111827] ${
              viewMode === 'storefront' && selectedCategory === 'Beauté & Soins'
                ? `text-[#111827] font-semibold underline underline-offset-8 decoration-2 ${ACCENT_UNDERLINE[accentTheme]}`
                : ''
            }`}
          >
            Beauté &amp; Soins
          </button>
          <button
            type="button"
            onClick={() => onSwitchView('seller')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer hover:text-[#111827] ${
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
            className="md:hidden text-xs font-semibold text-stone-700 hover:text-[#111827] whitespace-nowrap shrink-0 px-2 py-2"
          >
            {viewMode === 'seller' ? 'Boutique' : 'Vendeur'}
          </button>
          <button
            type="button"
            onClick={onOpenCart}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] ${ACCENT_BTN[accentTheme]}`}
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Panier</span>
            <span className="font-mono tabular-nums text-xs text-white/90">
              ({cartCount})
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
