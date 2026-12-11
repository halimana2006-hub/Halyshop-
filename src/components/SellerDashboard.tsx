import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowLeft,
  CreditCard,
  LayoutDashboard,
  LogIn,
  LogOut,
  Package,
  Plus,
  Settings,
  ShieldAlert,
  ShoppingCart,
  Store,
} from 'lucide-react';
import {
  AntiScamReport,
  AntiScamReportStatus,
  LedgerTransaction,
  MarketplaceConfig,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  SellerProfile,
  SellerSection,
  StoreVerificationStatus,
} from '../types';
import { ModerationPanel } from './seller/ModerationPanel';
import { OrdersPanel } from './seller/OrdersPanel';
import { OverviewPanel } from './seller/OverviewPanel';
import { PaymentsPanel } from './seller/PaymentsPanel';
import { ProductsPanel } from './seller/ProductsPanel';
import { SettingsPanel } from './seller/SettingsPanel';

interface SellerDashboardProps {
  authReady: boolean;
  user: User | null;
  authError: string | null;
  isAdmin: boolean;
  onSignIn: () => Promise<boolean>;
  onSignOut: () => Promise<void>;
  section: SellerSection;
  onChangeSection: (section: SellerSection) => void;
  marketplaceConfig: MarketplaceConfig;
  sellers: SellerProfile[];
  allStores: SellerProfile[];
  allProducts: Product[];
  adminReports: AntiScamReport[];
  activeSeller: SellerProfile | null;
  onSelectSeller: (sellerId: string) => void;
  onOpenCreateSeller: () => void;
  onOpenCustomizeApp: () => void;
  products: Product[];
  orders: Order[];
  transactions: LedgerTransaction[];
  financialSummary: {
    grossRevenue: number;
    availableBalance: number;
    pendingRelease: number;
    totalWithdrawn: number;
  };
  onLoadOrderItems: (orderId: string) => Promise<OrderItem[] | undefined>;
  onAddProduct: (
    input: Omit<
      Product,
      'id' | 'salesCount' | 'createdAt' | 'storeId' | 'ownerId' | 'sellerName'
    >
  ) => Promise<string | null | undefined>;
  onUpdateProduct: (id: string, patch: Partial<Product>) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  onUpdateStoreStatus: (storeId: string, status: StoreVerificationStatus) => Promise<void>;
  onUpdateReportStatus: (reportId: string, status: AntiScamReportStatus) => Promise<void>;
  onAdvanceOrderStatus: (orderId: string, nextStatus: OrderStatus) => Promise<void>;
  onRequestPayout: (
    amountFcfa: number,
    channel: 'Wave' | 'Orange Money' | 'Virement bancaire',
    destination: string
  ) => Promise<boolean>;
  onUpdateProfile: (patch: Partial<SellerProfile>) => Promise<void>;
  onBackToStorefront: () => void;
}

const NAV_ITEMS: {
  id: SellerSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}[] = [
  { id: 'overview', label: "Vue d'ensemble", icon: LayoutDashboard },
  { id: 'orders', label: 'Commandes', icon: ShoppingCart },
  { id: 'payments', label: 'Paiements & Retraits', icon: CreditCard },
  { id: 'products', label: 'Mes produits', icon: Package },
  { id: 'settings', label: 'Paramètres', icon: Settings },
  { id: 'moderation', label: 'Sécurité & Modération', icon: ShieldAlert, adminOnly: true },
];

const SECTION_LABELS: Record<SellerSection, string> = {
  overview: "Vue d'ensemble",
  orders: 'Gestion des commandes',
  payments: 'Paiements & Trésorerie',
  products: 'Catalogue produits neufs',
  settings: 'Paramètres boutique',
  moderation: 'Sécurité & Modération Anti-Arnaque',
};

export const SellerDashboard: React.FC<SellerDashboardProps> = ({
  authReady,
  user,
  authError,
  isAdmin,
  onSignIn,
  onSignOut,
  section,
  onChangeSection,
  marketplaceConfig,
  sellers,
  allStores,
  allProducts,
  adminReports,
  activeSeller,
  onSelectSeller,
  onOpenCreateSeller,
  onOpenCustomizeApp,
  products,
  orders,
  transactions,
  financialSummary,
  onLoadOrderItems,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateStoreStatus,
  onUpdateReportStatus,
  onAdvanceOrderStatus,
  onRequestPayout,
  onUpdateProfile,
  onBackToStorefront,
}) => {
  const [inspectedOrderId, setInspectedOrderId] = useState<string | null>(null);

  if (!authReady) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center text-sm text-stone-500">
        Chargement de votre espace vendeur...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white border border-stone-200 rounded-xl p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-xl bg-stone-100 text-stone-800 flex items-center justify-center mx-auto">
            <Store className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-stone-900">
              Espace Vendeur {marketplaceConfig.appName}
            </h1>
            <p className="text-sm text-stone-600 mt-2 leading-relaxed">
              Connectez-vous avec votre compte Google pour ouvrir votre boutique en
              ligne, publier vos produits neufs et gérer vos commandes et paiements.
            </p>
          </div>
          {authError && (
            <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-left">
              {authError}
            </p>
          )}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void onSignIn()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg cursor-pointer"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>Continuer avec Google</span>
            </button>
            <button
              type="button"
              onClick={onBackToStorefront}
              className="w-full sm:w-auto px-5 py-3 text-sm font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg cursor-pointer"
            >
              Retour à la boutique
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!activeSeller && !(isAdmin && section === 'moderation')) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white border border-stone-200 rounded-xl p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto">
            <Store className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs text-stone-500 mb-1">
              Connecté en tant que {user.email}
            </p>
            <h1 className="font-display text-2xl font-bold text-stone-900">
              Créez votre boutique pour vendre
            </h1>
            <p className="text-sm text-stone-600 mt-2 leading-relaxed">
              Vous n&apos;avez pas encore de boutique enregistrée. Configurez votre
              boutique, acceptez la charte produits neufs et votre numéro Wave ou
              Orange Money en 30 secondes.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenCreateSeller}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Ouvrir ma boutique</span>
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => onChangeSection('moderation')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-stone-800 bg-stone-100 hover:bg-stone-200 rounded-lg cursor-pointer"
              >
                <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                <span>Modération Admin</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="w-full sm:w-auto px-4 py-3 text-sm font-medium text-stone-600 hover:text-stone-900 cursor-pointer"
            >
              Se déconnecter
            </button>
          </div>
        </div>
      </div>
    );
  }

  const pendingOrdersCount = orders.filter(
    (o) => o.status === 'en_attente' || o.status === 'en_preparation'
  ).length;
  const openReportsCount = adminReports.filter((r) => r.status === 'ouvert').length;

  const handleInspectOrderFromOverview = (orderId: string) => {
    setInspectedOrderId(orderId);
    onChangeSection('orders');
  };

  const visibleNavItems = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Navigation */}
        <aside className="lg:w-64 shrink-0">
          <div className="bg-white border border-stone-200 rounded-xl p-4 space-y-5">
            {activeSeller && (
              <div className="pb-4 border-b border-stone-100 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="seller-switcher"
                    className="text-xs font-medium text-stone-500"
                  >
                    Ma boutique
                  </label>
                  <button
                    type="button"
                    onClick={onOpenCreateSeller}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:text-orange-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Nouvelle</span>
                  </button>
                </div>
                <select
                  id="seller-switcher"
                  value={activeSeller.id}
                  onChange={(e) => onSelectSeller(e.target.value)}
                  className="w-full px-2.5 py-2 text-sm font-semibold text-stone-900 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                >
                  {sellers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.storeName}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-stone-500 truncate">
                  {user.email} · {activeSeller.city}
                </p>
              </div>
            )}

            <nav
              aria-label="Menu espace vendeur"
              className="flex lg:flex-col gap-1 overflow-x-auto"
            >
              {visibleNavItems.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                const disabled = !activeSeller && item.id !== 'moderation';
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => onChangeSection(item.id)}
                    className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 ${
                      active
                        ? 'bg-stone-900 text-white'
                        : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                    {item.id === 'orders' && pendingOrdersCount > 0 && (
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          active ? 'text-orange-300' : 'text-orange-600 font-semibold'
                        }`}
                      >
                        {pendingOrdersCount}
                      </span>
                    )}
                    {item.id === 'moderation' && openReportsCount > 0 && (
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          active ? 'text-red-300' : 'text-red-600 font-semibold'
                        }`}
                      >
                        {openReportsCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="hidden lg:block pt-4 border-t border-stone-100 space-y-1">
              <button
                type="button"
                onClick={onBackToStorefront}
                className="w-full inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Voir la boutique client</span>
              </button>
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="w-full inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-stone-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Déconnexion</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 mb-6 border-b border-stone-200">
            <div>
              <p className="text-xs text-stone-500">
                {marketplaceConfig.appName} /{' '}
                {activeSeller ? activeSeller.storeName : 'Administration'} /{' '}
                {SECTION_LABELS[section]}
              </p>
              <h1 className="font-display text-2xl font-bold text-stone-900 mt-1">
                {SECTION_LABELS[section]}
              </h1>
            </div>
            <button
              type="button"
              onClick={onBackToStorefront}
              className="lg:hidden self-start inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700 hover:text-stone-900 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Boutique client</span>
            </button>
          </div>

          {section === 'overview' && activeSeller && (
            <OverviewPanel
              products={products}
              orders={orders}
              financialSummary={financialSummary}
              onNavigateSection={onChangeSection}
              onInspectOrder={handleInspectOrderFromOverview}
            />
          )}

          {section === 'products' && activeSeller && (
            <ProductsPanel
              products={products}
              defaultCity={activeSeller.city}
              verificationStatus={activeSeller.verificationStatus}
              onAddProduct={onAddProduct}
              onUpdateProduct={onUpdateProduct}
              onDeleteProduct={onDeleteProduct}
            />
          )}

          {section === 'orders' && activeSeller && (
            <OrdersPanel
              orders={orders}
              inspectedOrderId={inspectedOrderId}
              onSelectOrder={setInspectedOrderId}
              onLoadOrderItems={onLoadOrderItems}
              onAdvanceStatus={onAdvanceOrderStatus}
            />
          )}

          {section === 'payments' && activeSeller && (
            <PaymentsPanel
              transactions={transactions}
              sellerProfile={activeSeller}
              commissionRate={marketplaceConfig.commissionRate}
              financialSummary={financialSummary}
              onRequestPayout={onRequestPayout}
            />
          )}

          {section === 'settings' && activeSeller && (
            <SettingsPanel
              profile={activeSeller}
              marketplaceConfig={marketplaceConfig}
              isAdmin={isAdmin}
              onUpdateProfile={onUpdateProfile}
              onOpenCustomizeApp={onOpenCustomizeApp}
            />
          )}

          {section === 'moderation' && isAdmin && (
            <ModerationPanel
              stores={allStores}
              products={allProducts}
              reports={adminReports}
              onUpdateStoreStatus={onUpdateStoreStatus}
              onUpdateReportStatus={onUpdateReportStatus}
              onDeleteProduct={onDeleteProduct}
            />
          )}
        </main>
      </div>
    </div>
  );
};
