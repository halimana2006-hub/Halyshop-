import React, { useState } from 'react';
import { X } from 'lucide-react';
import { AccentTheme, MarketplaceConfig } from '../types';

interface CustomizeAppModalProps {
  open: boolean;
  config: MarketplaceConfig;
  onClose: () => void;
  onSave: (patch: Partial<MarketplaceConfig>) => void;
}

const THEMES: { id: AccentTheme; label: string; swatchClass: string }[] = [
  { id: 'orange', label: 'Orange Marché', swatchClass: 'bg-orange-600' },
  { id: 'emerald', label: 'Vert Teranga', swatchClass: 'bg-emerald-700' },
  { id: 'blue', label: 'Bleu Océan', swatchClass: 'bg-blue-700' },
  { id: 'stone', label: 'Noir Studio', swatchClass: 'bg-stone-900' },
];

export const CustomizeAppModal: React.FC<CustomizeAppModalProps> = ({
  open,
  config,
  onClose,
  onSave,
}) => {
  const [appName, setAppName] = useState(config.appName);
  const [heroHeadline, setHeroHeadline] = useState(config.heroHeadline);
  const [heroSubheadline, setHeroSubheadline] = useState(config.heroSubheadline);
  const [accentTheme, setAccentTheme] = useState<AccentTheme>(config.accentTheme);
  const [commissionPct, setCommissionPct] = useState(
    String(Math.round(config.commissionRate * 100))
  );

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rate = Math.min(30, Math.max(0, parseInt(commissionPct, 10) || 0)) / 100;
    onSave({
      appName: appName.trim() || 'MaBoutique SN',
      heroHeadline: heroHeadline.trim() || config.heroHeadline,
      heroSubheadline: heroSubheadline.trim() || config.heroSubheadline,
      accentTheme,
      commissionRate: rate,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-app-title"
    >
      <div
        className="bg-white rounded-xl max-w-lg w-full border border-stone-200 shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
          <div>
            <h2
              id="customize-app-title"
              className="font-display text-lg font-bold text-stone-900"
            >
              Personnaliser votre application
            </h2>
            <p className="text-xs text-stone-500">
              Définissez le nom de votre marque, les couleurs et la commission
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label
              htmlFor="app-name-input"
              className="block text-xs font-semibold text-stone-700 mb-1"
            >
              Nom de votre application de shopping
            </label>
            <input
              id="app-name-input"
              type="text"
              required
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              placeholder="Ex. Halima Shopping SN"
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-stone-900"
            />
          </div>

          <div>
            <label
              htmlFor="app-headline-input"
              className="block text-xs font-semibold text-stone-700 mb-1"
            >
              Titre principal d&apos;accueil
            </label>
            <input
              id="app-headline-input"
              type="text"
              required
              value={heroHeadline}
              onChange={(e) => setHeroHeadline(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-stone-900"
            />
          </div>

          <div>
            <label
              htmlFor="app-sub-input"
              className="block text-xs font-semibold text-stone-700 mb-1"
            >
              Description courte
            </label>
            <textarea
              id="app-sub-input"
              rows={2}
              value={heroSubheadline}
              onChange={(e) => setHeroSubheadline(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-stone-900"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-semibold text-stone-700 mb-2">
                Couleur principale
              </span>
              <div className="grid grid-cols-2 gap-2">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setAccentTheme(t.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer ${
                      accentTheme === t.id
                        ? 'border-stone-900 bg-stone-50 text-stone-900'
                        : 'border-stone-200 text-stone-600 hover:border-stone-300'
                    }`}
                  >
                    <span className={`w-3 h-3 rounded-full shrink-0 ${t.swatchClass}`} />
                    <span className="truncate">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="app-comm-input"
                className="block text-xs font-semibold text-stone-700 mb-2"
              >
                Commission vendeur (%)
              </label>
              <input
                id="app-comm-input"
                type="number"
                min={0}
                max={30}
                value={commissionPct}
                onChange={(e) => setCommissionPct(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-stone-900"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-stone-200 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-stone-900 hover:bg-stone-800 rounded-lg cursor-pointer"
            >
              Appliquer à mon app
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
