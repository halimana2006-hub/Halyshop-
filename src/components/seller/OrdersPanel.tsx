import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Package, Search, Truck, X, XCircle } from 'lucide-react';
import { Order, OrderItem, OrderStatus } from '../../types';
import {
  formatDateTime,
  formatFcfa,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
} from '../../utils/format';
import { ProductVisual } from '../ProductVisual';

interface OrdersPanelProps {
  orders: Order[];
  inspectedOrderId: string | null;
  onSelectOrder: (orderId: string | null) => void;
  onLoadOrderItems: (orderId: string) => Promise<OrderItem[] | undefined>;
  onAdvanceStatus: (orderId: string, nextStatus: OrderStatus) => Promise<void> | void;
}

const STATUS_TABS: { value: OrderStatus | 'toutes'; label: string }[] = [
  { value: 'toutes', label: 'Toutes' },
  { value: 'en_attente', label: 'En attente' },
  { value: 'en_preparation', label: 'En préparation' },
  { value: 'expediee', label: 'Expédiées' },
  { value: 'livree', label: 'Livrées' },
  { value: 'annulee', label: 'Annulées' },
];

export const OrdersPanel: React.FC<OrdersPanelProps> = ({
  orders,
  inspectedOrderId,
  onSelectOrder,
  onLoadOrderItems,
  onAdvanceStatus,
}) => {
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'toutes'>('toutes');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (inspectedOrderId) {
      void onLoadOrderItems(inspectedOrderId);
    }
  }, [inspectedOrderId, onLoadOrderItems]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { toutes: orders.length };
    for (const order of orders) {
      map[order.status] = (map[order.status] || 0) + 1;
    }
    return map;
  }, [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'toutes' && order.status !== statusFilter) return false;
      if (!q) return true;
      return (
        order.reference.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerPhone.toLowerCase().includes(q) ||
        order.city.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, search]);

  const inspectedOrder = useMemo(
    () => orders.find((o) => o.id === inspectedOrderId) || null,
    [orders, inspectedOrderId]
  );

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filtrer les commandes par statut"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
        >
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            const count = counts[tab.value] || 0;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-stone-900 text-white'
                    : 'bg-white text-stone-600 border border-stone-200 hover:text-stone-900'
                }`}
              >
                {tab.label}{' '}
                <span className="font-mono opacity-75 tabular-nums">({count})</span>
              </button>
            );
          })}
        </div>

        <div className="relative min-w-[250px]">
          <Search
            className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Réf, client, téléphone, ville..."
            aria-label="Rechercher une commande"
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-xs font-semibold text-stone-600">
                <th className="py-3 px-4">Commande</th>
                <th className="py-3 px-4">Client &amp; Destination</th>
                <th className="py-3 px-4">Canal</th>
                <th className="py-3 px-4">Statut</th>
                <th className="py-3 px-4 text-right">Total client</th>
                <th className="py-3 px-4 text-right">Net vendeur</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-stone-500">
                    Aucune commande trouvée pour ce filtre.
                  </td>
                </tr>
              ) : (
                filtered.map((order) => {
                  const statusMeta = ORDER_STATUS_META[order.status];
                  const paymentMeta = PAYMENT_STATUS_META[order.paymentStatus];

                  return (
                    <tr
                      key={order.id}
                      onClick={() => onSelectOrder(order.id)}
                      className="hover:bg-stone-50 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 whitespace-nowrap">
                        <p className="font-mono font-semibold text-stone-900">
                          {order.reference}
                        </p>
                        <p className="text-xs text-stone-500">
                          {formatDateTime(order.createdAt)} · {order.itemsCount} art.
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-stone-900">
                          {order.customerName}
                        </p>
                        <p className="text-xs text-stone-500">
                          {order.city}, {order.district} ·{' '}
                          <span className="font-mono">{order.customerPhone}</span>
                        </p>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <p className="text-stone-800">{order.paymentMethod}</p>
                        <p className={`text-xs font-medium ${paymentMeta.colorClass}`}>
                          {paymentMeta.label}
                        </p>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={`text-xs font-semibold ${statusMeta.colorClass}`}>
                          {statusMeta.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-stone-600 tabular-nums whitespace-nowrap">
                        {formatFcfa(order.totalFcfa)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-stone-900 tabular-nums whitespace-nowrap">
                        {formatFcfa(order.netSellerFcfa)}
                      </td>
                      <td
                        className="py-3 px-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {order.status === 'en_attente' && (
                          <button
                            type="button"
                            onClick={() => void onAdvanceStatus(order.id, 'en_preparation')}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-md cursor-pointer"
                          >
                            Préparer
                          </button>
                        )}
                        {order.status === 'en_preparation' && (
                          <button
                            type="button"
                            onClick={() => void onAdvanceStatus(order.id, 'expediee')}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-stone-900 hover:bg-stone-800 rounded-md cursor-pointer"
                          >
                            Expédier
                          </button>
                        )}
                        {order.status === 'expediee' && (
                          <button
                            type="button"
                            onClick={() => void onAdvanceStatus(order.id, 'livree')}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md cursor-pointer"
                          >
                            Marquer livrée
                          </button>
                        )}
                        {(order.status === 'livree' || order.status === 'annulee') && (
                          <button
                            type="button"
                            onClick={() => onSelectOrder(order.id)}
                            className="px-3 py-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 cursor-pointer"
                          >
                            Détails
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Slide-over */}
      {inspectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-[2px] flex justify-end"
          onClick={() => onSelectOrder(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Détails de la commande ${inspectedOrder.reference}`}
        >
          <div
            className="w-full max-w-lg bg-white h-full flex flex-col shadow-2xl border-l border-stone-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
              <div>
                <h3 className="font-mono text-base font-bold text-stone-900">
                  {inspectedOrder.reference}
                </h3>
                <p className="text-xs text-stone-500">
                  Passée le {formatDateTime(inspectedOrder.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectOrder(null)}
                aria-label="Fermer les détails"
                className="p-2 text-stone-400 hover:text-stone-900 rounded-lg hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Status & Payment */}
              <div className="grid grid-cols-2 gap-4 pb-5 border-b border-stone-200 text-sm">
                <div>
                  <p className="text-xs text-stone-500 mb-1">Statut logistique</p>
                  <p
                    className={`font-semibold ${
                      ORDER_STATUS_META[inspectedOrder.status].colorClass
                    }`}
                  >
                    {ORDER_STATUS_META[inspectedOrder.status].label}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-stone-500 mb-1">Règlement</p>
                  <p className="font-semibold text-stone-900">
                    {inspectedOrder.paymentMethod} ·{' '}
                    <span
                      className={
                        PAYMENT_STATUS_META[inspectedOrder.paymentStatus].colorClass
                      }
                    >
                      {PAYMENT_STATUS_META[inspectedOrder.paymentStatus].label}
                    </span>
                  </p>
                </div>
              </div>

              {/* Customer Info */}
              <div className="pb-5 border-b border-stone-200 space-y-1.5 text-sm">
                <p className="text-xs font-semibold text-stone-500">Client &amp; Livraison</p>
                <p className="font-semibold text-stone-900">
                  {inspectedOrder.customerName}
                </p>
                <p className="font-mono text-xs text-stone-600">
                  {inspectedOrder.customerPhone}
                </p>
                <p className="text-stone-700">
                  {inspectedOrder.district}, {inspectedOrder.city}
                </p>
              </div>

              {/* Items */}
              <div className="space-y-3 pb-5 border-b border-stone-200">
                <p className="text-xs font-semibold text-stone-500">Articles commandés</p>
                {inspectedOrder.items && inspectedOrder.items.length > 0 ? (
                  inspectedOrder.items.map((item, idx) => (
                    <div
                      key={`${item.productId}-${idx}`}
                      className="flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-10 rounded-md overflow-hidden bg-stone-100 shrink-0">
                          <ProductVisual
                            imageUrl={item.imageUrl}
                            visualVariant={item.visualVariant}
                            title={item.title}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-stone-900 truncate">
                            {item.title}
                          </p>
                          <p className="font-mono text-xs text-stone-500 tabular-nums">
                            {item.quantity} × {formatFcfa(item.unitPriceFcfa)}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-sm font-semibold text-stone-900 tabular-nums shrink-0">
                        {formatFcfa(item.unitPriceFcfa * item.quantity)}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-stone-700">{inspectedOrder.itemsSummary}</p>
                )}
              </div>

              {/* Financial Breakdown */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>Sous-total articles</span>
                  <span className="font-mono tabular-nums">
                    {formatFcfa(inspectedOrder.subtotalFcfa)}
                  </span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Frais de livraison</span>
                  <span className="font-mono tabular-nums">
                    {inspectedOrder.deliveryFeeFcfa === 0
                      ? 'Offerts'
                      : formatFcfa(inspectedOrder.deliveryFeeFcfa)}
                  </span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Commission plateforme</span>
                  <span className="font-mono tabular-nums text-red-700">
                    -{formatFcfa(inspectedOrder.commissionFcfa)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-stone-200 font-bold text-stone-900 text-base">
                  <span>Net crédité au vendeur</span>
                  <span className="font-mono tabular-nums">
                    {formatFcfa(inspectedOrder.netSellerFcfa)}
                  </span>
                </div>
              </div>
            </div>

            {/* Workflow Actions */}
            {inspectedOrder.status !== 'livree' &&
              inspectedOrder.status !== 'annulee' && (
                <div className="p-6 border-t border-stone-200 bg-stone-50 flex flex-wrap gap-3">
                  {inspectedOrder.status === 'en_attente' && (
                    <button
                      type="button"
                      onClick={() =>
                        void onAdvanceStatus(inspectedOrder.id, 'en_preparation')
                      }
                      className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg cursor-pointer"
                    >
                      <Package className="w-4 h-4" aria-hidden="true" />
                      <span>Valider &amp; préparer</span>
                    </button>
                  )}

                  {inspectedOrder.status === 'en_preparation' && (
                    <button
                      type="button"
                      onClick={() => void onAdvanceStatus(inspectedOrder.id, 'expediee')}
                      className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-stone-900 hover:bg-stone-800 rounded-lg cursor-pointer"
                    >
                      <Truck className="w-4 h-4" aria-hidden="true" />
                      <span>Confirmer l&apos;expédition</span>
                    </button>
                  )}

                  {inspectedOrder.status === 'expediee' && (
                    <button
                      type="button"
                      onClick={() => void onAdvanceStatus(inspectedOrder.id, 'livree')}
                      className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Marquer livrée &amp; encaisser</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => void onAdvanceStatus(inspectedOrder.id, 'annulee')}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-sm font-medium text-red-700 bg-white border border-red-200 hover:bg-red-50 rounded-lg cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Annuler</span>
                  </button>
                </div>
              )}
          </div>
        </div>
      )}
    </div>
  );
};
