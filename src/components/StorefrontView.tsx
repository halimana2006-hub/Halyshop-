import React, { useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Check,
  Flag,
  Lock,
  LogIn,
  MapPin,
  Minus,
  PackageCheck,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import { HERO_IMAGE_URL } from '../data/seed';
import {
  AccentTheme,
  AntiScamReportReason,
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
  user: User | null;
  selectedCategory: ProductCategory | 'Tous';
  onSelectCategory: (cat: ProductCategory | 'Tous') => void;
  onAddToCart: (productId: string, quantity?: number) => void;
  onSignIn: () => Promise<boolean>;
  onSubmitReport: (input: {
    product: Product;
    reason: AntiScamReportReason;
    details: string;
  }) => Promise<string>;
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

const CATEGORY_TILES: {
  category: ProductCategory;
  subtitle: string;
  imageUrl: string;
}[] = [
  {
    category: 'Mode & Beauté',
    subtitle: 'Prêt-à-porter & soins neufs',
    imageUrl: '/src/assets/images/product_boubou_brode_1796930822068.jpg',
  },
  {
    category: 'Électronique',
    subtitle: 'Tech & audio scellés',
    imageUrl: '/src/assets/images/product_smartphone_pro_1796930821898.jpg',
  },
  {
    category: 'Maison & Cuisine',
    subtitle: 'Équipement neuf maison',
    imageUrl: '/src/assets/images/product_cafetiere_design_1796930822499.jpg',
  },
  {
    category: 'Accessoires',
    subtitle: 'Beauté, coffrets & extras',
    imageUrl: '/src/assets/images/product_karite_coffret_1796930822546.jpg',
  },
];

const REPORT_REASONS: { value: AntiScamReportReason; label: string }[] = [
  { value: 'article_utilise', label: 'Article déjà utilisé / occasion (interdit)' },
  { value: 'contrefacon_ou_arnaque', label: 'Contrefaçon, faux visuel ou arnaque' },
  { value: 'faux_vendeur', label: 'Faux vendeur / ne possède pas le stock' },
  { value: 'produit_non_recu', label: 'Problème de livraison / commande suspecte' },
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
  user,
  selectedCategory,
  onSelectCategory,
  onAddToCart,
  onSignIn,
  onSubmitReport,
  onDeleteProduct,
  onOpenSellerDashboard,
  onOpenAddFirstProduct,
  onOpenCreateSeller,
  onOpenCustomizeApp,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStoreId, setSelectedStoreId] = useState<string>('tous');
  const [onlyVerifiedSellers, setOnlyVerifiedSellers] = useState(false);
  const [sortBy, setSortBy] = useState<'popular' | 'price_asc' | 'price_desc'>('popular');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [modalQty, setModalQty] = useState(1);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [cardConfirmId, setCardConfirmId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Report state in PDP modal
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<AntiScamReportReason>('article_utilise');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [reportSuccess, setReportSuccess] = useState(false);

  const storeMap = useMemo(() => {
    const map = new Map<string, SellerProfile>();
    for (const s of sellers) {
      map.set(s.id, s);
    }
    return map;
  }, [sellers]);

  const activeSellers = useMemo(
    () => sellers.filter((s) => s.verificationStatus !== 'suspendu'),
    [sellers]
  );

  const visibleProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (!p.active) return false;
      const store = storeMap.get(p.storeId);
      if (store?.verificationStatus === 'suspendu') return false;
      if (onlyVerifiedSellers && store?.verificationStatus !== 'verifie') return false;
      if (selectedCategory !== 'Tous' && p.category !== selectedCategory) return false;
      if (selectedStoreId !== 'tous' && p.storeId !== selectedStoreId) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.sellerName.toLowerCase().includes(q) ||
        (p.brandOrOrigin && p.brandOrOrigin.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return a.priceFcfa - b.priceFcfa;
      if (sortBy === 'price_desc') return b.priceFcfa - a.priceFcfa;
      return b.salesCount - a.salesCount;
    });
  }, [
    products,
    storeMap,
    onlyVerifiedSellers,
    searchQuery,
    selectedCategory,
    selectedStoreId,
    sortBy,
  ]);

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
    setReportOpen(false);
    setReportReason('article_utilise');
    setReportDetails('');
    setReportError(null);
    setReportSuccess(false);
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProduct) return;
    setReportError(null);
    setReportSubmitting(true);
    try {
      await onSubmitReport({
        product: activeProduct,
        reason: reportReason,
        details: reportDetails,
      });
      setReportSuccess(true);
      setReportDetails('');
    } catch (err) {
      setReportError(
        err instanceof Error
          ? err.message
          : "Impossible d'envoyer le signalement pour le moment."
      );
    } finally {
      setReportSubmitting(false);
    }
  };

  const btnAccentClass = PRIMARY_BTN[config.accentTheme];

  return (
    <div className="pb-20">
      {/* Slim Buyer Protection & Anti-Scam Strip (Shein/Alibaba Assurance Bar) */}
      <div className="bg-stone-900 text-stone-100 border-b border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-[11px] sm:text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-medium">
            <span className="inline-flex items-center gap-1.5 text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              100% Articles Neufs Uniquement
            </span>
            <span className="text-stone-500 hidden sm:inline">·</span>
            <span className="inline-flex items-center gap-1.5">
              <PackageCheck className="w-3.5 h-3.5 text-stone-400 shrink-0" aria-hidden="true" />
              Stock propre aux vendeurs
            </span>
            <span className="text-stone-500 hidden md:inline">·</span>
            <span className="hidden md:inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-stone-400 shrink-0" aria-hidden="true" />
              Paiement protégé en séquestre jusqu&apos;à livraison
            </span>
          </div>
          <span className="text-stone-400 font-mono">
            Zéro occasion · Zéro arnaque
          </span>
        </div>
      </div>

      {/* Section 1: Shein / Alibaba Hybrid Commerce Header & Visual Hero */}
      <section className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6">
          {/* Alibaba-style Search Bar + Quick Seller Actions */}
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un article neuf, une marque, un vendeur ou une ville..."
                aria-label="Rechercher un produit sur la plateforme"
                className="w-full pl-10 pr-4 py-2.5 text-base sm:text-sm bg-stone-50 border-2 border-stone-900 rounded-lg text-stone-900 placeholder:text-stone-400 focus:outline-none focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onOpenCreateSeller}
                className={`px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${btnAccentClass}`}
              >
                Vendre mes produits neufs
              </button>
              <button
                type="button"
                onClick={onOpenSellerDashboard}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-stone-800 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Store className="w-4 h-4" aria-hidden="true" />
                <span>Espace vendeur</span>
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={onOpenCustomizeApp}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-stone-700 border border-stone-200 hover:border-stone-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                  <span>Personnaliser</span>
                </button>
              )}
            </div>
          </div>

          {/* Compact Split Commerce Showcase */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Hero Banner */}
            <div className="lg:col-span-7 relative rounded-xl overflow-hidden bg-stone-900 min-h-[240px] sm:min-h-[290px] flex items-end">
              <img
                src={HERO_IMAGE_URL}
                alt="Articles neufs sélectionnés par des vendeurs vérifiés"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/45 to-stone-950/15 pointer-events-none" />
              <div className="relative z-10 p-6 sm:p-8 text-white max-w-xl">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-orange-300 mb-2">
                  {config.appName} · Plateforme Shopping Sécurisée
                </p>
                <h1
                  className="font-display font-bold tracking-tight leading-[1.1] mb-2.5"
                  style={{ fontSize: 'clamp(1.65rem, 3vw, 2.4rem)', textWrap: 'balance' }}
                >
                  {config.heroHeadline}
                </h1>
                <p className="text-xs sm:text-sm text-stone-200 leading-relaxed mb-5 line-clamp-2">
                  {config.heroSubheadline}
                </p>
                <a
                  href="#catalogue"
                  className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${btnAccentClass}`}
                >
                  <span>Découvrir les arrivages neufs</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Shein-style 2x2 Visual Category Mosaic */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {CATEGORY_TILES.map((tile) => {
                const isActive = selectedCategory === tile.category;
                return (
                  <button
                    key={tile.category}
                    type="button"
                    onClick={() => {
                      onSelectCategory(tile.category);
                      document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`group relative rounded-xl overflow-hidden text-left border transition-all cursor-pointer min-h-[116px] ${
                      isActive
                        ? 'border-stone-900 ring-2 ring-stone-900'
                        : 'border-stone-200 hover:border-stone-400'
                    }`}
                  >
                    <img
                      src={tile.imageUrl}
                      alt={tile.category}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/35 to-transparent" />
                    <div className="relative z-10 h-full p-3.5 flex flex-col justify-end text-white">
                      <p className="font-display text-sm font-bold leading-tight">
                        {tile.category}
                      </p>
                      <p className="text-[11px] text-stone-200 mt-0.5 line-clamp-1">
                        {tile.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Alibaba-style 3-Column Anti-Scam Trust Guarantees */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
            <div className="flex items-start gap-3 p-3.5 rounded-lg bg-stone-50 border border-stone-200">
              <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs font-bold text-stone-900">
                  Neuf &amp; jamais utilisé obligatoire
                </p>
                <p className="text-[11px] text-stone-600 mt-0.5 leading-relaxed">
                  Chaque vendeur certifie vendre ses propres produits neufs en stock réel. Les articles d&apos;occasion sont bloqués.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-lg bg-stone-50 border border-stone-200">
              <Lock className="w-5 h-5 text-stone-800 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs font-bold text-stone-900">
                  Paiement protégé en séquestre
                </p>
                <p className="text-[11px] text-stone-600 mt-0.5 leading-relaxed">
                  Vos paiements Wave ou Orange Money restent bloqués en sécurité jusqu&apos;à la livraison de votre colis.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-lg bg-stone-50 border border-stone-200">
              <AlertTriangle className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs font-bold text-stone-900">
                  Contrôle &amp; suspension anti-arnaque
                </p>
                <p className="text-[11px] text-stone-600 mt-0.5 leading-relaxed">
                  Signalez toute annonce suspecte depuis sa fiche. Les comptes frauduleux sont suspendus immédiatement.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Verified / Active Boutiques Directory Strip (Alibaba Supplier Bar) */}
      {activeSellers.length > 0 && (
        <section className="bg-stone-50 border-b border-stone-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center gap-3 overflow-x-auto">
            <span className="text-xs font-semibold text-stone-500 whitespace-nowrap shrink-0">
              Boutiques :
            </span>
            <button
              type="button"
              onClick={() => setSelectedStoreId('tous')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedStoreId === 'tous'
                  ? 'bg-stone-900 text-white'
                  : 'bg-white text-stone-700 border border-stone-200 hover:border-stone-400'
              }`}
            >
              Toutes ({activeSellers.length})
            </button>
            {activeSellers.map((s) => {
              const selected = selectedStoreId === s.id;
              const isVerified = s.verificationStatus === 'verifie';
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedStoreId(selected ? 'tous' : s.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-stone-900 text-white'
                      : 'bg-white text-stone-700 border border-stone-200 hover:border-stone-400'
                  }`}
                >
                  {isVerified && (
                    <BadgeCheck
                      className={`w-3.5 h-3.5 shrink-0 ${
                        selected ? 'text-emerald-400' : 'text-emerald-600'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <span>{s.storeName}</span>
                  <span className={selected ? 'text-stone-400' : 'text-stone-400'}>
                    · {s.city}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Section 2: Catalogue Filters & Dense Shein-Style Merchandising Grid */}
      <section id="catalogue" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-stone-200">
          {/* Interactive Category Tabs */}
          <div
            role="tablist"
            aria-label="Filtrer par catégorie"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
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

          {/* Trust filter & Sort Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-stone-700 bg-white border border-stone-200 rounded-lg cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyVerifiedSellers}
                onChange={(e) => setOnlyVerifiedSellers(e.target.checked)}
                className="rounded border-stone-300 text-emerald-700 focus:ring-emerald-600"
              />
              <BadgeCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              <span>Vendeurs vérifiés uniquement</span>
            </label>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'popular' | 'price_asc' | 'price_desc')
              }
              aria-label="Trier les produits"
              className="px-3 py-2 text-xs sm:text-sm bg-white border border-stone-200 rounded-lg text-stone-700 focus:outline-none focus:ring-2 focus:ring-stone-900"
            >
              <option value="popular">Les plus demandés</option>
              <option value="price_asc">Prix croissant</option>
              <option value="price_desc">Prix décroissant</option>
            </select>
          </div>
        </div>

        {/* Product Count */}
        <div className="flex items-center justify-between py-3.5 text-xs text-stone-500">
          <span>
            {visibleProducts.length} produit{visibleProducts.length > 1 ? 's' : ''} neuf
            {visibleProducts.length > 1 ? 's' : ''} disponible
            {visibleProducts.length > 1 ? 's' : ''}
          </span>
          <span>Expédition vérifiée · Dakar &amp; Régions</span>
        </div>

        {/* Dense 2-to-4 Column Shein-Style Product Grid */}
        {loadingPublic ? (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="bg-white border border-stone-200 rounded-xl overflow-hidden"
              >
                <div className="aspect-[3/4] w-full bg-stone-100" />
                <div className="p-3.5 space-y-2.5">
                  <div className="h-3 w-1/2 bg-stone-100 rounded" />
                  <div className="h-4 w-3/4 bg-stone-100 rounded" />
                  <div className="h-7 w-full bg-stone-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-xl py-16 px-6 text-center">
            {products.length === 0 ? (
              <>
                <p className="font-display text-lg font-semibold text-stone-900 mb-2">
                  Votre plateforme est prête
                </p>
                <p className="text-sm text-stone-500 mb-6 max-w-md mx-auto">
                  Aucun article neuf n&apos;est encore publié. Ajoutez votre propre
                  produit neuf depuis votre espace vendeur pour démarrer.
                </p>
                <button
                  type="button"
                  onClick={onOpenAddFirstProduct}
                  className={`px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${btnAccentClass}`}
                >
                  Publier un produit neuf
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
                    setOnlyVerifiedSellers(false);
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
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
            {visibleProducts.map((product) => {
              const outOfStock = product.stock <= 0;
              const isAdded = justAddedId === product.id;
              const store = storeMap.get(product.storeId);
              const isVerifiedStore = store?.verificationStatus === 'verifie';
              const discountPct =
                product.compareAtFcfa && product.compareAtFcfa > product.priceFcfa
                  ? Math.round(
                      ((product.compareAtFcfa - product.priceFcfa) /
                        product.compareAtFcfa) *
                        100
                    )
                  : 0;

              return (
                <article
                  key={product.id}
                  onClick={() => openModal(product)}
                  className="group bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  {/* Visual Commerce 3:4 Frame */}
                  <div className="aspect-[4/4] sm:aspect-[3/4] w-full bg-stone-100 overflow-hidden relative">
                    <ProductVisual
                      imageUrl={product.imageUrl}
                      visualVariant={product.visualVariant}
                      title={product.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>

                  {/* Merchandising Card Body */}
                  <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-1 text-[11px] text-stone-500">
                        <span className="font-semibold text-emerald-700 truncate">
                          Neuf · Stock propre
                        </span>
                        {product.salesCount > 0 && (
                          <span className="shrink-0 font-mono tabular-nums text-stone-500">
                            {product.salesCount} vendus
                          </span>
                        )}
                      </div>

                      <h2 className="font-display text-xs sm:text-sm font-semibold text-stone-900 leading-snug line-clamp-2">
                        {product.title}
                      </h2>

                      <div className="flex items-center gap-1 text-[11px] text-stone-500 truncate">
                        {isVerifiedStore && (
                          <BadgeCheck
                            className="w-3.5 h-3.5 text-emerald-600 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span className="truncate">
                          {product.sellerName} · {product.city}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-stone-100 space-y-2.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-mono text-sm sm:text-base font-bold text-stone-900 tabular-nums">
                            {formatFcfa(product.priceFcfa)}
                          </p>
                          {product.compareAtFcfa &&
                            product.compareAtFcfa > product.priceFcfa && (
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono text-[11px] text-stone-400 line-through tabular-nums">
                                  {formatFcfa(product.compareAtFcfa)}
                                </span>
                                {discountPct > 0 && (
                                  <span className="font-mono text-[11px] font-bold text-orange-600 tabular-nums">
                                    -{discountPct}%
                                  </span>
                                )}
                              </div>
                            )}
                        </div>

                        <span className="text-[11px] font-medium text-stone-500 shrink-0">
                          {outOfStock ? 'Rupture' : `${product.stock} disp.`}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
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
                            className={`px-2 py-2 text-[11px] font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              cardConfirmId === product.id
                                ? 'bg-red-600 text-white hover:bg-red-700'
                                : 'bg-red-50 text-red-700 hover:bg-red-100'
                            }`}
                          >
                            {cardConfirmId === product.id ? (
                              'Confirmer'
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={(e) => handleQuickAdd(e, product.id)}
                          className={`flex-1 py-2 px-3 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                            isAdded ? 'bg-emerald-700 text-white' : btnAccentClass
                          }`}
                        >
                          {isAdded ? (
                            <span className="inline-flex items-center justify-center gap-1">
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              Ajouté
                            </span>
                          ) : (
                            '+ Panier'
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

      {/* Section 3: Seller Anti-Scam Onboarding Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14">
        <div className="bg-stone-900 text-white rounded-xl p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-emerald-400 mb-2">
              Charte Qualité Vendeurs · Commission fixe{' '}
              {Math.round(config.commissionRate * 100)}%
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight mb-2">
              Vendez vos propres produits neufs sur {config.appName}
            </h2>
            <p className="text-sm text-stone-300 leading-relaxed">
              Ouvrez votre boutique vérifiée, publiez uniquement vos articles neufs en
              stock réel et recevez vos paiements Wave ou Orange Money après livraison
              confirmée.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenCreateSeller}
              className="px-5 py-3 text-sm font-semibold text-stone-900 bg-white hover:bg-stone-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ouvrir ma boutique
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

      {/* Product Detail Modal (PDP) with Anti-Scam Guarantees & Report Form */}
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

            <div className="p-6 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-start justify-between gap-4 mb-2">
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
                  className="font-display text-xl sm:text-2xl font-bold text-stone-900 mb-3"
                >
                  {activeProduct.title}
                </h2>

                <div className="flex items-baseline gap-3 mb-4">
                  <span className="font-mono text-2xl font-bold text-stone-900 tabular-nums">
                    {formatFcfa(activeProduct.priceFcfa)}
                  </span>
                  {activeProduct.compareAtFcfa &&
                    activeProduct.compareAtFcfa > activeProduct.priceFcfa && (
                      <span className="font-mono text-sm text-stone-400 line-through tabular-nums">
                        {formatFcfa(activeProduct.compareAtFcfa)}
                      </span>
                    )}
                </div>

                <p className="text-sm text-stone-600 leading-relaxed mb-4">
                  {activeProduct.description}
                </p>

                {/* Anti-Scam Product Guarantee Box */}
                <div className="p-3.5 rounded-lg bg-emerald-50/70 border border-emerald-200 mb-4 space-y-1.5 text-xs">
                  <p className="font-semibold text-emerald-900 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                    Garantie Anti-Arnaque {config.appName}
                  </p>
                  <p className="text-emerald-800">
                    Article certifié <strong>100% neuf, jamais utilisé</strong> · Vendu
                    directement par le propriétaire du stock · Paiement retenu jusqu&apos;à
                    livraison.
                  </p>
                </div>

                <div className="space-y-2 py-3 border-y border-stone-100 text-xs text-stone-600">
                  <div className="flex items-center justify-between gap-2">
                    <span>Vendu par</span>
                    <span className="font-semibold text-stone-900 inline-flex items-center gap-1">
                      {storeMap.get(activeProduct.storeId)?.verificationStatus === 'verifie' && (
                        <BadgeCheck
                          className="w-3.5 h-3.5 text-emerald-600"
                          aria-hidden="true"
                        />
                      )}
                      {activeProduct.sellerName}
                      {storeMap.get(activeProduct.storeId)?.verificationStatus === 'verifie'
                        ? ' (Vérifié)'
                        : ''}
                    </span>
                  </div>
                  {activeProduct.brandOrOrigin && (
                    <div className="flex items-center justify-between">
                      <span>Marque / Origine</span>
                      <span className="font-medium text-stone-900">
                        {activeProduct.brandOrOrigin}
                      </span>
                    </div>
                  )}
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
                        ? `${activeProduct.stock} unité(s) neuve(s)`
                        : 'En rupture de stock'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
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

                {/* Buyer Report / Anti-Scam Action */}
                <div className="pt-2 border-t border-stone-100">
                  {!reportOpen ? (
                    <button
                      type="button"
                      onClick={() => setReportOpen(true)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-red-700 cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Signaler un produit suspect ou usagé</span>
                    </button>
                  ) : reportSuccess ? (
                    <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                      Signalement transmis à l&apos;équipe sécurité {config.appName}. Merci de
                      protéger la communauté.
                    </div>
                  ) : !user ? (
                    <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 space-y-2.5">
                      <p className="text-xs text-stone-700">
                        Connectez-vous avec Google pour envoyer un signalement vérifié :
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void onSignIn()}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-stone-900 hover:bg-stone-800 rounded-md cursor-pointer"
                        >
                          <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Continuer avec Google</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setReportOpen(false)}
                          className="px-3 py-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 cursor-pointer"
                        >
                          Annuler
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleReportSubmit}
                      className="p-3 rounded-lg bg-stone-50 border border-stone-200 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-stone-900">
                          Signalement Anti-Arnaque
                        </span>
                        <button
                          type="button"
                          onClick={() => setReportOpen(false)}
                          className="text-xs text-stone-500 hover:text-stone-900 cursor-pointer"
                        >
                          Fermer
                        </button>
                      </div>
                      {reportError && (
                        <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded px-2.5 py-1.5">
                          {reportError}
                        </p>
                      )}
                      <select
                        value={reportReason}
                        onChange={(e) =>
                          setReportReason(e.target.value as AntiScamReportReason)
                        }
                        aria-label="Motif du signalement"
                        className="w-full px-2.5 py-2 text-xs bg-white border border-stone-200 rounded-md"
                      >
                        {REPORT_REASONS.map((r) => (
                          <option key={r.value} value={r.value}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                      <textarea
                        rows={2}
                        value={reportDetails}
                        onChange={(e) => setReportDetails(e.target.value)}
                        placeholder="Expliquez pourquoi ce produit semble déjà utilisé, faux ou suspect..."
                        className="w-full px-2.5 py-2 text-xs bg-white border border-stone-200 rounded-md"
                      />
                      <button
                        type="submit"
                        disabled={reportSubmitting}
                        className="w-full py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md cursor-pointer disabled:opacity-50"
                      >
                        {reportSubmitting
                          ? 'Envoi en cours...'
                          : 'Envoyer le signalement'}
                      </button>
                    </form>
                  )}
                </div>

                {isAdmin && onDeleteProduct && (
                  <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-3">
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
        </div>
      )}
    </div>
  );
};
