import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Flag,
  Heart,
  Home,
  LayoutGrid,
  Lock,
  LogIn,
  MapPin,
  Minus,
  PackageCheck,
  Percent,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Store,
  Trash2,
  User as UserIcon,
  X,
} from 'lucide-react';
import {
  matchesSheinDepartment,
  SHEIN_DEPARTMENTS,
  SHEIN_SHELF_BOXES,
  SheinShelfBox,
} from '../data/catalog';
import {
  AccentTheme,
  AntiScamReportReason,
  MarketplaceConfig,
  Product,
  ProductCategory,
  SellerProfile,
  TargetAudience,
} from '../types';
import { formatFcfa } from '../utils/format';
import { CategoryVisual } from './CategoryVisual';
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

const REPORT_REASONS: { value: AntiScamReportReason; label: string }[] = [
  { value: 'article_utilise', label: 'Article déjà utilisé / occasion (interdit)' },
  { value: 'contrefacon_ou_arnaque', label: 'Contrefaçon, faux visuel ou arnaque' },
  { value: 'faux_vendeur', label: 'Faux vendeur / ne possède pas le stock' },
  { value: 'produit_non_recu', label: 'Problème de livraison / commande suspecte' },
];

const PRIMARY_BTN: Record<AccentTheme, string> = {
  orange: 'bg-[#F97316] hover:bg-[#EA580C] text-white',
  emerald: 'bg-emerald-700 hover:bg-emerald-800 text-white',
  blue: 'bg-blue-700 hover:bg-blue-800 text-white',
  stone: 'bg-[#111827] hover:bg-stone-800 text-white',
};

const HERO_MODE_BANNER = '/src/assets/images/hero_mode_senegal_1797001232533.jpg';
const BEAUTY_WELLNESS_BANNER =
  '/src/assets/images/banner_beaute_bienetre_1797001232326.jpg';
const FAVORITES_STORAGE_KEY = 'halyshop_favorites_v1';

function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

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
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('Tous');
  const [selectedAudience, setSelectedAudience] = useState<TargetAudience | 'Tous'>('Tous');
  const [selectedStoreId, setSelectedStoreId] = useState<string>('tous');
  const [onlyVerifiedSellers, setOnlyVerifiedSellers] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [onlyPromos, setOnlyPromos] = useState(false);
  const [showAllCategories, setShowAllCategories] = useState(true);
  const [sortBy, setSortBy] = useState<'popular' | 'price_asc' | 'price_desc'>('popular');
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => loadFavorites());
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

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [favoriteIds]);

  const toggleFavorite = (e: React.MouseEvent, productId: string) => {
    e.stopPropagation();
    setFavoriteIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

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

  // Filter category boxes by selected department if narrowed, otherwise all 30
  const visibleShelfBoxes = useMemo(() => {
    const base =
      selectedCategory === 'Tous'
        ? SHEIN_SHELF_BOXES
        : SHEIN_SHELF_BOXES.filter((box) =>
            matchesSheinDepartment(box.category, selectedCategory, box.subCategory)
          );
    const list = base.length > 0 ? base : SHEIN_SHELF_BOXES;
    return showAllCategories ? list : list.slice(0, 12);
  }, [selectedCategory, showAllCategories]);

  // Match product against any of the 30 category boxes (including legacy alias support)
  const productMatchesBox = (p: Product, box: SheinShelfBox) => {
    const sub = p.subCategory?.toLowerCase() || '';
    if (sub === box.subCategory.toLowerCase()) {
      return true;
    }
    if (box.id === 'robes' && sub === 'robes & ensembles') return true;
    if (box.id === 'tshirts' && sub === 't-shirts & polos') return true;
    if (
      box.id === 'chaussures-homme' &&
      (sub === 'baskets & sneakers' || sub === 'chaussures de ville')
    ) {
      return true;
    }
    if (box.id === 'chaussures-femme' && sub === 'sandales & talons') return true;
    if (box.id === 'sacs-a-main' && sub === 'sacs & bijoux') return true;
    if (
      (box.id === 'skincare' || box.id === 'parfums') &&
      sub === 'soins & parfums'
    ) {
      return true;
    }

    const hay = `${p.title} ${p.description} ${sub}`.toLowerCase();
    if (box.keywords.some((kw) => hay.includes(kw))) {
      return true;
    }
    if (
      box.audienceHint &&
      p.category === box.category &&
      p.targetAudience === box.audienceHint
    ) {
      return true;
    }
    return false;
  };

  const visibleProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const activeBox =
      selectedSubCategory !== 'Tous'
        ? SHEIN_SHELF_BOXES.find((b) => b.subCategory === selectedSubCategory)
        : undefined;

    const list = products.filter((p) => {
      if (!p.active) return false;
      const store = storeMap.get(p.storeId);
      if (store?.verificationStatus === 'suspendu') return false;
      if (onlyVerifiedSellers && store?.verificationStatus !== 'verifie') return false;
      if (onlyFavorites && !favoriteIds.includes(p.id)) return false;
      if (onlyPromos && !(p.compareAtFcfa && p.compareAtFcfa > p.priceFcfa)) {
        return false;
      }

      if (!matchesSheinDepartment(p.category, selectedCategory, p.subCategory)) {
        return false;
      }

      if (selectedSubCategory !== 'Tous') {
        if (activeBox) {
          if (!productMatchesBox(p, activeBox)) return false;
        } else if (p.subCategory !== selectedSubCategory) {
          return false;
        }
      }

      if (
        selectedAudience !== 'Tous' &&
        p.targetAudience &&
        p.targetAudience !== 'Unisexe' &&
        p.targetAudience !== selectedAudience
      ) {
        return false;
      }

      if (selectedStoreId !== 'tous' && p.storeId !== selectedStoreId) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.subCategory && p.subCategory.toLowerCase().includes(q)) ||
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
    onlyFavorites,
    onlyPromos,
    favoriteIds,
    selectedCategory,
    selectedSubCategory,
    selectedAudience,
    selectedStoreId,
    searchQuery,
    sortBy,
  ]);

  const handleSelectDepartment = (cat: ProductCategory | 'Tous') => {
    onSelectCategory(cat);
    setSelectedSubCategory('Tous');
  };

  const handleSelectShelfBox = (box: SheinShelfBox) => {
    if (selectedSubCategory === box.subCategory) {
      setSelectedSubCategory('Tous');
    } else {
      onSelectCategory(box.category);
      setSelectedSubCategory(box.subCategory);
    }
    document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedStoreId('tous');
    setSelectedAudience('Tous');
    setOnlyVerifiedSellers(false);
    setOnlyFavorites(false);
    setOnlyPromos(false);
    setSelectedSubCategory('Tous');
    onSelectCategory('Tous');
  };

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
  const displayHeadline =
    !config.heroHeadline ||
    config.heroHeadline === 'Votre boutique en ligne au Sénégal.'
      ? 'Mode, Beauté & Bien-être'
      : config.heroHeadline;
  const displaySubheadline =
    !config.heroSubheadline ||
    config.heroSubheadline.startsWith('Publiez vos produits')
      ? 'Tout ce dont vous avez besoin, au même endroit !'
      : config.heroSubheadline;

  return (
    <div className="pb-24 md:pb-16 bg-gradient-to-b from-[#FFF5EC] via-[#FFFDFB] to-[#FFFFFF]">
      {/* Slim Non-Sticky Anti-Scam Assurance Strip */}
      <div className="bg-[#FFF2E6] text-stone-700 border-b border-orange-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-[11px] sm:text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-medium">
            <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              100% Articles Neufs Uniquement
            </span>
            <span className="text-orange-300 hidden sm:inline">·</span>
            <span className="inline-flex items-center gap-1.5">
              <PackageCheck className="w-3.5 h-3.5 text-[#EA580C] shrink-0" aria-hidden="true" />
              Stock propre vendeur vérifié
            </span>
            <span className="text-orange-300 hidden md:inline">·</span>
            <span className="hidden md:inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-stone-500 shrink-0" aria-hidden="true" />
              Paiement protégé en séquestre jusqu&apos;à livraison
            </span>
          </div>
          <span className="text-[#EA580C] font-semibold">
            Zéro occasion · Zéro arnaque
          </span>
        </div>
      </div>

      {/* Section 1: Search Bar & Luminous Peach-Orange Hero Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-5">
        {/* Search Bar + Quick Audience & Seller Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un produit..."
              aria-label="Rechercher un produit sur la plateforme"
              className="w-full pl-11 pr-10 py-3 text-base sm:text-sm bg-[#F5F5F7] border border-stone-200/80 rounded-2xl text-[#111827] placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-[#F97316] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Effacer la recherche"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-[#111827] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex items-center bg-white border border-stone-200 rounded-xl p-1">
              {(['Tous', 'Femme', 'Homme', 'Enfant'] as const).map((aud) => (
                <button
                  key={aud}
                  type="button"
                  onClick={() => setSelectedAudience(aud)}
                  className={`px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    selectedAudience === aud
                      ? 'bg-[#F97316] text-white'
                      : 'text-stone-600 hover:text-[#111827]'
                  }`}
                >
                  {aud}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onOpenCreateSeller}
              className={`px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${btnAccentClass}`}
            >
              Vendre mes articles neufs
            </button>
            <button
              type="button"
              onClick={onOpenSellerDashboard}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#111827] bg-white border border-stone-200 hover:border-[#F97316] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Store className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
              <span>Espace vendeur</span>
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={onOpenCustomizeApp}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs sm:text-sm font-medium text-stone-700 bg-white border border-stone-200 hover:border-[#F97316] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                <span>Personnaliser</span>
              </button>
            )}
          </div>
        </div>

        {/* Banner 1: Mode, Beauté & Bien-être (Peach-Orange Gradient Split) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-orange-100 bg-gradient-to-r from-[#FFF2E7] via-[#FFE7D4] to-[#FFD5B4] shadow-[0_8px_24px_rgba(249,115,22,0.08)] items-stretch">
          <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
            <p className="text-xs font-semibold text-[#EA580C] mb-1.5">
              {config.appName} · Achetez mieux, vivez mieux !
            </p>
            <h1
              className="font-display font-bold text-[#111827] tracking-tight leading-[1.08] mb-2.5"
              style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)', textWrap: 'balance' }}
            >
              {displayHeadline}
            </h1>
            <p className="text-sm sm:text-base text-stone-700 leading-relaxed mb-5 max-w-md">
              {displaySubheadline}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#nos-categories"
                className={`inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded-full transition-colors whitespace-nowrap shadow-sm ${btnAccentClass}`}
              >
                <span>Découvrir</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => {
                  handleSelectDepartment('Vêtements');
                  document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#111827] bg-white/90 hover:bg-white border border-orange-200/80 rounded-full transition-colors cursor-pointer"
              >
                Mode &amp; Vêtements
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 aspect-[16/9] lg:aspect-auto lg:min-h-[280px] bg-[#FFE4CE]">
            <img
              src={HERO_MODE_BANNER}
              alt="Mode, Beauté & Bien-être sur Halyshop"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-right"
            />
          </div>
        </div>
      </section>

      {/* Section 2: "Nos catégories" 30-Tile Clean Grid */}
      <section id="nos-categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7">
        <div className="bg-white border border-stone-100 rounded-2xl p-4 sm:p-6 shadow-[0_2px_14px_rgba(17,24,39,0.03)] space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#111827]">
              Nos catégories
            </h2>

            <button
              type="button"
              onClick={() => {
                if (selectedCategory !== 'Tous' || selectedSubCategory !== 'Tous') {
                  onSelectCategory('Tous');
                  setSelectedSubCategory('Tous');
                  setShowAllCategories(true);
                } else {
                  setShowAllCategories((prev) => !prev);
                }
              }}
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#EA580C] hover:text-[#C2410C] cursor-pointer whitespace-nowrap"
            >
              <span>
                {selectedCategory !== 'Tous' || selectedSubCategory !== 'Tous'
                  ? 'Voir tout (30)'
                  : showAllCategories
                    ? 'Réduire'
                    : 'Voir tout'}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Department Filter Strip */}
          <div
            role="tablist"
            aria-label="Rayons principaux"
            className="flex items-center gap-1.5 overflow-x-auto pb-1"
          >
            {SHEIN_DEPARTMENTS.map((dept) => {
              const active = selectedCategory === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectDepartment(dept)}
                  className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#F97316] text-white'
                      : 'bg-[#F6F6F8] text-stone-700 hover:bg-orange-50 hover:text-[#EA580C]'
                  }`}
                >
                  {dept}
                </button>
              );
            })}
          </div>

          {/* 30 Clean Category Boxes */}
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
            {visibleShelfBoxes.map((box) => {
              const isSelected = selectedSubCategory === box.subCategory;
              return (
                <button
                  key={box.id}
                  type="button"
                  onClick={() => handleSelectShelfBox(box)}
                  className="group flex flex-col items-center text-center cursor-pointer focus-visible:outline-none"
                >
                  <div
                    className={`w-full aspect-square rounded-2xl overflow-hidden transition-all duration-200 ${
                      isSelected
                        ? 'ring-2 ring-[#F97316] bg-orange-50/40 shadow-sm'
                        : 'bg-[#F7F7F9] border border-stone-100 group-hover:border-orange-200 group-hover:shadow-sm'
                    }`}
                  >
                    <CategoryVisual
                      id={box.id}
                      label={box.label}
                      imageUrl={box.imageUrl}
                    />
                  </div>
                  <span
                    className={`mt-1.5 text-[11px] sm:text-xs font-semibold leading-tight line-clamp-2 ${
                      isSelected ? 'text-[#EA580C]' : 'text-[#111827]'
                    }`}
                  >
                    {box.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Secondary Promo Banner 2: Beauté & Bien-être */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-orange-100 bg-gradient-to-r from-[#FFF3EA] via-[#FFE8D6] to-[#FFD8BA] items-stretch">
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-center">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#111827] tracking-tight mb-1.5">
              Prenez soin de vous
            </h2>
            <p className="text-sm text-stone-700 mb-4 max-w-md">
              avec nos produits de beauté et de bien-être — skincare, karité pur &amp;
              parfums neufs
            </p>
            <div>
              <button
                type="button"
                onClick={() => {
                  handleSelectDepartment('Beauté & Soins');
                  document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-full transition-colors whitespace-nowrap shadow-sm cursor-pointer ${btnAccentClass}`}
              >
                <span>Découvrir</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="lg:col-span-6 aspect-[16/9] lg:aspect-auto lg:min-h-[210px] bg-[#FFE5D0]">
            <img
              src={BEAUTY_WELLNESS_BANNER}
              alt="Produits de beauté, karité et bien-être"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* Verified / Active Boutiques Directory Strip */}
      {activeSellers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <div className="bg-white border border-stone-200/80 rounded-2xl px-4 py-3 flex items-center gap-2 overflow-x-auto">
            <span className="text-xs font-semibold text-stone-500 whitespace-nowrap shrink-0">
              Boutiques vérifiées :
            </span>
            <button
              type="button"
              onClick={() => setSelectedStoreId('tous')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedStoreId === 'tous'
                  ? 'bg-[#F97316] text-white'
                  : 'bg-[#F6F6F8] text-stone-700 hover:bg-orange-50'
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
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#F97316] text-white'
                      : 'bg-[#F6F6F8] text-stone-700 hover:bg-orange-50'
                  }`}
                >
                  {isVerified && (
                    <BadgeCheck
                      className={`w-3.5 h-3.5 shrink-0 ${
                        selected ? 'text-white' : 'text-emerald-600'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <span>{s.storeName}</span>
                  <span className={selected ? 'text-orange-100' : 'text-stone-400'}>
                    · {s.city}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Section 3: Product Grid */}
      <section id="catalogue" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-200/80">
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-600">
            <span className="font-semibold text-[#111827] text-sm">
              {onlyFavorites
                ? 'Mes favoris'
                : onlyPromos
                  ? 'Promotions en cours'
                  : selectedSubCategory !== 'Tous'
                    ? selectedSubCategory
                    : selectedCategory !== 'Tous'
                      ? selectedCategory
                      : 'Sélection complète'}
            </span>
            <span className="text-stone-400">·</span>
            <span>
              {visibleProducts.length} article{visibleProducts.length > 1 ? 's' : ''} neuf
              {visibleProducts.length > 1 ? 's' : ''}
            </span>
            {(onlyFavorites ||
              onlyPromos ||
              selectedCategory !== 'Tous' ||
              selectedSubCategory !== 'Tous') && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="ml-2 text-xs font-semibold text-[#EA580C] hover:underline cursor-pointer"
              >
                Réinitialiser
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyPromos((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                onlyPromos
                  ? 'bg-[#F97316] text-white border-[#F97316]'
                  : 'bg-white text-stone-700 border-stone-200 hover:border-[#F97316]'
              }`}
            >
              <Percent className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Promotions</span>
            </button>

            <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-stone-700 bg-white border border-stone-200 rounded-xl cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyVerifiedSellers}
                onChange={(e) => setOnlyVerifiedSellers(e.target.checked)}
                className="rounded border-stone-300 text-emerald-700 focus:ring-emerald-600"
              />
              <BadgeCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              <span>Vendeurs vérifiés</span>
            </label>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'popular' | 'price_asc' | 'price_desc')
              }
              aria-label="Trier les produits"
              className="px-3 py-2 text-xs sm:text-sm bg-white border border-stone-200 rounded-xl text-stone-700 focus:outline-none focus:ring-2 focus:ring-[#F97316]"
            >
              <option value="popular">Les plus demandés</option>
              <option value="price_asc">Prix croissant</option>
              <option value="price_desc">Prix décroissant</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        <div className="pt-5">
          {loadingPublic ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
              {[1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="bg-white border border-stone-200 rounded-2xl overflow-hidden"
                >
                  <div className="aspect-[3/4] w-full bg-orange-50/50" />
                  <div className="p-3.5 space-y-2.5">
                    <div className="h-3 w-1/2 bg-stone-100 rounded" />
                    <div className="h-4 w-3/4 bg-stone-100 rounded" />
                    <div className="h-7 w-full bg-stone-100 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : visibleProducts.length === 0 ? (
            <div className="bg-white border border-stone-200 rounded-2xl py-16 px-6 text-center">
              {products.length === 0 ? (
                <>
                  <p className="font-display text-lg font-semibold text-[#111827] mb-2">
                    Votre vitrine est prête
                  </p>
                  <p className="text-sm text-stone-500 mb-6 max-w-md mx-auto">
                    Aucun article neuf n&apos;est encore publié. Ajoutez votre première
                    tenue, chaussure, sac ou produit de beauté neuf depuis votre espace
                    vendeur.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenAddFirstProduct}
                    className={`px-5 py-2.5 text-sm font-semibold rounded-full transition-colors cursor-pointer ${btnAccentClass}`}
                  >
                    Publier un produit neuf
                  </button>
                </>
              ) : (
                <>
                  <p className="font-display text-lg font-semibold text-[#111827] mb-2">
                    Aucun article dans cette sélection pour l&apos;instant
                  </p>
                  <p className="text-sm text-stone-500 mb-6">
                    Essayez une autre catégorie ou réinitialisez vos filtres pour voir
                    tout le catalogue.
                  </p>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#F97316] rounded-full hover:bg-[#EA580C] transition-colors cursor-pointer"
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
                const isFav = favoriteIds.includes(product.id);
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
                    className="group bg-white border border-stone-200/80 rounded-2xl overflow-hidden flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(17,24,39,0.07)]"
                  >
                    <div className="aspect-[3/4] w-full bg-[#F7F7F9] overflow-hidden relative">
                      <ProductVisual
                        imageUrl={product.imageUrl}
                        visualVariant={product.visualVariant}
                        title={product.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <button
                        type="button"
                        onClick={(e) => toggleFavorite(e, product.id)}
                        aria-label={
                          isFav
                            ? `Retirer ${product.title} des favoris`
                            : `Ajouter ${product.title} aux favoris`
                        }
                        className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 hover:bg-white shadow-sm flex items-center justify-center cursor-pointer transition-transform active:scale-95"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            isFav
                              ? 'fill-[#F97316] text-[#F97316]'
                              : 'text-stone-500'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between gap-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-1 text-[11px] text-stone-500">
                          <span className="font-semibold text-emerald-700 truncate">
                            Neuf · {product.subCategory || product.category}
                          </span>
                          {product.salesCount > 0 && (
                            <span className="shrink-0 font-mono tabular-nums text-stone-500">
                              {product.salesCount} vendus
                            </span>
                          )}
                        </div>

                        <h2 className="font-display text-xs sm:text-sm font-semibold text-[#111827] leading-snug line-clamp-2">
                          {product.title}
                        </h2>

                        <div className="flex items-center justify-between gap-2 text-[11px] text-stone-500">
                          <span className="inline-flex items-center gap-1 truncate">
                            {isVerifiedStore && (
                              <BadgeCheck
                                className="w-3.5 h-3.5 text-emerald-600 shrink-0"
                                aria-hidden="true"
                              />
                            )}
                            <span className="truncate">
                              {product.sellerName} · {product.city}
                            </span>
                          </span>
                          {product.sizes && (
                            <span className="font-mono text-[10px] text-stone-500 shrink-0">
                              {product.sizes}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="pt-2.5 border-t border-stone-100 space-y-2.5">
                        <div className="flex items-baseline justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-mono text-sm sm:text-base font-bold text-[#111827] tabular-nums">
                              {formatFcfa(product.priceFcfa)}
                            </p>
                            {product.compareAtFcfa &&
                              product.compareAtFcfa > product.priceFcfa && (
                                <div className="flex items-center gap-1.5">
                                  <span className="font-mono text-[11px] text-stone-400 line-through tabular-nums">
                                    {formatFcfa(product.compareAtFcfa)}
                                  </span>
                                  {discountPct > 0 && (
                                    <span className="font-mono text-[11px] font-bold text-[#EA580C] tabular-nums">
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
                              className={`px-2 py-2 text-[11px] font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
                            className={`flex-1 py-2 px-3 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                              isAdded
                                ? 'bg-emerald-700 text-white'
                                : 'bg-[#F97316] hover:bg-[#EA580C] text-white'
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
        </div>
      </section>

      {/* Section 4: Seller Onboarding & Protection Footer Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="bg-gradient-to-r from-[#FFF0E4] via-[#FFE5D1] to-[#FFD5B5] border border-orange-100 text-[#111827] rounded-2xl p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#EA580C] mb-2">
              Programme Vendeurs Vérifiés · Commission fixe{' '}
              {Math.round(config.commissionRate * 100)}%
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight mb-2">
              Vendez vos propres produits neufs sur {config.appName}
            </h2>
            <p className="text-sm text-stone-700 leading-relaxed">
              Classez vos vêtements, chaussures, sacs, parfums et soins dans nos 30
              catégories dédiées, encaissez par Wave ou Orange Money après livraison.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenCreateSeller}
              className="px-5 py-3 text-sm font-semibold text-white bg-[#F97316] hover:bg-[#EA580C] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              Ouvrir ma boutique
            </button>
            <button
              type="button"
              onClick={onOpenSellerDashboard}
              className="px-5 py-3 text-sm font-semibold text-[#111827] bg-white hover:bg-orange-50 border border-orange-200 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Tableau de bord
            </button>
          </div>
        </div>
      </section>

      {/* Mobile Bottom Navigation Bar (compact <= 56px, 100% wired) */}
      <nav
        aria-label="Navigation mobile"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-white/95 backdrop-blur-sm border-t border-stone-200 grid grid-cols-5 items-center px-1"
      >
        <button
          type="button"
          onClick={() => {
            resetAllFilters();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center h-full gap-0.5 text-[10px] font-semibold cursor-pointer ${
            !onlyFavorites &&
            !onlyPromos &&
            selectedCategory === 'Tous' &&
            selectedSubCategory === 'Tous'
              ? 'text-[#EA580C]'
              : 'text-stone-500'
          }`}
        >
          <Home className="w-4 h-4" aria-hidden="true" />
          <span>Accueil</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setOnlyFavorites(false);
            setOnlyPromos(false);
            document.getElementById('nos-categories')?.scrollIntoView({ behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center h-full gap-0.5 text-[10px] font-semibold cursor-pointer ${
            selectedCategory !== 'Tous' || selectedSubCategory !== 'Tous'
              ? 'text-[#EA580C]'
              : 'text-stone-500'
          }`}
        >
          <LayoutGrid className="w-4 h-4" aria-hidden="true" />
          <span>Catégories</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setOnlyFavorites((v) => !v);
            setOnlyPromos(false);
            document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
          }}
          className={`relative flex flex-col items-center justify-center h-full gap-0.5 text-[10px] font-semibold cursor-pointer ${
            onlyFavorites ? 'text-[#EA580C]' : 'text-stone-500'
          }`}
        >
          <Heart
            className={`w-4 h-4 ${onlyFavorites ? 'fill-[#EA580C]' : ''}`}
            aria-hidden="true"
          />
          <span>
            Favoris{favoriteIds.length > 0 ? ` (${favoriteIds.length})` : ''}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setOnlyPromos((v) => !v);
            setOnlyFavorites(false);
            document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center h-full gap-0.5 text-[10px] font-semibold cursor-pointer ${
            onlyPromos ? 'text-[#EA580C]' : 'text-stone-500'
          }`}
        >
          <Percent className="w-4 h-4" aria-hidden="true" />
          <span>Promotions</span>
        </button>

        <button
          type="button"
          onClick={onOpenSellerDashboard}
          className="flex flex-col items-center justify-center h-full gap-0.5 text-[10px] font-semibold text-stone-500 hover:text-[#EA580C] cursor-pointer"
        >
          <UserIcon className="w-4 h-4" aria-hidden="true" />
          <span>Profil</span>
        </button>
      </nav>

      {/* Product Detail Modal (PDP) */}
      {activeProduct && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setActiveProduct(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdp-title"
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-stone-200 shadow-2xl grid grid-cols-1 md:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[4/3] md:aspect-auto bg-[#F7F7F9] relative">
              <ProductVisual
                imageUrl={activeProduct.imageUrl}
                visualVariant={activeProduct.visualVariant}
                title={activeProduct.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={(e) => toggleFavorite(e, activeProduct.id)}
                aria-label="Ajouter aux favoris"
                className="absolute top-3 left-3 w-9 h-9 rounded-full bg-white/95 shadow-sm flex items-center justify-center cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 ${
                    favoriteIds.includes(activeProduct.id)
                      ? 'fill-[#F97316] text-[#F97316]'
                      : 'text-stone-600'
                  }`}
                />
              </button>
            </div>

            <div className="p-6 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-start justify-between gap-4 mb-2">
                  <p className="text-xs text-stone-500">
                    {activeProduct.category}
                    {activeProduct.subCategory ? ` · ${activeProduct.subCategory}` : ''} · Réf.{' '}
                    {activeProduct.sku}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveProduct(null)}
                    aria-label="Fermer la fiche produit"
                    className="p-1.5 text-stone-400 hover:text-[#111827] rounded-lg hover:bg-stone-100 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <h2
                  id="pdp-title"
                  className="font-display text-xl sm:text-2xl font-bold text-[#111827] mb-3"
                >
                  {activeProduct.title}
                </h2>

                <div className="flex items-baseline gap-3 mb-4">
                  <span className="font-mono text-2xl font-bold text-[#111827] tabular-nums">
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

                <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 mb-4 space-y-1 text-xs">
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
                    <span className="font-semibold text-[#111827] inline-flex items-center gap-1">
                      {storeMap.get(activeProduct.storeId)?.verificationStatus === 'verifie' && (
                        <BadgeCheck
                          className="w-3.5 h-3.5 text-emerald-600"
                          aria-hidden="true"
                        />
                      )}
                      {activeProduct.sellerName}
                    </span>
                  </div>
                  {activeProduct.sizes && (
                    <div className="flex items-center justify-between">
                      <span>Tailles / Pointures</span>
                      <span className="font-mono font-medium text-[#111827]">
                        {activeProduct.sizes}
                      </span>
                    </div>
                  )}
                  {activeProduct.brandOrOrigin && (
                    <div className="flex items-center justify-between">
                      <span>Marque / Origine</span>
                      <span className="font-medium text-[#111827]">
                        {activeProduct.brandOrOrigin}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-stone-400" aria-hidden="true" />
                      Expédition depuis
                    </span>
                    <span className="font-medium text-[#111827]">{activeProduct.city}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Disponibilité</span>
                    <span className="font-medium text-[#111827]">
                      {activeProduct.stock > 0
                        ? `${activeProduct.stock} unité(s) neuve(s)`
                        : 'En rupture de stock'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-stone-200 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                      aria-label="Diminuer la quantité"
                      className="p-2.5 text-stone-600 hover:text-[#111827] cursor-pointer"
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
                      className="p-2.5 text-stone-600 hover:text-[#111827] cursor-pointer"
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
                    className={`flex-1 py-2.5 px-4 text-sm font-semibold rounded-xl transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${btnAccentClass}`}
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
                    <div className="p-3 rounded-lg bg-orange-50/50 border border-orange-100 space-y-2.5">
                      <p className="text-xs text-stone-700">
                        Connectez-vous avec Google pour envoyer un signalement vérifié :
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void onSignIn()}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#F97316] hover:bg-[#EA580C] rounded-md cursor-pointer"
                        >
                          <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Continuer avec Google</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setReportOpen(false)}
                          className="px-3 py-1.5 text-xs font-medium text-stone-600 hover:text-[#111827] cursor-pointer"
                        >
                          Annuler
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleReportSubmit}
                      className="p-3 rounded-lg bg-orange-50/40 border border-orange-100 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#111827]">
                          Signalement Anti-Arnaque
                        </span>
                        <button
                          type="button"
                          onClick={() => setReportOpen(false)}
                          className="text-xs text-stone-500 hover:text-[#111827] cursor-pointer"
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
