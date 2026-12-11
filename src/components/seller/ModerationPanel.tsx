import React, { useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  Ban,
  CheckCircle2,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  AntiScamReport,
  AntiScamReportReason,
  AntiScamReportStatus,
  Product,
  SellerProfile,
  StoreVerificationStatus,
} from '../../types';
import { formatShortDate } from '../../utils/format';

interface ModerationPanelProps {
  stores: SellerProfile[];
  products: Product[];
  reports: AntiScamReport[];
  onUpdateStoreStatus: (storeId: string, status: StoreVerificationStatus) => Promise<void>;
  onUpdateReportStatus: (reportId: string, status: AntiScamReportStatus) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
}

const REASON_LABELS: Record<AntiScamReportReason, string> = {
  article_utilise: 'Article déjà utilisé / occasion',
  contrefacon_ou_arnaque: 'Contrefaçon ou arnaque',
  produit_non_recu: 'Produit non reçu',
  faux_vendeur: 'Faux vendeur',
};

const STORE_STATUS_LABELS: Record<StoreVerificationStatus, string> = {
  en_verification: 'En vérification',
  verifie: 'Vérifié',
  suspendu: 'Suspendu',
};

const REPORT_STATUS_LABELS: Record<AntiScamReportStatus, string> = {
  ouvert: 'Ouvert',
  examine: 'Examiné',
  action_prise: 'Action prise',
};

export const ModerationPanel: React.FC<ModerationPanelProps> = ({
  stores,
  products,
  reports,
  onUpdateStoreStatus,
  onUpdateReportStatus,
  onDeleteProduct,
}) => {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteProdId, setConfirmDeleteProdId] = useState<string | null>(null);

  const verifiedCount = stores.filter((s) => s.verificationStatus === 'verifie').length;
  const suspendedCount = stores.filter((s) => s.verificationStatus === 'suspendu').length;
  const openReportsCount = reports.filter((r) => r.status === 'ouvert').length;

  const handleStoreStatus = async (storeId: string, status: StoreVerificationStatus) => {
    setBusyId(storeId);
    try {
      await onUpdateStoreStatus(storeId, status);
    } finally {
      setBusyId(null);
    }
  };

  const handleReportStatus = async (reportId: string, status: AntiScamReportStatus) => {
    setBusyId(reportId);
    try {
      await onUpdateReportStatus(reportId, status);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <p className="text-xs text-stone-500">Boutiques vérifiées</p>
          <p className="font-mono text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
            {verifiedCount} / {stores.length}
          </p>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <p className="text-xs text-stone-500">Boutiques suspendues</p>
          <p className="font-mono text-2xl font-bold text-red-600 mt-1 tabular-nums">
            {suspendedCount}
          </p>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <p className="text-xs text-stone-500">Signalements ouverts</p>
          <p className="font-mono text-2xl font-bold text-orange-600 mt-1 tabular-nums">
            {openReportsCount}
          </p>
        </div>
      </div>

      {/* Customer Anti-Scam Reports */}
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-orange-600" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-stone-900">
              Signalements clients Anti-Arnaque
            </h2>
          </div>
          <span className="text-xs text-stone-500">{reports.length} total</span>
        </div>

        {reports.length === 0 ? (
          <div className="py-10 px-6 text-center text-sm text-stone-500">
            Aucun signalement client enregistré pour le moment.
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {reports.map((rep) => {
              const linkedProduct = products.find((p) => p.id === rep.productId);
              return (
                <div
                  key={rep.id}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-red-700">
                        {REASON_LABELS[rep.reason]}
                      </span>
                      <span className="text-stone-400">·</span>
                      <span className="text-stone-500">
                        {formatShortDate(rep.createdAt)}
                      </span>
                      <span className="text-stone-400">·</span>
                      <span className="font-semibold text-stone-800">
                        {REPORT_STATUS_LABELS[rep.status]}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-stone-900">
                      {rep.productTitle}{' '}
                      <span className="font-normal text-stone-500">
                        ({rep.sellerName})
                      </span>
                    </p>
                    <p className="text-xs text-stone-600">{rep.details}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {linkedProduct && (
                      confirmDeleteProdId === linkedProduct.id ? (
                        <button
                          type="button"
                          onClick={async () => {
                            await onDeleteProduct(linkedProduct.id);
                            await handleReportStatus(rep.id, 'action_prise');
                            setConfirmDeleteProdId(null);
                          }}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md cursor-pointer"
                        >
                          Confirmer suppression produit
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteProdId(linkedProduct.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Supprimer produit</span>
                        </button>
                      )
                    )}
                    <button
                      type="button"
                      disabled={busyId === rep.storeId}
                      onClick={() =>
                        void handleStoreStatus(rep.storeId, 'suspendu').then(() =>
                          handleReportStatus(rep.id, 'action_prise')
                        )
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-stone-800 bg-stone-100 hover:bg-stone-200 rounded-md cursor-pointer"
                    >
                      <Ban className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Suspendre boutique</span>
                    </button>
                    {rep.status !== 'action_prise' && (
                      <button
                        type="button"
                        disabled={busyId === rep.id}
                        onClick={() => void handleReportStatus(rep.id, 'action_prise')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-md cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Clôturer</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Store Verification & Suspension Table */}
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-stone-900">
              Contrôle et vérification des boutiques
            </h2>
          </div>
          <span className="text-xs text-stone-500">{stores.length} boutique(s)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-xs font-semibold text-stone-600">
                <th className="py-3 px-4">Boutique</th>
                <th className="py-3 px-4">Charte anti-arnaque</th>
                <th className="py-3 px-4">Statut</th>
                <th className="py-3 px-4 text-right">Décision Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-sm">
              {stores.map((s) => {
                const isBusy = busyId === s.id;
                return (
                  <tr key={s.id} className="hover:bg-stone-50/60">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-stone-900">{s.storeName}</p>
                      <p className="text-xs text-stone-500">{s.city}</p>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {s.charterAccepted ? (
                        <span className="font-semibold text-emerald-700">Acceptée</span>
                      ) : (
                        <span className="text-stone-500">Ancien compte</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold">
                      <span
                        className={
                          s.verificationStatus === 'verifie'
                            ? 'text-emerald-700'
                            : s.verificationStatus === 'suspendu'
                              ? 'text-red-600'
                              : 'text-amber-700'
                        }
                      >
                        {STORE_STATUS_LABELS[s.verificationStatus]}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy || s.verificationStatus === 'verifie'}
                          onClick={() => void handleStoreStatus(s.id, 'verifie')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-md cursor-pointer disabled:opacity-40"
                        >
                          <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Vérifier</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy || s.verificationStatus === 'suspendu'}
                          onClick={() => void handleStoreStatus(s.id, 'suspendu')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-md cursor-pointer disabled:opacity-40"
                        >
                          <Ban className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Suspendre</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
