export type ProductCategory =
  | 'Électronique'
  | 'Mode & Beauté'
  | 'Maison & Cuisine'
  | 'Accessoires';

export type PaymentMethod =
  | 'Wave'
  | 'Orange Money'
  | 'Free Money'
  | 'Paiement à la livraison';

export type OrderStatus =
  | 'en_attente'
  | 'en_preparation'
  | 'expediee'
  | 'livree'
  | 'annulee';

export type OrderPaymentStatus = 'encaisse' | 'en_attente' | 'rembourse';

export type VisualVariant = 'watch' | 'bag' | 'lamp' | 'speaker';

export type AccentTheme = 'orange' | 'emerald' | 'blue' | 'stone';

export interface MarketplaceConfig {
  appName: string;
  heroHeadline: string;
  heroSubheadline: string;
  accentTheme: AccentTheme;
  commissionRate: number;
}

export interface SellerProfile {
  id: string;
  ownerId: string;
  storeName: string;
  ownerName: string;
  city: string;
  wavePhone: string;
  orangeMoneyPhone: string;
  description: string;
  createdAt: string;
}

export interface Product {
  id: string;
  sku: string;
  title: string;
  category: ProductCategory;
  priceFcfa: number;
  compareAtFcfa?: number;
  stock: number;
  storeId: string;
  ownerId: string;
  sellerName: string;
  city: string;
  description: string;
  imageUrl?: string;
  visualVariant?: VisualVariant;
  active: boolean;
  salesCount: number;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface OrderItem {
  id?: string;
  productId: string;
  title: string;
  unitPriceFcfa: number;
  quantity: number;
  imageUrl?: string;
  visualVariant?: VisualVariant;
}

export interface Order {
  id: string;
  reference: string;
  storeId: string;
  sellerOwnerId: string;
  sellerName: string;
  buyerId: string;
  customerName: string;
  customerPhone: string;
  city: string;
  district: string;
  itemsCount: number;
  itemsSummary: string;
  items?: OrderItem[];
  subtotalFcfa: number;
  deliveryFeeFcfa: number;
  totalFcfa: number;
  commissionFcfa: number;
  netSellerFcfa: number;
  paymentMethod: PaymentMethod;
  paymentStatus: OrderPaymentStatus;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export type TransactionType = 'vente' | 'commission' | 'retrait';
export type TransactionStatus = 'valide' | 'en_cours';

export interface LedgerTransaction {
  id: string;
  reference: string;
  storeId: string;
  sellerOwnerId: string;
  orderId?: string;
  orderReference?: string;
  type: TransactionType;
  label: string;
  channel: PaymentMethod | 'Virement bancaire';
  amountFcfa: number;
  status: TransactionStatus;
  createdAt: string;
}

export type AppViewMode = 'storefront' | 'seller';
export type SellerSection = 'overview' | 'products' | 'orders' | 'payments' | 'settings';
