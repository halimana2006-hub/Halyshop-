import React, { useMemo } from 'react';
import { ArrowUpRight, Banknote, Clock, PackageCheck, Wallet } from 'lucide-react';
import { Order, PaymentMethod, Product, SellerSection } from '../../types';
import { formatDateTime, formatFcfa, ORDER_STATUS_META } from '../../utils/format';

interface OverviewPanelProps {
  products: Product[];
  orders: Order[];
  financialSummary: {
    grossRevenue: number;
    availableBalance: number;
    pendingRelease: number;
    totalWithdrawn: number;
  };
  onNavigateSection: (section: SellerSection) => void;
  onInspectOrder: (orderId: string) => void;
}

const CHANNELS: PaymentMethod[] = [
  'Wave',
  'Orange Money',
  'Free Money',
  'Paiement à la livraison',
];

export const OverviewPanel: React.FC<OverviewPanelProps> = ({
  products,
  orders,
  financialSummary,
  onNavigateSection,
  onInspectOrder,
}) => {
  const activeOrdersCount = useMemo(
    () =>
      orders.filter(
        (o) => o.status !== 'livree' && o.status !== 'annulee'
      ).length,
    [orders]
  );

  const deliveredCount = useMemo(
    () => orders.filter((o) => o.status === 'livree').length,
    [orders]
  );

  const lowStockCount = useMemo(
    () => products.filter((p) => p.active && p.stock <= 5).length,
    [products]
  );

  const channelBreakdown = useMemo(() => {
    const nonCancelled = orders.filter((o) => o.status !== 'annulee');
    const total = nonCancelled.reduce((s, o) => s + o.totalFcfa, 0) || 1;
    return CHANNELS.map((channel) => {
      const sum = nonCancelled
        .filter((o) => o.paymentMethod === channel)
        .reduce((s, o) => s + o.totalFcfa, 0);
      const count = nonCancelled.filter((o) => o.paymentMethod === channel).length;
      return {
        channel,
        amount: sum,
        count,
        percent: Math.round((sum / total) * 100),
      };
    });
  }, [orders]);

  const urgentOrders = useMemo(
    () =>
      orders
        .filter((o) => o.status === 'en_attente' || o.status === 'en_preparation')
        .slice(0, 5),
    [orders]
  );

  return (
    <div className="space-y-8">
      {/* 4-column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-stone-500 mb-2">
            <span>Solde disponible</span>
            <Wallet className="w-4 h-4 text-orange-600" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl font-bold text-stone-900 tabular-nums">
            {formatFcfa(financialSummary.availableBalance)}
          </p>
          <button
            type="button"
            onClick={() => onNavigateSection('payments')}
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:text-orange-700 cursor-pointer"
          >
            <span>Retirer vers Wave / OM</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-stone-500 mb-2">
            <span>Fonds en attente</span>
            <Clock className="w-4 h-4 text-amber-600" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl font-bold text-stone-900 tabular-nums">
            {formatFcfa(financialSummary.pendingRelease)}
          </p>
          <p className="mt-3 text-xs text-stone-500">
            Libérés dès confirmation de livraison
          </p>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-stone-500 mb-2">
            <span>Chiffre d&apos;affaires brut</span>
            <Banknote className="w-4 h-4 text-emerald-700" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl font-bold text-stone-900 tabular-nums">
            {formatFcfa(financialSummary.grossRevenue)}
          </p>
          <p className="mt-3 text-xs text-stone-500 tabular-nums">
            {deliveredCount} commande{deliveredCount > 1 ? 's' : ''} livrée
            {deliveredCount > 1 ? 's' : ''}
          </p>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-stone-500 mb-2">
            <span>Commandes à traiter</span>
            <PackageCheck className="w-4 h-4 text-stone-700" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl font-bold text-stone-900 tabular-nums">
            {activeOrdersCount}
          </p>
          <p className="mt-3 text-xs text-stone-500 tabular-nums">
            {lowStockCount > 0
              ? `${lowStockCount} produit(s) en stock faible`
              : `${products.filter((p) => p.active).length} produits actifs`}
          </p>
        </div>
      </div>

      {/* Main Analytics & Action Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pending Orders Queue */}
        <div className="lg:col-span-7 bg-white border border-stone-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-stone-900">
                Commandes à expédier
              </h2>
              <p className="text-xs text-stone-500">
                Validez ou préparez les commandes récentes
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateSection('orders')}
              className="text-xs font-semibold text-stone-700 hover:text-stone-900 cursor-pointer"
            >
              Tout voir
            </button>
          </div>

          {urgentOrders.length === 0 ? (
            <div className="p-10 text-center text-sm text-stone-500">
              Toutes les commandes en cours ont été expédiées.
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {urgentOrders.map((order) => {
                const statusMeta = ORDER_STATUS_META[order.status];
                return (
                  <div
                    key={order.id}
                    onClick={() => onInspectOrder(order.id)}
                    className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-stone-50 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-mono font-semibold text-stone-900">
                          {order.reference}
                        </span>
                        <span className="text-stone-400">·</span>
                        <span className="font-medium text-stone-700 truncate">
                          {order.customerName}
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 mt-0.5 truncate">
                        {order.city} ({order.district}) · {order.paymentMethod} ·{' '}
                        {formatDateTime(order.createdAt)}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-mono text-sm font-semibold text-stone-900 tabular-nums">
                        {formatFcfa(order.netSellerFcfa)}
                      </p>
                      <p className={`text-xs font-medium ${statusMeta.colorClass}`}>
                        {statusMeta.label}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Payment Channels Breakdown */}
        <div className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-display text-base font-semibold text-stone-900">
                  Répartition par canal
                </h2>
                <p className="text-xs text-stone-500">
                  Volume brut des ventes par moyen de paiement
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {channelBreakdown.map((item) => (
                <div key={item.channel}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-stone-800">
                      {item.channel}{' '}
                      <span className="text-stone-400 font-normal">
                        ({item.count} cmd)
                      </span>
                    </span>
                    <span className="font-mono font-semibold text-stone-900 tabular-nums">
                      {formatFcfa(item.amount)}
                    </span>
                  </div>
                  <div className="h-2 w-full bg-stone-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-orange-600 rounded-full transition-all duration-300"
                      style={{ width: `${Math.max(item.percent, item.amount > 0 ? 4 : 0)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
            <span>Total déjà viré au vendeur</span>
            <span className="font-mono font-semibold text-stone-900 tabular-nums">
              {formatFcfa(financialSummary.totalWithdrawn)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
