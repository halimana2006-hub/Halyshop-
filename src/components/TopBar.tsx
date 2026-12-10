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
  orange: 'decoration-orange-600',
  emerald: 'decoration-emerald-700',
  blue: 'decoration-blue-700',
  stone: 'decoration-stone-900',
};

const ACCENT_TEXT: Record<AccentTheme, string> = {
  orange: 'text-orange-600',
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
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleCategoryNav('Tous')}
          className="font-display text-xl font-bold tracking-tight text-stone-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 rounded"
        >
          {appName}
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600"
        >
          <button
            type="button"
            onClick={() => handleCategoryNav('Tous')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer hover:text-stone-900 ${
              viewMode === 'storefront' && selectedCategory === 'Tous'
                ? `text-stone-900 underline underline-offset-8 decoration-2 ${ACCENT_UNDERLINE[accentTheme]}`
                : ''
            }`}
          >
            Catalogue
          </button>
          <button
            type="button"
            onClick={() => handleCategoryNav('Électronique')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer hover:text-stone-900 ${
              viewMode === 'storefront' && selectedCategory === 'Électronique'
                ? `text-stone-900 underline underline-offset-8 decoration-2 ${ACCENT_UNDERLINE[accentTheme]}`
                : ''
            }`}
          >
            Électronique
          </button>
          <button
            type="button"
            onClick={() => handleCategoryNav('Mode & Beauté')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer hover:text-stone-900 ${
              viewMode === 'storefront' && selectedCategory === 'Mode & Beauté'
                ? `text-stone-900 underline underline-offset-8 decoration-2 ${ACCENT_UNDERLINE[accentTheme]}`
                : ''
            }`}
          >
            Mode &amp; Beauté
          </button>
          <button
            type="button"
            onClick={() => handleCategoryNav('Maison & Cuisine')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer hover:text-stone-900 ${
              viewMode === 'storefront' && selectedCategory === 'Maison & Cuisine'
                ? `text-stone-900 underline underline-offset-8 decoration-2 ${ACCENT_UNDERLINE[accentTheme]}`
                : ''
            }`}
          >
            Maison
          </button>
          <button
            type="button"
            onClick={() => onSwitchView('seller')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer hover:text-stone-900 ${
              viewMode === 'seller'
                ? `${ACCENT_TEXT[accentTheme]} underline underline-offset-8 decoration-2 ${ACCENT_UNDERLINE[accentTheme]}`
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
            className="md:hidden text-xs font-medium text-stone-700 hover:text-stone-900 whitespace-nowrap shrink-0 px-2 py-2"
          >
            {viewMode === 'seller' ? 'Boutique' : 'Vendeur'}
          </button>
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-stone-900 hover:bg-stone-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Panier</span>
            <span className="font-mono tabular-nums text-xs text-stone-300">
              ({cartCount})
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
