import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  appName?: string;
  variant?: 'inline' | 'banner';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  appName = 'SunuMarket',
  variant = 'inline',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (!isInstallable && !isIOS) {
    return null;
  }

  if (variant === 'banner' && bannerDismissed) {
    return null;
  }

  const handleAction = () => {
    if (isInstallable) {
      void install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  const iosModal = showIOSGuide && (
    <div
      className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={() => setShowIOSGuide(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Installer sur iPhone ou iPad"
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-white border border-stone-200 p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-orange-600 text-white flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-stone-900">
                Installer sur iPhone / iPad
              </h3>
              <p className="text-xs text-stone-500">{appName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowIOSGuide(false)}
            aria-label="Fermer"
            className="p-1.5 text-stone-400 hover:text-stone-900 rounded-lg hover:bg-stone-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <ol className="space-y-3 text-sm text-stone-700">
          <li className="flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-stone-100 text-stone-900 font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
              1
            </span>
            <span>
              Dans Safari, appuyez sur le bouton{' '}
              <strong className="inline-flex items-center gap-1 text-stone-900">
                Partager <Share className="w-3.5 h-3.5" aria-hidden="true" />
              </strong>{' '}
              en bas ou en haut de l&apos;écran.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-stone-100 text-stone-900 font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
              2
            </span>
            <span>
              Faites défiler et sélectionnez{' '}
              <strong className="text-stone-900">Sur l&apos;écran d&apos;accueil</strong>.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-stone-100 text-stone-900 font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
              3
            </span>
            <span>
              Appuyez sur <strong className="text-stone-900">Ajouter</strong> pour lancer
              l&apos;application comme une app native.
            </span>
          </li>
        </ol>

        <button
          type="button"
          onClick={() => setShowIOSGuide(false)}
          className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-stone-900 hover:bg-stone-800 rounded-lg transition-colors cursor-pointer"
        >
          Compris
        </button>
      </div>
    </div>
  );

  if (variant === 'banner') {
    return (
      <>
        <div className="bg-stone-900 text-white border-b border-stone-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Smartphone className="w-4 h-4 text-orange-400 shrink-0" aria-hidden="true" />
              <p className="text-xs sm:text-sm text-stone-100 truncate">
                Installez <span className="font-semibold text-white">{appName}</span> sur
                votre écran d&apos;accueil pour un accès rapide.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleAction}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                {isInstallable ? "Installer l'app" : 'Comment installer'}
              </button>
              <button
                type="button"
                onClick={() => setBannerDismissed(true)}
                aria-label="Masquer la bannière d'installation"
                className="p-1 text-stone-400 hover:text-white rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
        {iosModal}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleAction}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-700 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span>
          {isInstallable ? "Installer l'application" : 'Installer sur iPhone'}
        </span>
      </button>
      {iosModal}
    </>
  );
};
