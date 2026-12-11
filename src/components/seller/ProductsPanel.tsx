import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  SELLER_CATEGORIES,
  SUBCATEGORIES_BY_CATEGORY,
} from '../../data/catalog';
import {
  Product,
  ProductCategory,
  StoreVerificationStatus,
  TargetAudience,
  VisualVariant,
} from '../../types';
import { formatFcfa } from '../../utils/format';
import { ProductVisual } from '../ProductVisual';

interface ProductsPanelProps {
  products: Product[];
  defaultCity: string;
  verificationStatus: StoreVerificationStatus;
  onAddProduct: (
    input: Omit<
      Product,
      'id' | 'salesCount' | 'createdAt' | 'storeId' | 'ownerId' | 'sellerName'
    >
  ) => Promise<string | null | undefined> | void;
  onUpdateProduct: (id: string, patch: Partial<Product>) => Promise<void> | void;
  onDeleteProduct: (id: string) => Promise<void> | void;
}

const VISUAL_OPTIONS: {
  id: string;
  label: string;
  imageUrl?: string;
  visualVariant?: VisualVariant;
}[] = [
  { id: 'img-vet-homme', label: 'Vêtements Homme', imageUrl: '/assets/catalog/vetements-homme.jpg' },
  { id: 'img-vet-femme', label: 'Vêtements Femme', imageUrl: '/assets/catalog/vetements-femme.jpg' },
  { id: 'img-voilee', label: 'Femme Voilée / Abaya', imageUrl: '/assets/catalog/femme-voilee.jpg' },
  { id: 'img-enfants', label: 'Vêtements Enfants', imageUrl: '/assets/catalog/vetements-enfants.jpg' },
  { id: 'img-jogging', label: 'Jogging', imageUrl: '/assets/catalog/jogging.jpg' },
  { id: 'img-pantalon', label: 'Pantalons', imageUrl: '/assets/catalog/pantalons.jpg' },
  { id: 'img-tshirt', label: 'T-Shirts', imageUrl: '/assets/catalog/tshirts.jpg' },
  { id: 'img-chemise', label: 'Chemises', imageUrl: '/assets/catalog/chemises.jpg' },
  { id: 'img-robes', label: 'Robes', imageUrl: '/assets/catalog/robes.jpg' },
  { id: 'img-jupes', label: 'Jupes', imageUrl: '/assets/catalog/jupes.jpg' },
  { id: 'img-shorts', label: 'Shorts', imageUrl: '/assets/catalog/shorts.jpg' },
  { id: 'img-vestes', label: 'Vestes & Manteaux', imageUrl: '/assets/catalog/vestes-manteaux.jpg' },
  { id: 'img-ensembles', label: 'Ensembles', imageUrl: '/assets/catalog/ensembles.jpg' },
  { id: 'img-chaussures-f', label: 'Chaussures Femme', imageUrl: '/assets/catalog/chaussures-femme.jpg' },
  { id: 'img-chaussures-h', label: 'Chaussures Homme', imageUrl: '/assets/catalog/chaussures-homme.jpg' },
  { id: 'img-sacs-main', label: 'Sacs à main', imageUrl: '/assets/catalog/sacs-a-main.jpg' },
  { id: 'img-sacs-dos', label: 'Sacs à dos', imageUrl: '/assets/catalog/sacs-a-dos.jpg' },
  { id: 'img-valises', label: 'Valises', imageUrl: '/assets/catalog/valises.jpg' },
  { id: 'img-accessoires', label: 'Accessoires', imageUrl: '/assets/catalog/accessoires.jpg' },
  { id: 'img-montres', label: 'Montres', imageUrl: '/assets/catalog/montres.jpg' },
  { id: 'img-bijoux', label: 'Bijoux', imageUrl: '/assets/catalog/bijoux.jpg' },
  { id: 'img-ceintures', label: 'Ceintures', imageUrl: '/assets/catalog/ceintures.jpg' },
  { id: 'img-chapeaux', label: 'Chapeaux', imageUrl: '/assets/catalog/chapeaux.jpg' },
  { id: 'img-echarpes', label: 'Écharpes', imageUrl: '/assets/catalog/echarpes.jpg' },
  { id: 'img-skincare', label: 'Skincare', imageUrl: '/assets/catalog/skincare.jpg' },
  { id: 'img-capillaires', label: 'Produits Capillaires', imageUrl: '/assets/catalog/produits-capillaires.jpg' },
  { id: 'img-karite', label: 'Beurres de Karité', imageUrl: '/assets/catalog/beurres-karite.jpg' },
  { id: 'img-maquillage', label: 'Beauté & Maquillage', imageUrl: '/assets/catalog/beaute-maquillage.jpg' },
  { id: 'img-hygiene', label: 'Hygiène & Soins', imageUrl: '/assets/catalog/hygiene-soins.jpg' },
  { id: 'img-parfums', label: 'Parfums', imageUrl: '/assets/catalog/parfums.jpg' },
  { id: 'svg-bag', label: 'Icône Maroquinerie', visualVariant: 'bag' },
  { id: 'svg-watch', label: 'Icône Horlogerie', visualVariant: 'watch' },
  { id: 'svg-speaker', label: 'Icône Enceinte', visualVariant: 'speaker' },
];

export const ProductsPanel: React.FC<ProductsPanelProps> = ({
  products,
  defaultCity,
  verificationStatus,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
}) => {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<ProductCategory | 'Tous'>('Tous');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Vêtements');
  const [subCategory, setSubCategory] = useState<string>('Chemises');
  const [targetAudience, setTargetAudience] = useState<TargetAudience>('Femme');
  const [sizes, setSizes] = useState('');
  const [priceFcfa, setPriceFcfa] = useState('15000');
  const [compareAtFcfa, setCompareAtFcfa] = useState('');
  const [stock, setStock] = useState('10');
  const [city, setCity] = useState(defaultCity);
  const [brandOrOrigin, setBrandOrOrigin] = useState('');
  const [description, setDescription] = useState('');
  const [visualKey, setVisualKey] = useState('img-chemise');
  const [customImageData, setCustomImageData] = useState<string | undefined>(undefined);
  const [confirmOwnProduct, setConfirmOwnProduct] = useState(false);
  const [confirmNewUnused, setConfirmNewUnused] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const isSuspended = verificationStatus === 'suspendu';

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== 'Tous' && p.category !== catFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.subCategory && p.subCategory.toLowerCase().includes(q)) ||
        p.city.toLowerCase().includes(q)
      );
    });
  }, [products, search, catFilter]);

  const handleCategoryChange = (nextCat: ProductCategory) => {
    setCategory(nextCat);
    const list = SUBCATEGORIES_BY_CATEGORY[nextCat] || [];
    if (list.length > 0) {
      setSubCategory(list[0]);
    }
  };

  const openCreateModal = () => {
    if (isSuspended) return;
    setEditingProduct(null);
    setTitle('');
    setSku(`HL-${Math.floor(100 + Math.random() * 899)}`);
    setCategory('Vêtements');
    setSubCategory('Chemises');
    setTargetAudience('Femme');
    setSizes('S, M, L, XL');
    setPriceFcfa('15000');
    setCompareAtFcfa('');
    setStock('12');
    setCity(defaultCity);
    setBrandOrOrigin('');
    setDescription('');
    setVisualKey('img-chemise');
    setCustomImageData(undefined);
    setConfirmOwnProduct(false);
    setConfirmNewUnused(false);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    if (isSuspended) return;
    setEditingProduct(product);
    setTitle(product.title);
    setSku(product.sku);
    const cat = product.category;
    setCategory(cat);
    const validSubs = SUBCATEGORIES_BY_CATEGORY[cat] || [];
    setSubCategory(product.subCategory || validSubs[0] || 'Chemises');
    setTargetAudience(product.targetAudience || 'Unisexe');
    setSizes(product.sizes || '');
    setPriceFcfa(String(product.priceFcfa));
    setCompareAtFcfa(product.compareAtFcfa ? String(product.compareAtFcfa) : '');
    setStock(String(product.stock));
    setCity(product.city);
    setBrandOrOrigin(product.brandOrOrigin || '');
    setDescription(product.description);
    setConfirmOwnProduct(Boolean(product.isOwnProduct));
    setConfirmNewUnused(Boolean(product.isNewUnused));
    setFormError(null);
    const matchPreset = VISUAL_OPTIONS.find(
      (opt) =>
        (product.imageUrl && opt.imageUrl === product.imageUrl) ||
        (product.visualVariant && opt.visualVariant === product.visualVariant)
    );
    if (matchPreset) {
      setVisualKey(matchPreset.id);
      setCustomImageData(undefined);
    } else if (product.imageUrl) {
      setVisualKey('custom');
      setCustomImageData(product.imageUrl);
    } else {
      setVisualKey('svg-bag');
      setCustomImageData(undefined);
    }
    setModalOpen(true);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxWidth = 480;
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setCustomImageData(canvas.toDataURL('image/jpeg', 0.65));
          setVisualKey('custom');
        }
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!title.trim()) {
      setFormError('Saisissez le nom exact de votre article.');
      return;
    }
    if (!confirmOwnProduct || !confirmNewUnused) {
      setFormError(
        'Obligatoire : cochez les 2 attestations confirmant que cet article vous appartient et qu’il est 100% neuf, jamais utilisé.'
      );
      return;
    }

    const numericPrice = Math.max(100, parseInt(priceFcfa, 10) || 0);
    const numericCompare = compareAtFcfa ? parseInt(compareAtFcfa, 10) : undefined;
    const numericStock = Math.max(0, parseInt(stock, 10) || 0);

    const preset = VISUAL_OPTIONS.find((v) => v.id === visualKey);
    const imageUrl =
      visualKey === 'custom' && customImageData ? customImageData : preset?.imageUrl;
    const visualVariant = visualKey === 'custom' ? undefined : preset?.visualVariant;

    try {
      if (editingProduct) {
        await onUpdateProduct(editingProduct.id, {
          title: title.trim(),
          sku: sku.trim(),
          category,
          subCategory: subCategory.trim() || undefined,
          targetAudience,
          sizes: sizes.trim() || undefined,
          priceFcfa: numericPrice,
          compareAtFcfa:
            numericCompare && numericCompare > numericPrice ? numericCompare : undefined,
          stock: numericStock,
          city: city.trim(),
          brandOrOrigin: brandOrOrigin.trim() || undefined,
          description: description.trim(),
          imageUrl,
          visualVariant,
          condition: 'neuf',
          isNewUnused: true,
          isOwnProduct: true,
        });
      } else {
        await onAddProduct({
          title: title.trim(),
          sku: sku.trim() || `HL-${Math.floor(100 + Math.random() * 899)}`,
          category,
          subCategory: subCategory.trim() || undefined,
          targetAudience,
          sizes: sizes.trim() || undefined,
          priceFcfa: numericPrice,
          compareAtFcfa:
            numericCompare && numericCompare > numericPrice ? numericCompare : undefined,
          stock: numericStock,
          city: city.trim() || defaultCity,
          brandOrOrigin: brandOrOrigin.trim() || undefined,
          description:
            description.trim() ||
            'Article 100% neuf jamais utilisé, disponible en livraison rapide.',
          imageUrl,
          visualVariant,
          condition: 'neuf',
          isNewUnused: true,
          isOwnProduct: true,
          active: true,
        });
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Impossible d'enregistrer le produit. Vérifiez vos permissions."
      );
    }
  };

  const availableSubCategories = SUBCATEGORIES_BY_CATEGORY[category] || [];

  return (
    <div className="space-y-6">
      {/* Store Verification & Anti-Scam Status Banner */}
      {isSuspended ? (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs sm:text-sm text-red-900">
            <p className="font-bold">Boutique suspendue pour contrôle anti-arnaque</p>
            <p className="mt-0.5 text-red-700">
              Vos produits sont masqués de la vitrine et la publication de nouveaux articles
              est bloquée pendant la vérification de conformité.
            </p>
          </div>
        </div>
      ) : verificationStatus === 'verifie' ? (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-xs text-emerald-900">
          <BadgeCheck className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
          <span>
            <strong>Boutique vérifiée</strong> · Classez vos produits neufs dans nos 30
            catégories (Vêtements Homme/Femme/Voilée/Enfants, Chaussures, Beauté, Parfums...).
          </span>
        </div>
      ) : (
        <div className="p-3.5 rounded-xl bg-white border border-stone-200 flex items-center gap-3 text-xs text-stone-700">
          <ShieldCheck className="w-5 h-5 text-orange-600 shrink-0" aria-hidden="true" />
          <span>
            <strong>Boutique sous contrôle sécurité</strong> · Publiez exclusivement vos
            propres articles neufs (occasion strictement interdite).
          </span>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[230px]">
            <Search
              className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher SKU ou article..."
              aria-label="Rechercher un produit du catalogue vendeur"
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316]"
            />
          </div>

          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value as ProductCategory | 'Tous')}
            aria-label="Filtrer par catégorie"
            className="px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg text-stone-700 focus:outline-none focus:ring-2 focus:ring-[#F97316]"
          >
            <option value="Tous">Tous les rayons</option>
            {SELLER_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          disabled={isSuspended}
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#F97316] hover:bg-[#EA580C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Ajouter un produit neuf</span>
        </button>
      </div>

      {/* Product Table */}
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 bg-orange-50/40 text-xs font-semibold text-stone-600">
                <th className="py-3 px-4">Article</th>
                <th className="py-3 px-4">Rayon / Catégorie</th>
                <th className="py-3 px-4">État certifié</th>
                <th className="py-3 px-4 text-right">Prix</th>
                <th className="py-3 px-4 text-right">Stock</th>
                <th className="py-3 px-4 text-right">Ventes</th>
                <th className="py-3 px-4">Visibilité</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-stone-500">
                    Aucun article ne correspond à votre recherche.
                  </td>
                </tr>
              ) : (
                filtered.map((product) => (
                  <tr
                    key={product.id}
                    className="hover:bg-orange-50/30 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3 min-w-[210px]">
                        <div className="w-12 h-12 rounded-md overflow-hidden bg-stone-100 shrink-0">
                          <ProductVisual
                            imageUrl={product.imageUrl}
                            visualVariant={product.visualVariant}
                            title={product.title}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-[#111827] truncate max-w-[240px]">
                            {product.title}
                          </p>
                          <p className="font-mono text-xs text-stone-500">
                            {product.sku} · {product.city}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-stone-700 whitespace-nowrap text-xs">
                      <span className="font-semibold">{product.category}</span>
                      {product.subCategory && (
                        <span className="text-stone-500"> · {product.subCategory}</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold text-emerald-700 whitespace-nowrap">
                      Neuf · Stock propre
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-[#111827] tabular-nums whitespace-nowrap">
                      {formatFcfa(product.priceFcfa)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                      <span
                        className={
                          product.stock <= 5
                            ? 'text-amber-700 font-semibold'
                            : 'text-stone-700'
                        }
                      >
                        {product.stock}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-stone-600 tabular-nums">
                      {product.salesCount}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        disabled={isSuspended}
                        onClick={() =>
                          onUpdateProduct(product.id, { active: !product.active })
                        }
                        className={`text-xs font-semibold cursor-pointer disabled:opacity-40 ${
                          product.active
                            ? 'text-emerald-700 hover:text-emerald-800'
                            : 'text-stone-400 hover:text-stone-600'
                        }`}
                      >
                        {product.active ? 'En ligne' : 'En pause'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          disabled={isSuspended}
                          onClick={() => openEditModal(product)}
                          aria-label={`Modifier ${product.title}`}
                          className="p-1.5 text-stone-500 hover:text-[#111827] rounded-md hover:bg-stone-100 cursor-pointer disabled:opacity-40"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteProduct(product.id)}
                          aria-label={`Supprimer ${product.title}`}
                          className="p-1.5 text-stone-400 hover:text-red-600 rounded-md hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
        >
          <div
            className="bg-white rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto border border-stone-200 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
              <div>
                <h3
                  id="product-modal-title"
                  className="font-display text-lg font-bold text-[#111827]"
                >
                  {editingProduct
                    ? 'Modifier le produit neuf'
                    : 'Publier un produit neuf'}
                </h3>
                <p className="text-xs text-emerald-700 font-medium">
                  État imposé : 100% Neuf, jamais utilisé · Stock propre uniquement
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Fermer"
                className="p-1.5 text-stone-400 hover:text-[#111827] rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} noValidate className="p-6 space-y-4">
              {formError && (
                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {formError}
                </p>
              )}

              <div>
                <label
                  htmlFor="prod-title"
                  className="block text-xs font-semibold text-stone-700 mb-1"
                >
                  Nom du produit
                </label>
                <input
                  id="prod-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex. Abaya brodée ou Chemise coupe droite (Neuve)"
                  className="w-full px-3 py-2 text-base sm:text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="prod-cat"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Rayon principal
                  </label>
                  <select
                    id="prod-cat"
                    value={category}
                    onChange={(e) => handleCategoryChange(e.target.value as ProductCategory)}
                    className="w-full px-3 py-2 text-base sm:text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316]"
                  >
                    {SELLER_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="prod-subcat"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Catégorie exacte (Nos catégories)
                  </label>
                  <select
                    id="prod-subcat"
                    value={subCategory}
                    onChange={(e) => setSubCategory(e.target.value)}
                    className="w-full px-3 py-2 text-base sm:text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316]"
                  >
                    {availableSubCategories.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="prod-audience"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Pour qui ?
                  </label>
                  <select
                    id="prod-audience"
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value as TargetAudience)}
                    className="w-full px-3 py-2 text-base sm:text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316]"
                  >
                    <option value="Femme">Femme</option>
                    <option value="Homme">Homme</option>
                    <option value="Enfant">Enfant</option>
                    <option value="Unisexe">Unisexe / Tous</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="prod-sizes"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Tailles / Pointures
                  </label>
                  <input
                    id="prod-sizes"
                    type="text"
                    value={sizes}
                    onChange={(e) => setSizes(e.target.value)}
                    placeholder="S, M, L ou 39-43"
                    className="w-full px-3 py-2 text-base sm:text-sm font-mono border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-sku"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Référence SKU
                  </label>
                  <input
                    id="prod-sku"
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full px-3 py-2 text-base sm:text-sm font-mono border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="prod-price"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Prix (FCFA)
                  </label>
                  <input
                    id="prod-price"
                    type="number"
                    min={100}
                    value={priceFcfa}
                    onChange={(e) => setPriceFcfa(e.target.value)}
                    className="w-full px-3 py-2 text-base sm:text-sm font-mono border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-compare"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Prix barré (opt.)
                  </label>
                  <input
                    id="prod-compare"
                    type="number"
                    min={0}
                    value={compareAtFcfa}
                    onChange={(e) => setCompareAtFcfa(e.target.value)}
                    placeholder="—"
                    className="w-full px-3 py-2 text-base sm:text-sm font-mono border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-stock"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Stock neuf
                  </label>
                  <input
                    id="prod-stock"
                    type="number"
                    min={0}
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full px-3 py-2 text-base sm:text-sm font-mono border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="prod-city"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Ville d&apos;expédition
                  </label>
                  <input
                    id="prod-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 text-base sm:text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-origin"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Marque ou provenance (opt.)
                  </label>
                  <input
                    id="prod-origin"
                    type="text"
                    value={brandOrOrigin}
                    onChange={(e) => setBrandOrOrigin(e.target.value)}
                    placeholder="Ex. Atelier Dakar / Neuf étiqueté"
                    className="w-full px-3 py-2 text-base sm:text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="prod-desc"
                  className="block text-xs font-semibold text-stone-700 mb-1"
                >
                  Description précise de l&apos;article neuf
                </label>
                <textarea
                  id="prod-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Matière, coupe, pointure, étiquette neuve..."
                  className="w-full px-3 py-2 text-base sm:text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="prod-visual"
                    className="block text-xs font-semibold text-stone-700"
                  >
                    Photo réelle de votre produit
                  </label>
                  <label className="text-xs font-semibold text-[#EA580C] hover:underline cursor-pointer">
                    Importer une photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="sr-only"
                    />
                  </label>
                </div>
                <select
                  id="prod-visual"
                  value={visualKey}
                  onChange={(e) => setVisualKey(e.target.value)}
                  className="w-full px-3 py-2 text-base sm:text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316]"
                >
                  {VISUAL_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                  {customImageData && <option value="custom">Photo importée</option>}
                </select>
              </div>

              {/* Mandatory Anti-Scam & Brand-New Product Attestations */}
              <div className="p-3.5 rounded-lg bg-emerald-50/70 border border-emerald-200 space-y-2.5">
                <p className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                  Attestations obligatoires (Anti-Arnaque)
                </p>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmOwnProduct}
                    onChange={(e) => setConfirmOwnProduct(e.target.checked)}
                    className="mt-0.5 rounded border-emerald-400 text-emerald-700 focus:ring-emerald-600"
                  />
                  <span className="text-xs text-emerald-950 leading-snug">
                    Je certifie que cet article <strong>m&apos;appartient directement</strong>{' '}
                    et se trouve dans mon stock réel.
                  </span>
                </label>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmNewUnused}
                    onChange={(e) => setConfirmNewUnused(e.target.checked)}
                    className="mt-0.5 rounded border-emerald-400 text-emerald-700 focus:ring-emerald-600"
                  />
                  <span className="text-xs text-emerald-950 leading-snug">
                    Je certifie qu&apos;il est{' '}
                    <strong>100% neuf et jamais utilisé</strong> (aucun article
                    d&apos;occasion ou reconditionné toléré).
                  </span>
                </label>
              </div>

              <div className="pt-3 border-t border-stone-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#F97316] hover:bg-[#EA580C] rounded-lg cursor-pointer"
                >
                  {editingProduct ? 'Enregistrer' : 'Publier le produit neuf'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
