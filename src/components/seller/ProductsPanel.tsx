import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { Product, ProductCategory, VisualVariant } from '../../types';
import { formatFcfa } from '../../utils/format';
import { ProductVisual } from '../ProductVisual';

interface ProductsPanelProps {
  products: Product[];
  defaultCity: string;
  onAddProduct: (
    input: Omit<
      Product,
      'id' | 'salesCount' | 'createdAt' | 'storeId' | 'ownerId' | 'sellerName'
    >
  ) => Promise<string | null | undefined> | void;
  onUpdateProduct: (id: string, patch: Partial<Product>) => Promise<void> | void;
  onDeleteProduct: (id: string) => Promise<void> | void;
}

const CATEGORIES: ProductCategory[] = [
  'Électronique',
  'Mode & Beauté',
  'Maison & Cuisine',
  'Accessoires',
];

const VISUAL_OPTIONS: {
  id: string;
  label: string;
  imageUrl?: string;
  visualVariant?: VisualVariant;
}[] = [
  {
    id: 'img-phone',
    label: 'Studio Smartphone',
    imageUrl: '/src/assets/images/product_smartphone_pro_1796930821898.jpg',
  },
  {
    id: 'img-mode',
    label: 'Studio Mode',
    imageUrl: '/src/assets/images/product_boubou_brode_1796930822068.jpg',
  },
  {
    id: 'img-karite',
    label: 'Studio Beauté',
    imageUrl: '/src/assets/images/product_karite_coffret_1796930822546.jpg',
  },
  {
    id: 'img-audio',
    label: 'Studio Casque',
    imageUrl: '/src/assets/images/product_ecouteurs_anc_1796930822484.jpg',
  },
  {
    id: 'img-maison',
    label: 'Studio Maison',
    imageUrl: '/src/assets/images/product_cafetiere_design_1796930822499.jpg',
  },
  { id: 'svg-bag', label: 'Icône Maroquinerie', visualVariant: 'bag' },
  { id: 'svg-watch', label: 'Icône Horlogerie', visualVariant: 'watch' },
  { id: 'svg-speaker', label: 'Icône Enceinte', visualVariant: 'speaker' },
];

export const ProductsPanel: React.FC<ProductsPanelProps> = ({
  products,
  defaultCity,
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
  const [category, setCategory] = useState<ProductCategory>('Électronique');
  const [priceFcfa, setPriceFcfa] = useState('25000');
  const [compareAtFcfa, setCompareAtFcfa] = useState('');
  const [stock, setStock] = useState('10');
  const [city, setCity] = useState(defaultCity);
  const [description, setDescription] = useState('');
  const [visualKey, setVisualKey] = useState('img-phone');
  const [customImageData, setCustomImageData] = useState<string | undefined>(undefined);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== 'Tous' && p.category !== catFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q)
      );
    });
  }, [products, search, catFilter]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setTitle('');
    setSku(`SM-${Math.floor(100 + Math.random() * 899)}`);
    setCategory('Électronique');
    setPriceFcfa('25000');
    setCompareAtFcfa('');
    setStock('12');
    setCity(defaultCity);
    setDescription('');
    setVisualKey('img-phone');
    setCustomImageData(undefined);
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setTitle(product.title);
    setSku(product.sku);
    setCategory(product.category);
    setPriceFcfa(String(product.priceFcfa));
    setCompareAtFcfa(product.compareAtFcfa ? String(product.compareAtFcfa) : '');
    setStock(String(product.stock));
    setCity(product.city);
    setDescription(product.description);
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

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Math.max(100, parseInt(priceFcfa, 10) || 0);
    const numericCompare = compareAtFcfa ? parseInt(compareAtFcfa, 10) : undefined;
    const numericStock = Math.max(0, parseInt(stock, 10) || 0);

    const preset = VISUAL_OPTIONS.find((v) => v.id === visualKey);
    const imageUrl =
      visualKey === 'custom' && customImageData ? customImageData : preset?.imageUrl;
    const visualVariant = visualKey === 'custom' ? undefined : preset?.visualVariant;

    if (editingProduct) {
      onUpdateProduct(editingProduct.id, {
        title: title.trim(),
        sku: sku.trim(),
        category,
        priceFcfa: numericPrice,
        compareAtFcfa:
          numericCompare && numericCompare > numericPrice ? numericCompare : undefined,
        stock: numericStock,
        city: city.trim(),
        description: description.trim(),
        imageUrl,
        visualVariant,
      });
    } else {
      onAddProduct({
        title: title.trim(),
        sku: sku.trim() || `SM-${Math.floor(100 + Math.random() * 899)}`,
        category,
        priceFcfa: numericPrice,
        compareAtFcfa:
          numericCompare && numericCompare > numericPrice ? numericCompare : undefined,
        stock: numericStock,
        city: city.trim() || defaultCity,
        description:
          description.trim() ||
          'Produit disponible en livraison rapide partout au Sénégal.',
        imageUrl,
        visualVariant,
        active: true,
      });
    }

    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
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
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
            />
          </div>

          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value as ProductCategory | 'Tous')}
            aria-label="Filtrer par catégorie"
            className="px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg text-stone-700 focus:outline-none focus:ring-2 focus:ring-orange-600"
          >
            <option value="Tous">Toutes les catégories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Ajouter un produit</span>
        </button>
      </div>

      {/* Product Table */}
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-xs font-semibold text-stone-600">
                <th className="py-3 px-4">Article</th>
                <th className="py-3 px-4">Catégorie</th>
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
                  <td colSpan={7} className="py-12 text-center text-stone-500">
                    Aucun article ne correspond à votre recherche.
                  </td>
                </tr>
              ) : (
                filtered.map((product) => (
                  <tr
                    key={product.id}
                    className="hover:bg-stone-50/70 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3 min-w-[220px]">
                        <div className="w-12 h-10 rounded-md overflow-hidden bg-stone-100 shrink-0">
                          <ProductVisual
                            imageUrl={product.imageUrl}
                            visualVariant={product.visualVariant}
                            title={product.title}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-stone-900 truncate max-w-[260px]">
                            {product.title}
                          </p>
                          <p className="font-mono text-xs text-stone-500">
                            {product.sku} · {product.city}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-stone-600 whitespace-nowrap">
                      {product.category}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-stone-900 tabular-nums whitespace-nowrap">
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
                        onClick={() =>
                          onUpdateProduct(product.id, { active: !product.active })
                        }
                        className={`text-xs font-semibold cursor-pointer ${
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
                          onClick={() => openEditModal(product)}
                          aria-label={`Modifier ${product.title}`}
                          className="p-1.5 text-stone-500 hover:text-stone-900 rounded-md hover:bg-stone-100 cursor-pointer"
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
              <h3
                id="product-modal-title"
                className="font-display text-lg font-bold text-stone-900"
              >
                {editingProduct ? 'Modifier le produit' : 'Publier un nouveau produit'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Fermer"
                className="p-1.5 text-stone-400 hover:text-stone-900 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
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
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex. Ventilateur Solaire Rechargeable 16 pouces"
                  className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="prod-cat"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Catégorie
                  </label>
                  <select
                    id="prod-cat"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ProductCategory)}
                    className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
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
                    className="w-full px-3 py-2 text-sm font-mono border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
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
                    required
                    value={priceFcfa}
                    onChange={(e) => setPriceFcfa(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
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
                    className="w-full px-3 py-2 text-sm font-mono border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-stock"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Stock
                  </label>
                  <input
                    id="prod-stock"
                    type="number"
                    min={0}
                    required
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                  />
                </div>
              </div>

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
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>

              <div>
                <label
                  htmlFor="prod-desc"
                  className="block text-xs font-semibold text-stone-700 mb-1"
                >
                  Description
                </label>
                <textarea
                  id="prod-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Caractéristiques, garantie, contenu du colis..."
                  className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="prod-visual"
                    className="block text-xs font-semibold text-stone-700"
                  >
                    Visuel produit
                  </label>
                  <label className="text-xs font-semibold text-orange-600 hover:text-orange-700 cursor-pointer">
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
                  className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                >
                  {VISUAL_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                  {customImageData && <option value="custom">Photo importée</option>}
                </select>
              </div>

              <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg cursor-pointer"
                >
                  {editingProduct ? 'Enregistrer' : 'Mettre en vente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
