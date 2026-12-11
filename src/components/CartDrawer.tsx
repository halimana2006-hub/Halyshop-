import React, { useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import { CheckCircle2, LogIn, Minus, Plus, Trash2, X } from 'lucide-react';
import { CheckoutPayload } from '../hooks/useMarketplaceStore';
import { CartItem, Order, PaymentMethod, Product } from '../types';
import { formatFcfa, getDeliveryFeeFcfa, SENEGAL_CITIES } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  open: boolean;
  user: User | null;
  authError: string | null;
  cart: CartItem[];
  products: Product[];
  onClose: () => void;
  onSignIn: () => Promise<boolean>;
  onUpdateQty: (productId: string, qty: number) => void;
  onRemoveItem: (productId: string) => void;
  onPlaceOrder: (payload: CheckoutPayload) => Promise<Order[]>;
  onViewSellerOrders: (storeId?: string) => void;
}

const PAYMENT_METHODS: { value: PaymentMethod; hint: string }[] = [
  { value: 'Wave', hint: 'Validation instantanée sans frais' },
  { value: 'Orange Money', hint: 'Paiement mobile #144#' },
  { value: 'Free Money', hint: 'Compte Free Money Sénégal' },
  { value: 'Paiement à la livraison', hint: 'Espèces à la réception du colis' },
];

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  user,
  authError,
  cart,
  products,
  onClose,
  onSignIn,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onViewSellerOrders,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [confirmedOrders, setConfirmedOrders] = useState<Order[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('+221 77 ');
  const [city, setCity] = useState<string>('Dakar');
  const [district, setDistrict] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Wave');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const detailedItems = useMemo(() => {
    return cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return { ...item, product };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [cart, products]);

  const subtotalFcfa = useMemo(
    () =>
      detailedItems.reduce(
        (sum, item) => sum + item.product.priceFcfa * item.quantity,
        0
      ),
    [detailedItems]
  );

  const deliveryFeeFcfa = useMemo(
    () => (subtotalFcfa > 0 ? getDeliveryFeeFcfa(city, subtotalFcfa) : 0),
    [city, subtotalFcfa]
  );

  const totalFcfa = subtotalFcfa + deliveryFeeFcfa;

  if (!open) return null;

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!user) {
      setErrorMsg('Veuillez vous connecter avec Google avant de confirmer.');
      return;
    }
    if (!customerName.trim() || customerPhone.trim().length < 9 || !district.trim()) {
      setErrorMsg('Veuillez renseigner votre nom, numéro sénégalais et quartier.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await onPlaceOrder({
        customerName,
        customerPhone,
        city,
        district,
        paymentMethod,
      });

      if (created.length > 0) {
        setConfirmedOrders(created);
        setStep('confirmed');
        setCustomerName('');
        setDistrict('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (step === 'confirmed') {
      setStep('cart');
      setConfirmedOrders([]);
    }
    onClose();
  };

  const grandTotalConfirmed = confirmedOrders.reduce((s, o) => s + o.totalFcfa, 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-[2px] flex justify-end"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Panier et commande"
    >
      <div
        className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-stone-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-stone-900">
              {step === 'cart' && 'Votre panier'}
              {step === 'checkout' && 'Finaliser la commande'}
              {step === 'confirmed' && 'Commande enregistrée'}
            </h2>
            <p className="text-xs text-stone-500">
              {step === 'cart' && `${detailedItems.length} référence(s)`}
              {step === 'checkout' && 'Livraison express partout au Sénégal'}
              {step === 'confirmed' &&
                confirmedOrders.map((o) => o.reference).join(' · ')}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Fermer le panier"
            className="p-2 text-stone-400 hover:text-stone-900 rounded-lg hover:bg-stone-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 'confirmed' && confirmedOrders.length > 0 && (
            <div className="py-4 space-y-6">
              <div className="flex items-start gap-3 pb-5 border-b border-stone-200">
                <CheckCircle2
                  className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-display text-base font-bold text-stone-900">
                    {confirmedOrders.length > 1
                      ? `${confirmedOrders.length} commandes transmises aux vendeurs`
                      : `Commande ${confirmedOrders[0].reference} confirmée`}
                  </p>
                  <p className="text-sm text-stone-600 mt-1">
                    Préparation en cours pour livraison à {confirmedOrders[0].district},{' '}
                    {confirmedOrders[0].city}.
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                {confirmedOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="flex items-center justify-between py-2 border-b border-stone-100"
                  >
                    <div>
                      <p className="font-mono font-semibold text-stone-900">
                        {ord.reference}
                      </p>
                      <p className="text-xs text-stone-500">{ord.sellerName}</p>
                    </div>
                    <span className="font-mono font-semibold text-stone-900 tabular-nums">
                      {formatFcfa(ord.totalFcfa)}
                    </span>
                  </div>
                ))}

                <div className="flex justify-between text-stone-600 pt-1">
                  <span>Mode de paiement</span>
                  <span className="font-medium text-stone-900">
                    {confirmedOrders[0].paymentMethod}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-stone-200 font-semibold text-stone-900">
                  <span>Total réglé / à payer</span>
                  <span className="font-mono tabular-nums">
                    {formatFcfa(grandTotalConfirmed)}
                  </span>
                </div>
              </div>

              <div className="pt-4 space-y-3">
                {user && confirmedOrders[0]?.sellerOwnerId === user.uid && (
                  <button
                    type="button"
                    onClick={() => {
                      const targetStoreId = confirmedOrders[0]?.storeId;
                      handleClose();
                      onViewSellerOrders(targetStoreId);
                    }}
                    className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-stone-900 hover:bg-stone-800 rounded-lg transition-colors cursor-pointer"
                  >
                    Voir dans mon espace vendeur
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full py-2.5 px-4 text-sm font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors cursor-pointer"
                >
                  Continuer mes achats
                </button>
              </div>
            </div>
          )}

          {step === 'cart' && detailedItems.length === 0 && (
            <div className="py-16 text-center">
              <p className="font-display text-base font-semibold text-stone-900 mb-1">
                Votre panier est vide
              </p>
              <p className="text-sm text-stone-500">
                Ajoutez des articles du catalogue pour passer commande.
              </p>
            </div>
          )}

          {step === 'cart' && detailedItems.length > 0 && (
            <div className="space-y-4">
              {detailedItems.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex gap-4 pb-4 border-b border-stone-100 last:border-b-0"
                >
                  <div className="w-20 h-16 rounded-lg overflow-hidden bg-stone-100 shrink-0">
                    <ProductVisual
                      imageUrl={product.imageUrl}
                      visualVariant={product.visualVariant}
                      title={product.title}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-stone-900 line-clamp-2">
                          {product.title}
                        </p>
                        <p className="text-xs text-stone-500">{product.sellerName}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`Retirer ${product.title}`}
                        className="text-stone-400 hover:text-red-600 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="font-mono text-xs text-stone-500 mt-0.5 tabular-nums">
                      {formatFcfa(product.priceFcfa)}
                    </p>
                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center border border-stone-200 rounded-md">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, quantity - 1)}
                          aria-label="Diminuer la quantité"
                          className="p-1.5 text-stone-600 hover:text-stone-900 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 font-mono text-xs font-medium tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQty(
                              product.id,
                              Math.min(Math.max(1, product.stock), quantity + 1)
                            )
                          }
                          aria-label="Augmenter la quantité"
                          className="p-1.5 text-stone-600 hover:text-stone-900 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="font-mono text-sm font-semibold text-stone-900 tabular-nums">
                        {formatFcfa(product.priceFcfa * quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {step === 'checkout' && !user && (
            <div className="py-10 text-center space-y-4">
              <p className="font-display text-base font-bold text-stone-900">
                Connexion requise pour commander
              </p>
              <p className="text-sm text-stone-600">
                Connectez-vous avec votre compte Google pour enregistrer votre commande
                en toute sécurité auprès du vendeur.
              </p>
              {authError && (
                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-left">
                  {authError}
                </p>
              )}
              <button
                type="button"
                onClick={() => void onSignIn()}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-stone-900 hover:bg-stone-800 rounded-lg cursor-pointer"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>Continuer avec Google</span>
              </button>
            </div>
          )}

          {step === 'checkout' && user && (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              {errorMsg && (
                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {errorMsg}
                </p>
              )}

              <div>
                <label
                  htmlFor="co-name"
                  className="block text-xs font-semibold text-stone-700 mb-1"
                >
                  Nom complet
                </label>
                <input
                  id="co-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ex. Ousmane Diop"
                  className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>

              <div>
                <label
                  htmlFor="co-phone"
                  className="block text-xs font-semibold text-stone-700 mb-1"
                >
                  Téléphone (Wave / Orange Money / Appel)
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+221 77 123 45 67"
                  className="w-full px-3 py-2 text-sm font-mono border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="co-city"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Ville
                  </label>
                  <select
                    id="co-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                  >
                    {SENEGAL_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="co-district"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Quartier / Repère
                  </label>
                  <input
                    id="co-district"
                    type="text"
                    required
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="Plateau, Parcelles..."
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-stone-700 mb-2">
                  Mode de paiement
                </span>
                <div className="space-y-2">
                  {PAYMENT_METHODS.map((pm) => {
                    const active = paymentMethod === pm.value;
                    return (
                      <button
                        key={pm.value}
                        type="button"
                        onClick={() => setPaymentMethod(pm.value)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                          active
                            ? 'border-orange-600 bg-orange-50/50'
                            : 'border-stone-200 hover:border-stone-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-stone-900">
                            {pm.value}
                          </span>
                          <span className="text-xs text-stone-500">{pm.hint}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer Totals & CTA */}
        {step !== 'confirmed' && detailedItems.length > 0 && (
          <div className="p-6 border-t border-stone-200 bg-stone-50 space-y-4">
            {step === 'checkout' && (
              <p className="text-[11px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2">
                Protection Anti-Arnaque : articles 100% neufs garantis et fonds bloqués
                en séquestre jusqu&apos;à livraison.
              </p>
            )}
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Sous-total</span>
                <span className="font-mono tabular-nums">{formatFcfa(subtotalFcfa)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Livraison ({city})</span>
                <span className="font-mono tabular-nums">
                  {deliveryFeeFcfa === 0 ? 'Gratuite' : formatFcfa(deliveryFeeFcfa)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-stone-200 font-bold text-stone-900 text-base">
                <span>Total à payer</span>
                <span className="font-mono tabular-nums">{formatFcfa(totalFcfa)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 px-4 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors cursor-pointer"
              >
                Passer la commande
              </button>
            ) : (
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="px-4 py-3 text-sm font-medium text-stone-700 bg-white border border-stone-200 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
                >
                  Retour
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={!user || submitting}
                  className="flex-1 py-3 px-4 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {submitting
                    ? 'Enregistrement...'
                    : `Confirmer (${formatFcfa(totalFcfa)})`}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
