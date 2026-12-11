/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { CreateSellerModal } from './components/CreateSellerModal';
import { CustomizeAppModal } from './components/CustomizeAppModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SellerDashboard } from './components/SellerDashboard';
import { StorefrontView } from './components/StorefrontView';
import { TopBar } from './components/TopBar';
import { useMarketplaceStore } from './hooks/useMarketplaceStore';
import { AppViewMode, ProductCategory, SellerSection } from './types';

export default function App() {
  const {
    authReady,
    user,
    authError,
    isAdmin,
    loadingPublic,
    signInWithGoogle,
    signOutUser,
    marketplaceConfig,
    sellers,
    myStores,
    activeSeller,
    setActiveSellerId,
    products,
    allPublicProducts,
    sellerProducts,
    sellerOrders,
    sellerTransactions,
    adminReports,
    cart,
    cartCount,
    financialSummary,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    placeOrder,
    loadOrderItems,
    addProduct,
    updateProduct,
    deleteProduct,
    submitScamReport,
    updateStoreVerification,
    updateReportStatus,
    advanceOrderStatus,
    requestPayout,
    createSeller,
    updateSellerProfile,
    updateMarketplaceConfig,
  } = useMarketplaceStore();

  const [viewMode, setViewMode] = useState<AppViewMode>('storefront');
  const [sellerSection, setSellerSection] = useState<SellerSection>('overview');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'Tous'>('Tous');
  const [cartOpen, setCartOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [createSellerOpen, setCreateSellerOpen] = useState(false);

  const handleOpenSellerOrders = (storeId?: string) => {
    if (storeId) {
      setActiveSellerId(storeId);
    }
    setSellerSection('orders');
    setViewMode('seller');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDFB] text-[#111827]">
      <TopBar
        appName={marketplaceConfig.appName}
        accentTheme={marketplaceConfig.accentTheme}
        viewMode={viewMode}
        selectedCategory={selectedCategory}
        cartCount={cartCount}
        onSelectCategory={setSelectedCategory}
        onSwitchView={setViewMode}
        onOpenCart={() => setCartOpen(true)}
      />

      <PWAInstallButton
        appName={marketplaceConfig.appName}
        variant="banner"
      />

      <div className="flex-1">
        {viewMode === 'storefront' ? (
          <StorefrontView
            config={marketplaceConfig}
            products={products}
            sellers={sellers}
            loadingPublic={loadingPublic}
            isAdmin={isAdmin}
            user={user}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onAddToCart={addToCart}
            onSignIn={signInWithGoogle}
            onSubmitReport={submitScamReport}
            onDeleteProduct={deleteProduct}
            onOpenSellerDashboard={() => setViewMode('seller')}
            onOpenAddFirstProduct={() => {
              setSellerSection('products');
              setViewMode('seller');
            }}
            onOpenCreateSeller={() => setCreateSellerOpen(true)}
            onOpenCustomizeApp={() => setCustomizeOpen(true)}
          />
        ) : (
          <SellerDashboard
            authReady={authReady}
            user={user}
            authError={authError}
            isAdmin={isAdmin}
            onSignIn={signInWithGoogle}
            onSignOut={signOutUser}
            section={sellerSection}
            onChangeSection={setSellerSection}
            marketplaceConfig={marketplaceConfig}
            sellers={myStores}
            allStores={sellers}
            allProducts={allPublicProducts}
            adminReports={adminReports}
            activeSeller={activeSeller}
            onSelectSeller={setActiveSellerId}
            onOpenCreateSeller={() => setCreateSellerOpen(true)}
            onOpenCustomizeApp={() => setCustomizeOpen(true)}
            products={sellerProducts}
            orders={sellerOrders}
            transactions={sellerTransactions}
            financialSummary={financialSummary}
            onLoadOrderItems={loadOrderItems}
            onAddProduct={addProduct}
            onUpdateProduct={updateProduct}
            onDeleteProduct={deleteProduct}
            onUpdateStoreStatus={updateStoreVerification}
            onUpdateReportStatus={updateReportStatus}
            onAdvanceOrderStatus={advanceOrderStatus}
            onRequestPayout={requestPayout}
            onUpdateProfile={updateSellerProfile}
            onBackToStorefront={() => setViewMode('storefront')}
          />
        )}
      </div>

      <footer
        className={`border-t border-stone-200 bg-white mt-auto ${
          viewMode === 'storefront' ? 'pb-16 md:pb-0' : ''
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>
            {marketplaceConfig.appName} · 100% Articles Neufs · Dakar, Thiès, Saint-Louis &amp; Régions
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setViewMode('storefront')}
              className="hover:text-stone-900 cursor-pointer"
            >
              Boutique client
            </button>
            <button
              type="button"
              onClick={() => setViewMode('seller')}
              className="hover:text-stone-900 cursor-pointer"
            >
              Espace vendeur
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setCustomizeOpen(true)}
                className="hover:text-stone-900 cursor-pointer"
              >
                Personnaliser mon app
              </button>
            )}
            <PWAInstallButton appName={marketplaceConfig.appName} />
          </div>
        </div>
      </footer>

      <OfflineIndicator />

      <CartDrawer
        open={cartOpen}
        user={user}
        authError={authError}
        cart={cart}
        products={products}
        onClose={() => setCartOpen(false)}
        onSignIn={signInWithGoogle}
        onUpdateQty={updateCartQuantity}
        onRemoveItem={removeFromCart}
        onPlaceOrder={placeOrder}
        onViewSellerOrders={handleOpenSellerOrders}
      />

      <CustomizeAppModal
        open={customizeOpen}
        config={marketplaceConfig}
        onClose={() => setCustomizeOpen(false)}
        onSave={(patch) => void updateMarketplaceConfig(patch)}
      />

      <CreateSellerModal
        open={createSellerOpen}
        user={user}
        authError={authError}
        onSignIn={signInWithGoogle}
        onClose={() => setCreateSellerOpen(false)}
        onCreate={async (input) => {
          const id = await createSeller(input);
          if (id) {
            setSellerSection('products');
            setViewMode('seller');
          }
          return id;
        }}
      />
    </div>
  );
}
