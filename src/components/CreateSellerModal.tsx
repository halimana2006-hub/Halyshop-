import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { LogIn, ShieldCheck, X } from 'lucide-react';
import { SENEGAL_CITIES } from '../utils/format';

interface CreateSellerModalProps {
  open: boolean;
  user: User | null;
  authError: string | null;
  onSignIn: () => Promise<boolean>;
  onClose: () => void;
  onCreate: (input: {
    storeName: string;
    ownerName: string;
    city: string;
    wavePhone: string;
    orangeMoneyPhone: string;
    description: string;
    charterAccepted: boolean;
  }) => Promise<string | null | undefined>;
}

export const CreateSellerModal: React.FC<CreateSellerModalProps> = ({
  open,
  user,
  authError,
  onSignIn,
  onClose,
  onCreate,
}) => {
  const [storeName, setStoreName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [city, setCity] = useState<string>('Dakar');
  const [wavePhone, setWavePhone] = useState('+221 77 ');
  const [orangeMoneyPhone, setOrangeMoneyPhone] = useState('+221 77 ');
  const [description, setDescription] = useState('');
  const [charterAccepted, setCharterAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (open && user && !ownerName.trim()) {
      const fallbackName =
        user.displayName?.trim() || user.email?.split('@')[0] || '';
      if (fallbackName) {
        setOwnerName(fallbackName);
      }
    }
  }, [open, user, ownerName]);

  if (!open) return null;

  const handleGoogleSignIn = async () => {
    setFormError(null);
    setSigningIn(true);
    try {
      await onSignIn();
    } finally {
      setSigningIn(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!user) {
      setFormError('Connectez-vous d’abord avec votre compte Google.');
      return;
    }
    if (!storeName.trim()) {
      setFormError('Veuillez saisir le nom de votre boutique.');
      return;
    }
    if (!ownerName.trim()) {
      setFormError('Veuillez saisir le nom du vendeur.');
      return;
    }
    if (!charterAccepted) {
      setFormError(
        'Vous devez accepter la charte anti-arnaque (produits propres et 100% neufs uniquement) pour ouvrir votre boutique.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const createdId = await onCreate({
        storeName: storeName.trim(),
        ownerName: ownerName.trim(),
        city,
        wavePhone: wavePhone.trim(),
        orangeMoneyPhone: orangeMoneyPhone.trim() || wavePhone.trim(),
        description:
          description.trim() ||
          `Boutique vendeur basée à ${city}. Articles 100% neufs en stock propre.`,
        charterAccepted: true,
      });
      if (createdId) {
        setStoreName('');
        setDescription('');
        setCharterAccepted(false);
        setFormError(null);
        onClose();
      } else {
        setFormError("La création de la boutique n'a pas abouti. Réessayez.");
      }
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'Impossible de créer la boutique. Vérifiez votre connexion.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={() => {
        if (!submitting) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-seller-title"
    >
      <div
        className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] flex flex-col border border-stone-200 shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between shrink-0">
          <div>
            <h2
              id="create-seller-title"
              className="font-display text-lg font-bold text-stone-900"
            >
              Ouvrir une boutique vérifiée
            </h2>
            <p className="text-xs text-stone-500">
              Vendez uniquement vos propres produits 100% neufs et non utilisés
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="p-1.5 text-stone-400 hover:text-stone-900 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1">
          {!user ? (
            <div className="p-8 text-center space-y-4">
              <p className="text-sm text-stone-600">
                Connectez-vous avec votre compte Google pour ouvrir votre boutique et
                sécuriser l&apos;accès à vos commandes et paiements.
              </p>
              {authError && (
                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-left">
                  {authError}
                </p>
              )}
              <button
                type="button"
                disabled={signingIn}
                onClick={() => void handleGoogleSignIn()}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-stone-900 hover:bg-stone-800 rounded-lg cursor-pointer disabled:opacity-50"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>{signingIn ? 'Connexion...' : 'Continuer avec Google'}</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
              {formError && (
                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {formError}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="cs-store"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Nom de la boutique
                  </label>
                  <input
                    id="cs-store"
                    type="text"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    placeholder="Ex. Boutique Médina Tech"
                    className="w-full px-3 py-2 text-base sm:text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cs-owner"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Nom du vendeur
                  </label>
                  <input
                    id="cs-owner"
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="Ex. Halima Ndiaye"
                    className="w-full px-3 py-2 text-base sm:text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="cs-city"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Ville
                  </label>
                  <select
                    id="cs-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 text-base sm:text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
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
                    htmlFor="cs-wave"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Numéro Wave
                  </label>
                  <input
                    id="cs-wave"
                    type="tel"
                    value={wavePhone}
                    onChange={(e) => setWavePhone(e.target.value)}
                    placeholder="+221 77 123 45 67"
                    className="w-full px-3 py-2 text-base sm:text-sm font-mono border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cs-om"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Orange Money
                  </label>
                  <input
                    id="cs-om"
                    type="tel"
                    value={orangeMoneyPhone}
                    onChange={(e) => setOrangeMoneyPhone(e.target.value)}
                    placeholder="+221 77 123 45 67"
                    className="w-full px-3 py-2 text-base sm:text-sm font-mono border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="cs-desc"
                  className="block text-xs font-semibold text-stone-700 mb-1"
                >
                  Description de la boutique (optionnel)
                </label>
                <textarea
                  id="cs-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Spécialités, délais d'expédition..."
                  className="w-full px-3 py-2 text-base sm:text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>

              {/* Mandatory Anti-Scam Seller Charter */}
              <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200 space-y-2.5">
                <p className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                  Règles strictes Anti-Arnaque (Obligatoire)
                </p>
                <ul className="text-[11px] text-stone-600 space-y-1 list-disc pl-4">
                  <li>
                    Vous devez publier uniquement <strong>vos propres produits</strong>{' '}
                    en stock réel.
                  </li>
                  <li>
                    Tous les articles doivent être{' '}
                    <strong>100% neufs et jamais utilisés</strong> (occasion ou
                    contrefaçon strictement interdites).
                  </li>
                  <li>
                    Les fonds restent en séquestre jusqu&apos;à la livraison. Toute
                    tentative d&apos;arnaque entraîne la suspension immédiate.
                  </li>
                </ul>
                <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={charterAccepted}
                    onChange={(e) => setCharterAccepted(e.target.checked)}
                    className="mt-0.5 rounded border-stone-300 text-orange-600 focus:ring-orange-600"
                  />
                  <span className="text-xs font-medium text-stone-800 leading-snug">
                    J&apos;accepte ces règles : je m&apos;engage à ne vendre que mes
                    propres produits neufs et jamais utilisés.
                  </span>
                </label>
              </div>

              <div className="pt-3 border-t border-stone-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Création...' : 'Ouvrir ma boutique'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
