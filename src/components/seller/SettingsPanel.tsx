import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { MarketplaceConfig, SellerProfile } from '../../types';
import { SENEGAL_CITIES } from '../../utils/format';

interface SettingsPanelProps {
  profile: SellerProfile;
  marketplaceConfig: MarketplaceConfig;
  isAdmin: boolean;
  onUpdateProfile: (patch: Partial<SellerProfile>) => Promise<void> | void;
  onOpenCustomizeApp: () => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  profile,
  marketplaceConfig,
  isAdmin,
  onUpdateProfile,
  onOpenCustomizeApp,
}) => {
  const [storeName, setStoreName] = useState(profile.storeName);
  const [ownerName, setOwnerName] = useState(profile.ownerName);
  const [city, setCity] = useState(profile.city);
  const [wavePhone, setWavePhone] = useState(profile.wavePhone);
  const [orangeMoneyPhone, setOrangeMoneyPhone] = useState(profile.orangeMoneyPhone);
  const [description, setDescription] = useState(profile.description);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setStoreName(profile.storeName);
    setOwnerName(profile.ownerName);
    setCity(profile.city);
    setWavePhone(profile.wavePhone);
    setOrangeMoneyPhone(profile.orangeMoneyPhone);
    setDescription(profile.description);
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateProfile({
      storeName: storeName.trim(),
      ownerName: ownerName.trim(),
      city,
      wavePhone: wavePhone.trim(),
      orangeMoneyPhone: orangeMoneyPhone.trim(),
      description: description.trim(),
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl space-y-6">
      {isAdmin && (
        <div className="bg-white border border-stone-200 rounded-xl p-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-stone-900">
              Identité de votre plateforme ({marketplaceConfig.appName})
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Modifiez le nom de votre plateforme, la couleur principale et le taux de
              commission.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCustomizeApp}
            className="px-4 py-2 text-xs font-semibold text-white bg-stone-900 hover:bg-stone-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            Personnaliser l&apos;app
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-stone-200 rounded-xl p-6 space-y-5"
      >
        <div>
          <h2 className="font-display text-base font-semibold text-stone-900">
            Informations de la boutique active
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Coordonnées affichées aux acheteurs et comptes de versement Mobile Money
            (protégés)
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="set-store"
              className="block text-xs font-semibold text-stone-700 mb-1"
            >
              Nom de la boutique
            </label>
            <input
              id="set-store"
              type="text"
              required
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
            />
          </div>

          <div>
            <label
              htmlFor="set-owner"
              className="block text-xs font-semibold text-stone-700 mb-1"
            >
              Gérant
            </label>
            <input
              id="set-owner"
              type="text"
              required
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="set-city"
              className="block text-xs font-semibold text-stone-700 mb-1"
            >
              Ville principale
            </label>
            <select
              id="set-city"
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
              htmlFor="set-wave"
              className="block text-xs font-semibold text-stone-700 mb-1"
            >
              Numéro Wave
            </label>
            <input
              id="set-wave"
              type="tel"
              required
              value={wavePhone}
              onChange={(e) => setWavePhone(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
            />
          </div>

          <div>
            <label
              htmlFor="set-om"
              className="block text-xs font-semibold text-stone-700 mb-1"
            >
              Numéro Orange Money
            </label>
            <input
              id="set-om"
              type="tel"
              required
              value={orangeMoneyPhone}
              onChange={(e) => setOrangeMoneyPhone(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="set-desc"
            className="block text-xs font-semibold text-stone-700 mb-1"
          >
            Présentation &amp; conditions d&apos;expédition
          </label>
          <textarea
            id="set-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
          />
        </div>

        <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-4">
          <span className="text-xs text-stone-500">
            Synchronisé en temps réel sur Firebase
          </span>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-stone-900 hover:bg-stone-800 rounded-lg cursor-pointer"
          >
            {saved && <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />}
            <span>{saved ? 'Enregistré' : 'Enregistrer'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
