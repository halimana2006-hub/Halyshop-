import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  MapPin,
  Minus,
  Plus,
  Search,
  SlidersHorizontal,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import { HERO_IMAGE_URL } from '../data/seed';
import {
  AccentTheme,
  MarketplaceConfig,
  Product,
  ProductCategory,
  SellerProfile,
} from '../types';
import { formatFcfa } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface StorefrontViewProps {
  config: MarketplaceConfig;
  products: Product[];
  sellers: SellerProfile[];
  loadingPublic: boolean;
  isAdmin: boolean;
  selectedCategory: ProductCategory | 'Tous';
  onSelectCategory: (cat: ProductCategory | 'Tous') => void;
  onAddToCart: (productId: string, quantity?: number) => void;
  onDeleteProduct?: (productId: string) => Promise<void>;
  onOpenSellerDashboard: () => void;
  onOpenAddFirstProduct: () => void;
  onOpenCreateSeller: () => void;
  onOpenCustomizeApp: () => void;
}

const CATEGORIES: (ProductCategory | 'Tous')[] = [
  'Tous',
  'Électronique',
  'Mode & Beauté',
  'Maison & Cuisine',
  'Accessoires',
];

const PRIMARY_BTN: Record<AccentTheme, string> = {
  orange: 'bg-orange-600 hover:bg-orange-700 text-white',
  emerald: 'bg-emerald-700 hover:bg-emerald-800 text-white',
  blue: 'bg-blue-700 hover:bg-blue-800 text-white',
  stone: 'bg-stone-900 hover:bg-stone-800 text-white',
};

export const StorefrontView: React.FC<StorefrontViewProps> = ({
  config,
  products,
  sellers,
  loadingPublic,
  isAdmin,
  selectedCategory,
  onSelectCategory,
  onAddToCart,
  onDeleteProduct,
  onOpenSellerDashboard,
  onOpenAddFirstProduct,
  onOpenCreateSeller,
  onOpenCustomizeApp,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStoreId, setSelectedStoreId] = useState<string>('tous');
  const [sortBy, setSortBy] = useState<'popular' | 'price_asc' | 'price_desc'>('popular');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [modalQty, setModalQty] = useState(1);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [cardConfirmId, setCardConfirmId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const visibleProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (!p.active) return false;
      if (selectedCategory !== 'Tous' && p.category !== selectedCategory) return false;
      if (selectedStoreId !== 'tous' && p.storeId !== selectedStoreId) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.sellerName.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return a.priceFcfa - b.priceFcfa;
      if (sortBy === 'price_desc') return b.priceFcfa - a.priceFcfa;
      return b.salesCount - a.salesCount;
    });
  }, [products, searchQuery, selectedCategory, selectedStoreId, sortBy]);

  const handleQuickAdd = (e: React.MouseEvent, productId: string) => {
    e.stopPropagation();
    onAddToCart(productId, 1);
    setJustAddedId(productId);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === productId ? null : curr));
    }, 1200);
  };

  const openModal = (product: Product) => {
    setActiveProduct(product);
    setModalQty(1);
    setConfirmDelete(false);
    setDeleting(false);
  };

  const btnAccentClass = PRIMARY_BTN[config.accentTheme];

  return (
    <div className="pb-20">
      {/* Section 1: Storefront Hero */}
      <section className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-center">
              <p className="text-xs font-medium tracking-wide text-stone-500 mb-3">
                {config.appName} · Dakar &amp; Régions · Wave &amp; Orange Money
              </p>
              <h1
                className="font-display font-bold text-stone-900 tracking-tight leading-[1.08] mb-5"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.25rem)', textWrap: 'balance' }}
              >
                {config.heroHeadline}
              </h1>
              <p className="text-base text-stone-600 leading-relaxed max-w-xl mb-8">
                {config.heroSubheadline}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#catalogue"
                  className={`inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${btnAccentClass}`}
                >
                  <span>Explorer les produits</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={onOpenSellerDashboard}
                  className="inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold text-stone-800 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Store className="w-4 h-4" aria-hidden="true" />
                  <span>Gérer mes ventes</span>
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={onOpenCustomizeApp}
                    className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-stone-600 hover:text-stone-900 border border-stone-200 hover:border-stone-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                    <span>Personnaliser mon app</span>
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative w-full aspect-[16/9] lg:h-full lg:min-h-[360px] rounded-xl overflow-hidden bg-stone-100 border border-stone-200">
                <img
                  src={HERO_IMAGE_URL}
                  alt="Sélection de produits disponibles sur votre application de shopping"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/60 via-stone-950/10 to-transparent pointer-events-none" />
                <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4 text-white">
                  <div>
                    <p className="text-xs text-stone-200 mb-1">
                      Livraison offerte dès 75 000 FCFA d&apos;achat
                    </p>
                    <p className="font-display text-lg font-semibold">
                      Paiement Wave, Orange Money &amp; Espèces à la livraison
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Search, Category Filters & Product Grid */}
      <section id="catalogue" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-6 border-b border-stone-200">
          {/* Interactive segmented filter tabs */}
          <div
            role="tablist"
            aria-label="Filtrer par catégorie"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 xl:pb-0"
          >
            {CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectCategory(category)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-stone-900 text-white'
                      : 'bg-white text-stone-600 border border-stone-200 hover:border-stone-300 hover:text-stone-900'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Search, Seller & Sort Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative min-w-[210px]">
              <Search
                className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un produit..."
                aria-label="Rechercher un produit"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-stone-200 rounded-lg text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-transparent"
              />
            </div>

            {sellers.length > 1 && (
              <select
                value={selectedStoreId}
                onChange={(e) => setSelectedStoreId(e.target.value)}
                aria-label="Filtrer par boutique vendeur"
                className="px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg text-stone-700 focus:outline-none focus:ring-2 focus:ring-stone-900"
              >
                <option value="tous">Toutes les boutiques</option>
                {sellers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.storeName}
                  </option>
                ))}
              </select>
            )}

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'popular' | 'price_asc' | 'price_desc')
              }
              aria-label="Trier les produits"
              className="px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg text-stone-700 focus:outline-none focus:ring-2 focus:ring-stone-900"
            >
              <option value="popular">Les plus demandés</option>
              <option value="price_asc">Prix croissant</option>
              <option value="price_desc">Prix décroissant</option>
            </select>
          </div>
        </div>

        {/* Product Count */}
        <div className="flex items-center justify-between py-4 text-xs text-stone-500">
          <span>
            {visibleProducts.length} article{visibleProducts.length > 1 ? 's' : ''} disponible
            {visibleProducts.length > 1 ? 's' : ''}
          </span>
          <span>Expédition depuis Dakar &amp; Régions</span>
        </div>

        {/* Product Grid */}
        {loadingPublic ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="bg-white border border-stone-200 rounded-xl overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] w-full bg-stone-100" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-1/2 bg-stone-100 rounded" />
                  <div className="h-5 w-3/4 bg-stone-100 rounded" />
                  <div className="h-8 w-full bg-stone-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-xl py-16 px-6 text-center">
            {products.length === 0 ? (
              <>
                <p className="font-display text-lg font-semibold text-stone-900 mb-2">
                  Votre boutique est prête
                </p>
                <p className="text-sm text-stone-500 mb-6 max-w-md mx-auto">
                  Aucun produit n&apos;est encore publié. Ajoutez votre premier article
                  depuis votre tableau de bord pour commencer à vendre.
                </p>
                <button
                  type="button"
                  onClick={onOpenAddFirstProduct}
                  className={`px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${btnAccentClass}`}
                >
                  Ajouter mon premier produit
                </button>
              </>
            ) : (
              <>
                <p className="font-display text-lg font-semibold text-stone-900 mb-2">
                  Aucun produit trouvé
                </p>
                <p className="text-sm text-stone-500 mb-6">
                  Essayez un autre mot-clé ou réinitialisez vos filtres.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedStoreId('tous');
                    onSelectCategory('Tous');
                  }}
                  className="px-4 py-2 text-sm font-medium text-white bg-stone-900 rounded-lg hover:bg-stone-800 transition-colors cursor-pointer"
                >
                  Afficher tout le catalogue
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleProducts.map((product) => {
              const outOfStock = product.stock <= 0;
              const isAdded = justAddedId === product.id;

              return (
                <article
                  key={product.id}
                  onClick={() => openModal(product)}
                  className="group bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="aspect-[4/3] w-full bg-stone-100 overflow-hidden relative">
                    <ProductVisual
                      imageUrl={product.imageUrl}
                      visualVariant={product.visualVariant}
                      title={product.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>

                  <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-stone-500 mb-1.5">
                        <span className="truncate">
                          {product.sellerName} · {product.city}
                        </span>
                        <span className="shrink-0 font-medium text-stone-600">
                          {outOfStock ? 'Rupture' : `${product.stock} en stock`}
                        </span>
                      </div>
                      <h2 className="font-display text-base font-semibold text-stone-900 leading-snug line-clamp-2">
                        {product.title}
                      </h2>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-stone-100">
                      <div className="min-w-0">
                        <p className="font-mono text-base font-semibold text-stone-900 tabular-nums">
                          {formatFcfa(product.priceFcfa)}
                        </p>
                        {product.compareAtFcfa && product.compareAtFcfa > product.priceFcfa && (
                          <p className="font-mono text-xs text-stone-400 line-through tabular-nums">
                            {formatFcfa(product.compareAtFcfa)}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {isAdmin && onDeleteProduct && (
                          <button
                            type="button"
                            onClick={async (e) => {
                              e.stopPropagation();
                              if (cardConfirmId !== product.id) {
                                setCardConfirmId(product.id);
                                return;
                              }
                              setDeleting(true);
                              try {
                                await onDeleteProduct(product.id);
                                setCardConfirmId(null);
                              } finally {
                                setDeleting(false);
                              }
                            }}
                            aria-label={`Supprimer ${product.title}`}
                            className={`px-2.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              cardConfirmId === product.id
                                ? 'bg-red-600 text-white hover:bg-red-700'
                                : 'bg-red-50 text-red-700 hover:bg-red-100'
                            }`}
                          >
                            {cardConfirmId === product.id ? 'Confirmer' : <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />}
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={(e) => handleQuickAdd(e, product.id)}
                          className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                            isAdded ? 'bg-emerald-700 text-white' : btnAccentClass
                          }`}
                        >
                          {isAdded ? (
                            <span className="inline-flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              Ajouté
                            </span>
                          ) : (
                            'Ajouter'
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 3: Seller Registration Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <div className="bg-stone-900 text-white rounded-xl p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs text-stone-400 mb-2">
              Programme Vendeurs · Commission fixe{' '}
              {Math.round(config.commissionRate * 100)}%
            </p>
            <h2 className="font-display text-2xl font-bold tracking-tight mb-2">
              Ouvrez votre propre boutique sur {config.appName}
            </h2>
            <p className="text-sm text-stone-300 leading-relaxed">
              Créez un compte vendeur en quelques secondes, publiez vos produits, suivez
              vos commandes et encaissez vos paiements directement sur Wave ou Orange Money.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenCreateSeller}
              className="px-5 py-3 text-sm font-semibold text-stone-900 bg-white hover:bg-stone-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Créer ma boutique
            </button>
            <button
              type="button"
              onClick={onOpenSellerDashboard}
              className="px-5 py-3 text-sm font-semibold text-white bg-stone-800 hover:bg-stone-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Tableau de bord
            </button>
          </div>
        </div>
      </section>

      {/* Product Detail Modal (PDP) */}
      {activeProduct && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setActiveProduct(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdp-title"
        >
          <div
            className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-stone-200 shadow-xl grid grid-cols-1 md:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[4/3] md:aspect-auto bg-stone-100">
              <ProductVisual
                imageUrl={activeProduct.imageUrl}
                visualVariant={activeProduct.visualVariant}
                title={activeProduct.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-6 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-start justify-between gap-4 mb-3">
                  <p className="text-xs text-stone-500">
                    {activeProduct.category} · Réf. {activeProduct.sku}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveProduct(null)}
                    aria-label="Fermer la fiche produit"
                    className="p-1.5 text-stone-400 hover:text-stone-900 rounded-lg hover:bg-stone-100 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <h2
                  id="pdp-title"
                  className="font-display text-2xl font-bold text-stone-900 mb-3"
                >
                  {activeProduct.title}
                </h2>

                <div className="flex items-baseline gap-3 mb-4">
                  <span className="font-mono text-2xl font-semibold text-stone-900 tabular-nums">
                    {formatFcfa(activeProduct.priceFcfa)}
                  </span>
                  {activeProduct.compareAtFcfa &&
                    activeProduct.compareAtFcfa > activeProduct.priceFcfa && (
                      <span className="font-mono text-sm text-stone-400 line-through tabular-nums">
                        {formatFcfa(activeProduct.compareAtFcfa)}
                      </span>
                    )}
                </div>

                <p className="text-sm text-stone-600 leading-relaxed mb-5">
                  {activeProduct.description}
                </p>

                <div className="space-y-2 py-3 border-y border-stone-100 text-xs text-stone-600">
                  <div className="flex items-center justify-between">
                    <span>Vendu par</span>
                    <span className="font-semibold text-stone-900">
                      {activeProduct.sellerName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-stone-400" aria-hidden="true" />
                      Expédition depuis
                    </span>
                    <span className="font-medium text-stone-900">{activeProduct.city}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Disponibilité</span>
                    <span className="font-medium text-stone-900">
                      {activeProduct.stock > 0
                        ? `${activeProduct.stock} unité(s) prête(s)`
                        : 'En rupture de stock'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center border border-stone-200 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                    aria-label="Diminuer la quantité"
                    className="p-2.5 text-stone-600 hover:text-stone-900 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-3 font-mono text-sm font-medium tabular-nums">
                    {modalQty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setModalQty((q) => Math.min(Math.max(1, activeProduct.stock), q + 1))
                    }
                    aria-label="Augmenter la quantité"
                    className="p-2.5 text-stone-600 hover:text-stone-900 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={activeProduct.stock <= 0}
                  onClick={() => {
                    onAddToCart(activeProduct.id, modalQty);
                    setActiveProduct(null);
                  }}
                  className={`flex-1 py-2.5 px-4 text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${btnAccentClass}`}
                >
                  Ajouter au panier
                </button>
              </div>

              {isAdmin && onDeleteProduct && (
                <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-3">
                  {!confirmDelete ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Supprimer ce produit (Admin)</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 w-full">
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={async () => {
                          setDeleting(true);
                          try {
                            await onDeleteProduct(activeProduct.id);
                            setActiveProduct(null);
                          } finally {
                            setDeleting(false);
                          }
                        }}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md cursor-pointer disabled:opacity-50"
                      >
                        {deleting ? 'Suppression...' : 'Confirmer la suppression'}
                      </button>
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={() => setConfirmDelete(false)}
                        className="px-3 py-1.5 text-xs font-medium text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-md cursor-pointer"
                      >
                        Annuler
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
