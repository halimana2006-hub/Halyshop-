import React, { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Wallet, X } from 'lucide-react';
import { LedgerTransaction, SellerProfile, TransactionType } from '../../types';
import { formatDateTime, formatFcfa } from '../../utils/format';

interface PaymentsPanelProps {
  transactions: LedgerTransaction[];
  sellerProfile: SellerProfile;
  commissionRate: number;
  financialSummary: {
    grossRevenue: number;
    availableBalance: number;
    pendingRelease: number;
    totalWithdrawn: number;
  };
  onRequestPayout: (
    amountFcfa: number,
    channel: 'Wave' | 'Orange Money' | 'Virement bancaire',
    destination: string
  ) => Promise<boolean> | boolean;
}

export const PaymentsPanel: React.FC<PaymentsPanelProps> = ({
  transactions,
  sellerProfile,
  commissionRate,
  financialSummary,
  onRequestPayout,
}) => {
  const [typeFilter, setTypeFilter] = useState<'toutes' | TransactionType>('toutes');
  const [payoutOpen, setPayoutOpen] = useState(false);
  const [channel, setChannel] = useState<'Wave' | 'Orange Money' | 'Virement bancaire'>(
    'Wave'
  );
  const [destination, setDestination] = useState(sellerProfile.wavePhone);
  const [amountInput, setAmountInput] = useState(
    String(financialSummary.availableBalance)
  );
  const [payoutError, setPayoutError] = useState<string | null>(null);

  const filteredTx = useMemo(() => {
    if (typeFilter === 'toutes') return transactions;
    return transactions.filter((t) => t.type === typeFilter);
  }, [transactions, typeFilter]);

  const openPayoutModal = () => {
    setChannel('Wave');
    setDestination(sellerProfile.wavePhone);
    setAmountInput(String(financialSummary.availableBalance));
    setPayoutError(null);
    setPayoutOpen(true);
  };

  const handleChannelChange = (
    nextChannel: 'Wave' | 'Orange Money' | 'Virement bancaire'
  ) => {
    setChannel(nextChannel);
    if (nextChannel === 'Wave') setDestination(sellerProfile.wavePhone);
    else if (nextChannel === 'Orange Money')
      setDestination(sellerProfile.orangeMoneyPhone);
    else setDestination('SN012 01001 0045821900 44');
  };

  const handlePayoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPayoutError(null);
    const amount = parseInt(amountInput, 10) || 0;
    if (amount <= 0) {
      setPayoutError('Veuillez saisir un montant valide.');
      return;
    }
    if (amount > financialSummary.availableBalance) {
      setPayoutError('Le montant dépasse votre solde disponible.');
      return;
    }
    if (!destination.trim()) {
      setPayoutError('Veuillez indiquer le numéro ou compte de destination.');
      return;
    }
    const ok = await onRequestPayout(amount, channel, destination.trim());
    if (ok) {
      setPayoutOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Wallet Summary */}
      <div className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 flex-1">
          <div>
            <p className="text-xs text-stone-500 mb-1">Solde disponible au retrait</p>
            <p className="font-mono text-2xl font-bold text-stone-900 tabular-nums">
              {formatFcfa(financialSummary.availableBalance)}
            </p>
          </div>
          <div>
            <p className="text-xs text-stone-500 mb-1">En attente de livraison</p>
            <p className="font-mono text-xl font-semibold text-amber-700 tabular-nums">
              {formatFcfa(financialSummary.pendingRelease)}
            </p>
          </div>
          <div>
            <p className="text-xs text-stone-500 mb-1">Total déjà viré</p>
            <p className="font-mono text-xl font-semibold text-stone-700 tabular-nums">
              {formatFcfa(financialSummary.totalWithdrawn)}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={financialSummary.availableBalance <= 0}
          onClick={openPayoutModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Wallet className="w-4 h-4" aria-hidden="true" />
          <span>Demander un virement</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filtrer les mouvements financiers"
          className="flex items-center gap-1.5"
        >
          {[
            { value: 'toutes', label: 'Tous les mouvements' },
            { value: 'vente', label: 'Encaissements ventes' },
            { value: 'retrait', label: 'Virements vendeur' },
          ].map((tab) => {
            const active = typeFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTypeFilter(tab.value as 'toutes' | TransactionType)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  active
                    ? 'bg-stone-900 text-white'
                    : 'bg-white text-stone-600 border border-stone-200 hover:text-stone-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <span className="text-xs text-stone-500">
          Commission plateforme : {Math.round(commissionRate * 100)}%
        </span>
      </div>

      {/* Transactions Table */}
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-xs font-semibold text-stone-600">
                <th className="py-3 px-4">Référence</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Opération</th>
                <th className="py-3 px-4">Canal</th>
                <th className="py-3 px-4">Statut</th>
                <th className="py-3 px-4 text-right">Montant net</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-sm">
              {filteredTx.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-500">
                    Aucune opération enregistrée dans cette catégorie.
                  </td>
                </tr>
              ) : (
                filteredTx.map((tx) => {
                  const isCredit = tx.amountFcfa >= 0;
                  return (
                    <tr key={tx.id} className="hover:bg-stone-50/70 transition-colors">
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-stone-900 whitespace-nowrap">
                        {tx.reference}
                      </td>
                      <td className="py-3 px-4 text-xs text-stone-500 whitespace-nowrap">
                        {formatDateTime(tx.createdAt)}
                      </td>
                      <td className="py-3 px-4 text-stone-800">{tx.label}</td>
                      <td className="py-3 px-4 text-stone-600 whitespace-nowrap">
                        {tx.channel}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`text-xs font-semibold ${
                            tx.status === 'valide'
                              ? 'text-emerald-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {tx.status === 'valide' ? 'Disponible / Versé' : 'En séquestre'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 ${
                            isCredit ? 'text-emerald-700' : 'text-stone-900'
                          }`}
                        >
                          {isCredit ? (
                            <ArrowDownLeft className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          {isCredit ? '+' : ''}
                          {formatFcfa(tx.amountFcfa)}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payout Modal */}
      {payoutOpen && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setPayoutOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="payout-modal-title"
        >
          <div
            className="bg-white rounded-xl max-w-md w-full border border-stone-200 shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
              <h3
                id="payout-modal-title"
                className="font-display text-lg font-bold text-stone-900"
              >
                Retirer mes fonds
              </h3>
              <button
                type="button"
                onClick={() => setPayoutOpen(false)}
                aria-label="Fermer"
                className="p-1.5 text-stone-400 hover:text-stone-900 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePayoutSubmit} className="p-6 space-y-4">
              {payoutError && (
                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {payoutError}
                </p>
              )}

              <div>
                <span className="block text-xs font-semibold text-stone-700 mb-2">
                  Canal de versement
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(['Wave', 'Orange Money', 'Virement bancaire'] as const).map(
                    (opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleChannelChange(opt)}
                        className={`py-2 px-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                          channel === opt
                            ? 'border-orange-600 bg-orange-50 text-orange-800'
                            : 'border-stone-200 text-stone-700 hover:border-stone-300'
                        }`}
                      >
                        {opt === 'Virement bancaire' ? 'Banque' : opt}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="payout-dest"
                  className="block text-xs font-semibold text-stone-700 mb-1"
                >
                  {channel === 'Virement bancaire'
                    ? 'IBAN / RIB sénégalais'
                    : `Numéro ${channel}`}
                </label>
                <input
                  id="payout-dest"
                  type="text"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="payout-amount"
                    className="block text-xs font-semibold text-stone-700"
                  >
                    Montant à retirer (FCFA)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setAmountInput(String(financialSummary.availableBalance))
                    }
                    className="text-xs font-semibold text-orange-600 hover:text-orange-700 cursor-pointer"
                  >
                    Max : {formatFcfa(financialSummary.availableBalance)}
                  </button>
                </div>
                <input
                  id="payout-amount"
                  type="number"
                  min={500}
                  max={financialSummary.availableBalance}
                  required
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>

              <div className="pt-4 border-t border-stone-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setPayoutOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg cursor-pointer"
                >
                  Confirmer le virement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
