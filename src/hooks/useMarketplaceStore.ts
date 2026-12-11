import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { INITIAL_MARKETPLACE_CONFIG } from '../data/seed';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  AntiScamReport,
  AntiScamReportReason,
  AntiScamReportStatus,
  CartItem,
  LedgerTransaction,
  MarketplaceConfig,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  Product,
  SellerProfile,
  StoreVerificationStatus,
} from '../types';
import { getDeliveryFeeFcfa } from '../utils/format';

const CART_STORAGE_KEY = 'maboutique_cart_v3';

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as CartItem[];
  } catch {
    return [];
  }
}

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function parseVerificationStatus(val: unknown): StoreVerificationStatus {
  if (val === 'verifie' || val === 'suspendu' || val === 'en_verification') {
    return val;
  }
  return 'en_verification';
}

function mapStoreDoc(id: string, data: Record<string, unknown>): SellerProfile {
  return {
    id,
    ownerId: String(data.ownerId || ''),
    storeName: String(data.storeName || ''),
    ownerName: '',
    city: String(data.city || 'Dakar'),
    wavePhone: '',
    orangeMoneyPhone: '',
    description: String(data.description || ''),
    charterAccepted: Boolean(data.charterAccepted),
    verificationStatus: parseVerificationStatus(data.verificationStatus),
    createdAt: toIsoString(data.createdAt),
  };
}

function mapProductDoc(id: string, data: Record<string, unknown>): Product {
  return {
    id,
    sku: String(data.sku || ''),
    title: String(data.title || ''),
    category: data.category as Product['category'],
    subCategory:
      typeof data.subCategory === 'string' && data.subCategory.trim()
        ? data.subCategory
        : undefined,
    targetAudience:
      data.targetAudience === 'Femme' ||
      data.targetAudience === 'Homme' ||
      data.targetAudience === 'Enfant' ||
      data.targetAudience === 'Unisexe'
        ? data.targetAudience
        : undefined,
    sizes:
      typeof data.sizes === 'string' && data.sizes.trim()
        ? data.sizes
        : undefined,
    priceFcfa: Number(data.priceFcfa || 0),
    compareAtFcfa:
      typeof data.compareAtFcfa === 'number' ? data.compareAtFcfa : undefined,
    stock: Number(data.stock || 0),
    storeId: String(data.storeId || ''),
    ownerId: String(data.ownerId || ''),
    sellerName: String(data.sellerName || ''),
    city: String(data.city || ''),
    description: String(data.description || ''),
    imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : undefined,
    visualVariant: data.visualVariant as Product['visualVariant'],
    condition: 'neuf',
    isNewUnused: data.isNewUnused !== false,
    isOwnProduct: data.isOwnProduct !== false,
    brandOrOrigin:
      typeof data.brandOrOrigin === 'string' && data.brandOrOrigin.trim()
        ? data.brandOrOrigin
        : undefined,
    active: Boolean(data.active),
    salesCount: Number(data.salesCount || 0),
    createdAt: toIsoString(data.createdAt),
  };
}

export interface CheckoutPayload {
  customerName: string;
  customerPhone: string;
  city: string;
  district: string;
  paymentMethod: PaymentMethod;
}

export function useMarketplaceStore() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loadingPublic, setLoadingPublic] = useState(true);

  const [marketplaceConfig, setMarketplaceConfig] = useState<MarketplaceConfig>(
    INITIAL_MARKETPLACE_CONFIG
  );
  const [publicStores, setPublicStores] = useState<SellerProfile[]>([]);
  const [myOwnedStores, setMyOwnedStores] = useState<SellerProfile[]>([]);
  const [privatePayoutMap, setPrivatePayoutMap] = useState<
    Record<string, { ownerName: string; wavePhone: string; orangeMoneyPhone: string }>
  >({});
  const [activeSellerId, setActiveSellerId] = useState<string>('');

  const [publicProducts, setPublicProducts] = useState<Product[]>([]);
  const [myProducts, setMyProducts] = useState<Product[]>([]);
  const [sellerOrders, setSellerOrders] = useState<Order[]>([]);
  const [sellerTransactions, setSellerTransactions] = useState<LedgerTransaction[]>([]);
  const [adminReports, setAdminReports] = useState<AntiScamReport[]>([]);
  const [orderItemsCache, setOrderItemsCache] = useState<Record<string, OrderItem[]>>({});

  const [cart, setCart] = useState<CartItem[]>(() => loadCart());

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  // 1. Auth readiness gate & redirect completion
  useEffect(() => {
    getRedirectResult(auth).catch((error: { code?: string; message?: string }) => {
      if (error?.code === 'auth/unauthorized-domain') {
        setAuthError(
          "Ce lien web n'est pas encore autorisé dans Firebase (Domaine non autorisé)."
        );
      } else if (error?.code) {
        setAuthError(
          'Connexion Google interrompue. Réessayez depuis Safari ou Chrome.'
        );
      }
    });
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        setAuthError(null);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const uid = user?.uid ?? null;
  const isAdmin = Boolean(
    user?.email === 'halimana2006@gmail.com' && user?.emailVerified
  );

  // 2. Public listeners: marketplaceConfig, public stores, active products
  useEffect(() => {
    const configRef = doc(db, 'marketplaceConfig', 'main');
    const unsubConfig = onSnapshot(
      configRef,
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setMarketplaceConfig({
            appName: String(d.appName || INITIAL_MARKETPLACE_CONFIG.appName),
            heroHeadline: String(
              d.heroHeadline || INITIAL_MARKETPLACE_CONFIG.heroHeadline
            ),
            heroSubheadline: String(
              d.heroSubheadline || INITIAL_MARKETPLACE_CONFIG.heroSubheadline
            ),
            accentTheme:
              (d.accentTheme as MarketplaceConfig['accentTheme']) || 'orange',
            commissionRate:
              typeof d.commissionRate === 'number' ? d.commissionRate : 0.05,
          });
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'marketplaceConfig/main');
      }
    );

    const storesQuery = query(collection(db, 'stores'), limit(100));
    const unsubStores = onSnapshot(
      storesQuery,
      (snap) => {
        const list = snap.docs.map((d) => mapStoreDoc(d.id, d.data()));
        setPublicStores(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'stores');
      }
    );

    const productsQuery = query(
      collection(db, 'products'),
      where('active', '==', true),
      limit(120)
    );
    const unsubProducts = onSnapshot(
      productsQuery,
      (snap) => {
        const list = snap.docs.map((d) => mapProductDoc(d.id, d.data()));
        setPublicProducts(list);
        setLoadingPublic(false);
      },
      (error) => {
        setLoadingPublic(false);
        handleFirestoreError(error, OperationType.LIST, 'products');
      }
    );

    return () => {
      unsubConfig();
      unsubStores();
      unsubProducts();
    };
  }, []);

  // 3. Authenticated Seller Listeners (strictly gated on authReady && uid)
  useEffect(() => {
    if (!authReady || !uid) {
      setMyOwnedStores([]);
      setMyProducts([]);
      setSellerOrders([]);
      setSellerTransactions([]);
      setPrivatePayoutMap({});
      return;
    }

    const myStoresQuery = query(
      collection(db, 'stores'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const unsubMyStores = onSnapshot(
      myStoresQuery,
      (snap) => {
        const list = snap.docs.map((d) => mapStoreDoc(d.id, d.data()));
        setMyOwnedStores(list);
      },
      (error) => {
        console.error('Failed to load owned stores:', error);
      }
    );

    const myProdsQuery = query(
      collection(db, 'products'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const unsubMyProds = onSnapshot(
      myProdsQuery,
      (snap) => {
        const list = snap.docs.map((d) => mapProductDoc(d.id, d.data()));
        setMyProducts(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'products');
      }
    );

    const ordersQuery = query(
      collection(db, 'orders'),
      where('sellerOwnerId', '==', uid),
      limit(100)
    );
    const unsubOrders = onSnapshot(
      ordersQuery,
      (snap) => {
        const list: Order[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              reference: String(data.reference || ''),
              storeId: String(data.storeId || ''),
              sellerOwnerId: String(data.sellerOwnerId || ''),
              sellerName: String(data.sellerName || ''),
              buyerId: String(data.buyerId || ''),
              customerName: String(data.customerName || ''),
              customerPhone: String(data.customerPhone || ''),
              city: String(data.city || ''),
              district: String(data.district || ''),
              itemsCount: Number(data.itemsCount || 1),
              itemsSummary: String(data.itemsSummary || ''),
              subtotalFcfa: Number(data.subtotalFcfa || 0),
              deliveryFeeFcfa: Number(data.deliveryFeeFcfa || 0),
              totalFcfa: Number(data.totalFcfa || 0),
              commissionFcfa: Number(data.commissionFcfa || 0),
              netSellerFcfa: Number(data.netSellerFcfa || 0),
              paymentMethod: data.paymentMethod as PaymentMethod,
              paymentStatus: data.paymentStatus as Order['paymentStatus'],
              status: data.status as OrderStatus,
              createdAt: toIsoString(data.createdAt),
              updatedAt: toIsoString(data.updatedAt),
            };
          })
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setSellerOrders(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    );

    const txQuery = query(
      collection(db, 'transactions'),
      where('sellerOwnerId', '==', uid),
      limit(100)
    );
    const unsubTx = onSnapshot(
      txQuery,
      (snap) => {
        const list: LedgerTransaction[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              reference: String(data.reference || ''),
              storeId: String(data.storeId || ''),
              sellerOwnerId: String(data.sellerOwnerId || ''),
              orderId: typeof data.orderId === 'string' ? data.orderId : undefined,
              orderReference:
                typeof data.orderReference === 'string'
                  ? data.orderReference
                  : undefined,
              type: data.type as LedgerTransaction['type'],
              label: String(data.label || ''),
              channel: data.channel as LedgerTransaction['channel'],
              amountFcfa: Number(data.amountFcfa || 0),
              status: data.status as LedgerTransaction['status'],
              createdAt: toIsoString(data.createdAt),
            };
          })
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setSellerTransactions(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'transactions');
      }
    );

    return () => {
      unsubMyStores();
      unsubMyProds();
      unsubOrders();
      unsubTx();
    };
  }, [authReady, uid]);

  // 4. Admin Moderation Reports Listener (strictly gated on authReady && uid && isAdmin)
  useEffect(() => {
    if (!authReady || !uid || !isAdmin) {
      setAdminReports([]);
      return;
    }

    const reportsQuery = query(collection(db, 'reports'), limit(100));
    const unsubReports = onSnapshot(
      reportsQuery,
      (snap) => {
        const list: AntiScamReport[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              reporterId: String(data.reporterId || ''),
              productId: String(data.productId || ''),
              productTitle: String(data.productTitle || ''),
              storeId: String(data.storeId || ''),
              sellerName: String(data.sellerName || ''),
              reason: data.reason as AntiScamReportReason,
              details: String(data.details || ''),
              status: data.status as AntiScamReportStatus,
              createdAt: toIsoString(data.createdAt),
            };
          })
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setAdminReports(list);
      },
      (error) => {
        console.error('Failed to load reports:', error);
      }
    );

    return unsubReports;
  }, [authReady, uid, isAdmin]);

  // Stores owned by the current authenticated seller
  const myStores = useMemo(() => {
    if (!uid) return [];
    const byId = new Map<string, SellerProfile>();
    for (const s of publicStores) {
      if (s.ownerId === uid) byId.set(s.id, s);
    }
    for (const s of myOwnedStores) {
      if (s.ownerId === uid) byId.set(s.id, s);
    }
    return Array.from(byId.values()).map((s) => {
      const priv = privatePayoutMap[s.id];
      return priv ? { ...s, ...priv } : s;
    });
  }, [publicStores, myOwnedStores, privatePayoutMap, uid]);

  // Keep activeSellerId valid
  useEffect(() => {
    if (myStores.length === 0) {
      setActiveSellerId('');
      return;
    }
    if (!myStores.some((s) => s.id === activeSellerId)) {
      setActiveSellerId(myStores[0].id);
    }
  }, [myStores, activeSellerId]);

  const activeSeller = useMemo(
    () => myStores.find((s) => s.id === activeSellerId) || null,
    [myStores, activeSellerId]
  );

  // Load private payout info for the active store
  useEffect(() => {
    if (!authReady || !uid || !activeSellerId) return;
    if (privatePayoutMap[activeSellerId]) return;

    const payoutPath = `stores/${activeSellerId}/private/payoutInfo`;
    getDoc(doc(db, 'stores', activeSellerId, 'private', 'payoutInfo'))
      .then((snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setPrivatePayoutMap((prev) => ({
            ...prev,
            [activeSellerId]: {
              ownerName: String(data.ownerName || ''),
              wavePhone: String(data.wavePhone || ''),
              orangeMoneyPhone: String(data.orangeMoneyPhone || ''),
            },
          }));
        }
      })
      .catch((error) => {
        handleFirestoreError(error, OperationType.GET, payoutPath);
      });
  }, [authReady, uid, activeSellerId, privatePayoutMap]);

  const activeStoreProducts = useMemo(
    () =>
      activeSeller
        ? myProducts.filter((p) => p.storeId === activeSeller.id)
        : [],
    [myProducts, activeSeller]
  );

  const activeStoreOrders = useMemo(
    () =>
      activeSeller
        ? sellerOrders
            .filter((o) => o.storeId === activeSeller.id)
            .map((o) => ({
              ...o,
              items: orderItemsCache[o.id],
            }))
        : [],
    [sellerOrders, activeSeller, orderItemsCache]
  );

  const activeStoreTransactions = useMemo(
    () =>
      activeSeller
        ? sellerTransactions.filter((t) => t.storeId === activeSeller.id)
        : [],
    [sellerTransactions, activeSeller]
  );

  // Hide products from suspended stores on storefront & cart
  const suspendedStoreIds = useMemo(() => {
    const ids = new Set<string>();
    for (const s of publicStores) {
      if (s.verificationStatus === 'suspendu') {
        ids.add(s.id);
      }
    }
    return ids;
  }, [publicStores]);

  const products = useMemo(
    () => publicProducts.filter((p) => !suspendedStoreIds.has(p.storeId)),
    [publicProducts, suspendedStoreIds]
  );

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      return true;
    } catch (error) {
      const err = error as { code?: string; message?: string };
      console.error('Google sign-in failed:', err);
      const isTopLevel =
        typeof window !== 'undefined' && window.self === window.top;

      if (
        isTopLevel &&
        (err.code === 'auth/popup-blocked' ||
          err.code === 'auth/operation-not-supported-in-this-environment')
      ) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return true;
        } catch (redirectErr) {
          console.error('Google redirect sign-in failed:', redirectErr);
        }
      }

      if (err.code === 'auth/unauthorized-domain') {
        setAuthError(
          "Ce lien n'est pas encore autorisé dans Firebase Authentication (Domaines autorisés)."
        );
      } else if (err.code === 'auth/popup-blocked') {
        setAuthError(
          'Fenêtre Google bloquée par votre navigateur. Autorisez les pop-ups ou ouvrez le site directement dans Safari/Chrome.'
        );
      } else if (err.code === 'auth/popup-closed-by-user') {
        setAuthError('Connexion annulée avant la fin.');
      } else if (err.code === 'auth/network-request-failed') {
        setAuthError('Connexion internet instable. Vérifiez votre réseau et réessayez.');
      } else {
        setAuthError(
          "Impossible d'ouvrir la connexion Google ici. Ouvrez le lien directement dans Chrome ou Safari."
        );
      }
      return false;
    }
  }, []);

  const signOutUser = useCallback(async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Sign out failed:', error);
    }
  }, []);

  const addToCart = useCallback((productId: string, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { productId, quantity }];
    });
  }, []);

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity } : item
      )
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const loadOrderItems = useCallback(
    async (orderId: string) => {
      if (orderItemsCache[orderId]) return orderItemsCache[orderId];
      const path = `orders/${orderId}/items`;
      try {
        const snap = await getDocs(query(collection(db, 'orders', orderId, 'items'), limit(50)));
        const items: OrderItem[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            productId: String(data.productId || ''),
            title: String(data.title || ''),
            unitPriceFcfa: Number(data.unitPriceFcfa || 0),
            quantity: Number(data.quantity || 1),
            imageUrl:
              typeof data.imageUrl === 'string' ? data.imageUrl : undefined,
            visualVariant: data.visualVariant as OrderItem['visualVariant'],
          };
        });
        setOrderItemsCache((prev) => ({ ...prev, [orderId]: items }));
        return items;
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    },
    [orderItemsCache]
  );

  const placeOrder = useCallback(
    async (payload: CheckoutPayload): Promise<Order[]> => {
      const currentUser = auth.currentUser;
      if (!currentUser || cart.length === 0) return [];

      // Group cart items by storeId (ignoring any suspended store items)
      const byStore = new Map<
        string,
        {
          sellerOwnerId: string;
          sellerName: string;
          items: OrderItem[];
        }
      >();

      for (const ci of cart) {
        const prod = products.find((p) => p.id === ci.productId);
        if (!prod) continue;
        const qty = Math.min(ci.quantity, Math.max(1, prod.stock));
        const entry = byStore.get(prod.storeId) || {
          sellerOwnerId: prod.ownerId,
          sellerName: prod.sellerName,
          items: [],
        };
        entry.items.push({
          productId: prod.id,
          title: prod.title.slice(0, 140),
          unitPriceFcfa: prod.priceFcfa,
          quantity: qty,
          imageUrl: prod.imageUrl,
          visualVariant: prod.visualVariant,
        });
        byStore.set(prod.storeId, entry);
      }

      if (byStore.size === 0) return [];

      const totalSubtotalAll = Array.from(byStore.values()).reduce(
        (sum, g) =>
          sum + g.items.reduce((s, i) => s + i.unitPriceFcfa * i.quantity, 0),
        0
      );
      const sharedDeliveryFee = getDeliveryFeeFcfa(payload.city, totalSubtotalAll);
      const isPrepaid = payload.paymentMethod !== 'Paiement à la livraison';
      const nowIso = new Date().toISOString();

      const batch = writeBatch(db);
      const createdOrders: Order[] = [];
      let idx = 0;

      byStore.forEach((group, storeId) => {
        const subtotalFcfa = group.items.reduce(
          (sum, item) => sum + item.unitPriceFcfa * item.quantity,
          0
        );
        const deliveryFeeFcfa = idx === 0 ? sharedDeliveryFee : 0;
        const totalFcfa = subtotalFcfa + deliveryFeeFcfa;
        const commissionFcfa = Math.round(
          subtotalFcfa * marketplaceConfig.commissionRate
        );
        const netSellerFcfa = subtotalFcfa - commissionFcfa;
        const itemsCount = group.items.reduce((s, i) => s + i.quantity, 0);
        const itemsSummary = group.items
          .map((i) => `${i.quantity}x ${i.title}`)
          .join(', ')
          .slice(0, 1000);

        const orderId = `ord_${Date.now()}_${idx}`;
        const reference = `CMD-${String(Date.now()).slice(-6)}${idx}`;

        const orderDoc = {
          id: orderId,
          reference,
          storeId,
          sellerOwnerId: group.sellerOwnerId,
          sellerName: group.sellerName.slice(0, 80),
          buyerId: currentUser.uid,
          customerName: payload.customerName.trim().slice(0, 80),
          customerPhone: payload.customerPhone.trim().slice(0, 30),
          city: payload.city.slice(0, 60),
          district: payload.district.trim().slice(0, 120),
          itemsCount,
          itemsSummary,
          subtotalFcfa,
          deliveryFeeFcfa,
          totalFcfa,
          commissionFcfa,
          netSellerFcfa,
          paymentMethod: payload.paymentMethod,
          paymentStatus: isPrepaid ? ('encaisse' as const) : ('en_attente' as const),
          status: 'en_attente' as const,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };

        batch.set(doc(db, 'orders', orderId), orderDoc);

        group.items.forEach((item, itemIdx) => {
          const itemId = `item_${itemIdx}_${item.productId}`;
          const lineData: Record<string, unknown> = {
            productId: item.productId,
            title: item.title,
            unitPriceFcfa: item.unitPriceFcfa,
            quantity: item.quantity,
          };
          if (item.imageUrl && item.imageUrl.length <= 120000) {
            lineData.imageUrl = item.imageUrl;
          }
          if (item.visualVariant) {
            lineData.visualVariant = item.visualVariant;
          }
          batch.set(doc(db, 'orders', orderId, 'items', itemId), lineData);
        });

        if (isPrepaid) {
          const txId = `tx_${Date.now()}_${idx}`;
          batch.set(doc(db, 'transactions', txId), {
            id: txId,
            reference: `TRX-${String(Date.now()).slice(-5)}${idx}`,
            storeId,
            sellerOwnerId: group.sellerOwnerId,
            orderId,
            orderReference: reference,
            type: 'vente',
            label: `Séquestre commande ${reference} (net vendeur)`.slice(0, 200),
            channel: payload.paymentMethod,
            amountFcfa: netSellerFcfa,
            status: 'en_cours',
            createdAt: serverTimestamp(),
          });
        }

        createdOrders.push({
          ...orderDoc,
          items: group.items,
          createdAt: nowIso,
          updatedAt: nowIso,
        });
        idx += 1;
      });

      try {
        await batch.commit();
        setCart([]);
        return createdOrders;
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'orders');
      }
    },
    [cart, marketplaceConfig.commissionRate, products]
  );

  const createSeller = useCallback(
    async (input: {
      storeName: string;
      ownerName: string;
      city: string;
      wavePhone: string;
      orangeMoneyPhone: string;
      description: string;
      charterAccepted: boolean;
    }) => {
      const currentUser = auth.currentUser;
      if (!currentUser) return null;
      if (!input.charterAccepted) {
        throw new Error(
          'Vous devez accepter la charte anti-arnaque (produits propres et 100% neufs uniquement).'
        );
      }

      const storeId = `store_${Date.now()}`;
      const cleanStoreName = input.storeName.trim().slice(0, 80);
      const cleanCity = input.city.slice(0, 60);
      const cleanDesc = input.description.trim().slice(0, 500);
      const cleanOwnerName = input.ownerName.trim().slice(0, 80);
      const cleanWave = input.wavePhone.trim().slice(0, 30);
      const cleanOm = input.orangeMoneyPhone.trim().slice(0, 30);

      const batch = writeBatch(db);

      batch.set(doc(db, 'stores', storeId), {
        id: storeId,
        ownerId: currentUser.uid,
        storeName: cleanStoreName,
        city: cleanCity,
        description: cleanDesc,
        charterAccepted: true,
        charterAcceptedAt: serverTimestamp(),
        verificationStatus: 'en_verification',
        createdAt: serverTimestamp(),
      });

      batch.set(doc(db, 'stores', storeId, 'private', 'payoutInfo'), {
        ownerId: currentUser.uid,
        ownerName: cleanOwnerName,
        wavePhone: cleanWave,
        orangeMoneyPhone: cleanOm,
        updatedAt: serverTimestamp(),
      });

      try {
        await batch.commit();
        const newStoreProfile: SellerProfile = {
          id: storeId,
          ownerId: currentUser.uid,
          storeName: cleanStoreName,
          ownerName: cleanOwnerName,
          city: cleanCity,
          wavePhone: cleanWave,
          orangeMoneyPhone: cleanOm,
          description: cleanDesc,
          charterAccepted: true,
          verificationStatus: 'en_verification',
          createdAt: new Date().toISOString(),
        };
        setMyOwnedStores((prev) =>
          prev.some((s) => s.id === storeId) ? prev : [newStoreProfile, ...prev]
        );
        setPrivatePayoutMap((prev) => ({
          ...prev,
          [storeId]: {
            ownerName: cleanOwnerName,
            wavePhone: cleanWave,
            orangeMoneyPhone: cleanOm,
          },
        }));
        setActiveSellerId(storeId);
        return storeId;
      } catch (error) {
        console.error('Store creation failed:', error);
        const err = error as { code?: string; message?: string };
        if (err.code === 'permission-denied') {
          throw new Error(
            "Autorisation refusée : vérifiez que votre compte Google possède une adresse e-mail vérifiée et que la charte anti-arnaque est cochée."
          );
        }
        throw new Error(
          'Impossible de créer la boutique pour le moment. Vérifiez votre connexion internet et réessayez.'
        );
      }
    },
    []
  );

  const updateSellerProfile = useCallback(
    async (patch: Partial<SellerProfile>) => {
      const currentUser = auth.currentUser;
      if (!currentUser || !activeSeller) return;

      const batch = writeBatch(db);
      const nextStoreName = (patch.storeName ?? activeSeller.storeName)
        .trim()
        .slice(0, 80);
      const nextCity = (patch.city ?? activeSeller.city).slice(0, 60);
      const nextDesc = (patch.description ?? activeSeller.description)
        .trim()
        .slice(0, 500);

      batch.update(doc(db, 'stores', activeSeller.id), {
        storeName: nextStoreName,
        city: nextCity,
        description: nextDesc,
      });

      const nextOwnerName = (patch.ownerName ?? activeSeller.ownerName)
        .trim()
        .slice(0, 80);
      const nextWave = (patch.wavePhone ?? activeSeller.wavePhone)
        .trim()
        .slice(0, 30);
      const nextOm = (patch.orangeMoneyPhone ?? activeSeller.orangeMoneyPhone)
        .trim()
        .slice(0, 30);

      batch.update(doc(db, 'stores', activeSeller.id, 'private', 'payoutInfo'), {
        ownerName: nextOwnerName || 'Vendeur',
        wavePhone: nextWave,
        orangeMoneyPhone: nextOm,
        updatedAt: serverTimestamp(),
      });

      try {
        await batch.commit();
        setPrivatePayoutMap((prev) => ({
          ...prev,
          [activeSeller.id]: {
            ownerName: nextOwnerName || 'Vendeur',
            wavePhone: nextWave,
            orangeMoneyPhone: nextOm,
          },
        }));
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.UPDATE,
          `stores/${activeSeller.id}`
        );
      }
    },
    [activeSeller]
  );

  const addProduct = useCallback(
    async (
      input: Omit<
        Product,
        'id' | 'salesCount' | 'createdAt' | 'storeId' | 'ownerId' | 'sellerName'
      >
    ) => {
      const currentUser = auth.currentUser;
      if (!currentUser || !activeSeller) return null;

      if (activeSeller.verificationStatus === 'suspendu') {
        throw new Error(
          'Votre boutique est actuellement suspendue pour contrôle anti-arnaque et ne peut plus publier de produits.'
        );
      }
      if (input.condition !== 'neuf' || !input.isNewUnused || !input.isOwnProduct) {
        throw new Error(
          'Seuls vos propres articles 100% neufs et jamais utilisés peuvent être mis en vente.'
        );
      }

      const productId = `prod_${Date.now()}`;
      const payload: Record<string, unknown> = {
        id: productId,
        sku: (input.sku.trim() || `SM-${Math.floor(100 + Math.random() * 899)}`).slice(0, 40),
        title: input.title.trim().slice(0, 140),
        category: input.category,
        priceFcfa: Math.max(100, Math.round(input.priceFcfa)),
        stock: Math.max(0, Math.round(input.stock)),
        storeId: activeSeller.id,
        ownerId: currentUser.uid,
        sellerName: activeSeller.storeName.slice(0, 80),
        city: (input.city.trim() || activeSeller.city).slice(0, 60),
        description: input.description.trim().slice(0, 1200),
        condition: 'neuf',
        isNewUnused: true,
        isOwnProduct: true,
        active: input.active,
        salesCount: 0,
        createdAt: serverTimestamp(),
      };

      if (input.subCategory && input.subCategory.trim()) {
        payload.subCategory = input.subCategory.trim().slice(0, 60);
      }
      if (input.targetAudience) {
        payload.targetAudience = input.targetAudience;
      }
      if (input.sizes && input.sizes.trim()) {
        payload.sizes = input.sizes.trim().slice(0, 60);
      }
      if (input.brandOrOrigin && input.brandOrOrigin.trim()) {
        payload.brandOrOrigin = input.brandOrOrigin.trim().slice(0, 80);
      }
      if (
        typeof input.compareAtFcfa === 'number' &&
        input.compareAtFcfa > input.priceFcfa
      ) {
        payload.compareAtFcfa = Math.round(input.compareAtFcfa);
      }
      if (input.imageUrl && input.imageUrl.length <= 120000) {
        payload.imageUrl = input.imageUrl;
      }
      if (input.visualVariant) {
        payload.visualVariant = input.visualVariant;
      }

      try {
        await setDoc(doc(db, 'products', productId), payload);
        return productId;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `products/${productId}`);
      }
    },
    [activeSeller]
  );

  const updateProduct = useCallback(async (id: string, patch: Partial<Product>) => {
    const updateData: Record<string, unknown> = {};
    if (patch.sku !== undefined) updateData.sku = patch.sku.trim().slice(0, 40);
    if (patch.title !== undefined) updateData.title = patch.title.trim().slice(0, 140);
    if (patch.category !== undefined) updateData.category = patch.category;
    if ('subCategory' in patch) {
      updateData.subCategory =
        patch.subCategory && patch.subCategory.trim()
          ? patch.subCategory.trim().slice(0, 60)
          : deleteField();
    }
    if ('targetAudience' in patch) {
      updateData.targetAudience = patch.targetAudience
        ? patch.targetAudience
        : deleteField();
    }
    if ('sizes' in patch) {
      updateData.sizes =
        patch.sizes && patch.sizes.trim()
          ? patch.sizes.trim().slice(0, 60)
          : deleteField();
    }
    if (patch.priceFcfa !== undefined)
      updateData.priceFcfa = Math.max(100, Math.round(patch.priceFcfa));
    if ('compareAtFcfa' in patch) {
      updateData.compareAtFcfa =
        typeof patch.compareAtFcfa === 'number' && patch.compareAtFcfa > 0
          ? Math.round(patch.compareAtFcfa)
          : deleteField();
    }
    if (patch.stock !== undefined)
      updateData.stock = Math.max(0, Math.round(patch.stock));
    if (patch.city !== undefined) updateData.city = patch.city.trim().slice(0, 60);
    if (patch.description !== undefined)
      updateData.description = patch.description.trim().slice(0, 1200);
    if ('brandOrOrigin' in patch) {
      updateData.brandOrOrigin =
        patch.brandOrOrigin && patch.brandOrOrigin.trim()
          ? patch.brandOrOrigin.trim().slice(0, 80)
          : deleteField();
    }
    if ('imageUrl' in patch) {
      updateData.imageUrl =
        patch.imageUrl && patch.imageUrl.length <= 120000
          ? patch.imageUrl
          : deleteField();
    }
    if ('visualVariant' in patch) {
      updateData.visualVariant = patch.visualVariant
        ? patch.visualVariant
        : deleteField();
    }
    if (patch.active !== undefined) updateData.active = patch.active;

    // Enforce strict new & seller-owned attestation when editing fields
    if (Object.keys(updateData).some((k) => k !== 'active')) {
      updateData.condition = 'neuf';
      updateData.isNewUnused = true;
      updateData.isOwnProduct = true;
    }

    if (Object.keys(updateData).length === 0) return;

    try {
      await updateDoc(doc(db, 'products', id), updateData);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `products/${id}`);
    }
  }, []);

  const deleteProduct = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'products', id));
      setCart((prev) => prev.filter((item) => item.productId !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
    }
  }, []);

  const submitScamReport = useCallback(
    async (input: {
      product: Product;
      reason: AntiScamReportReason;
      details: string;
    }) => {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error('Connectez-vous avec Google pour envoyer un signalement.');
      }
      const cleanDetails = input.details.trim().slice(0, 500);
      if (cleanDetails.length < 5) {
        throw new Error('Décrivez brièvement le problème (au moins 5 caractères).');
      }
      const reportId = `rep_${Date.now()}`;
      try {
        await setDoc(doc(db, 'reports', reportId), {
          id: reportId,
          reporterId: currentUser.uid,
          productId: input.product.id,
          productTitle: input.product.title.slice(0, 140),
          storeId: input.product.storeId,
          sellerName: input.product.sellerName.slice(0, 80),
          reason: input.reason,
          details: cleanDetails,
          status: 'ouvert',
          createdAt: serverTimestamp(),
        });
        return reportId;
      } catch (error) {
        console.error('Report submission failed:', error);
        throw new Error(
          "Impossible d'enregistrer le signalement pour le moment. Réessayez."
        );
      }
    },
    []
  );

  const updateStoreVerification = useCallback(
    async (storeId: string, status: StoreVerificationStatus) => {
      if (!isAdmin) return;
      try {
        await updateDoc(doc(db, 'stores', storeId), {
          verificationStatus: status,
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `stores/${storeId}`);
      }
    },
    [isAdmin]
  );

  const updateReportStatus = useCallback(
    async (reportId: string, status: AntiScamReportStatus) => {
      if (!isAdmin) return;
      try {
        await updateDoc(doc(db, 'reports', reportId), {
          status,
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `reports/${reportId}`);
      }
    },
    [isAdmin]
  );

  const advanceOrderStatus = useCallback(
    async (orderId: string, nextStatus: OrderStatus) => {
      const target = sellerOrders.find((o) => o.id === orderId);
      if (!target || target.status === nextStatus) return;

      let nextPaymentStatus = target.paymentStatus;
      if (nextStatus === 'livree') {
        nextPaymentStatus = 'encaisse';
      } else if (nextStatus === 'annulee') {
        nextPaymentStatus =
          target.paymentStatus === 'encaisse' ? 'rembourse' : 'en_attente';
      }

      const batch = writeBatch(db);
      batch.update(doc(db, 'orders', orderId), {
        status: nextStatus,
        paymentStatus: nextPaymentStatus,
        updatedAt: serverTimestamp(),
      });

      if (nextStatus === 'livree') {
        const existingTx = sellerTransactions.find(
          (t) => t.orderId === orderId && t.type === 'vente'
        );
        if (existingTx && existingTx.status === 'en_cours') {
          batch.update(doc(db, 'transactions', existingTx.id), {
            status: 'valide',
            label: `Libération fonds commande ${target.reference}`.slice(0, 200),
            createdAt: serverTimestamp(),
          });
        } else if (!existingTx) {
          const txId = `tx_${Date.now()}`;
          batch.set(doc(db, 'transactions', txId), {
            id: txId,
            reference: `TRX-${String(Date.now()).slice(-5)}`,
            storeId: target.storeId,
            sellerOwnerId: target.sellerOwnerId,
            orderId: target.id,
            orderReference: target.reference,
            type: 'vente',
            label: `Encaissement livraison ${target.reference} (net vendeur)`.slice(
              0,
              200
            ),
            channel: target.paymentMethod,
            amountFcfa: target.netSellerFcfa,
            status: 'valide',
            createdAt: serverTimestamp(),
          });
        }

        // Decrement seller product stock and increment salesCount on delivery
        const items = await loadOrderItems(orderId);
        if (items) {
          for (const item of items) {
            const prod = myProducts.find((p) => p.id === item.productId);
            if (prod) {
              batch.update(doc(db, 'products', prod.id), {
                stock: Math.max(0, prod.stock - item.quantity),
                salesCount: prod.salesCount + item.quantity,
              });
            }
          }
        }
      }

      if (nextStatus === 'annulee') {
        const pendingTx = sellerTransactions.find(
          (t) => t.orderId === orderId && t.status === 'en_cours'
        );
        if (pendingTx) {
          batch.delete(doc(db, 'transactions', pendingTx.id));
        }
      }

      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
      }
    },
    [loadOrderItems, myProducts, sellerOrders, sellerTransactions]
  );

  const financialSummary = useMemo(() => {
    const validSales = activeStoreTransactions
      .filter((t) => t.type === 'vente' && t.status === 'valide')
      .reduce((sum, t) => sum + t.amountFcfa, 0);

    const withdrawals = activeStoreTransactions
      .filter((t) => t.type === 'retrait')
      .reduce((sum, t) => sum + Math.abs(t.amountFcfa), 0);

    const pendingRelease = activeStoreTransactions
      .filter((t) => t.type === 'vente' && t.status === 'en_cours')
      .reduce((sum, t) => sum + t.amountFcfa, 0);

    const codPending = activeStoreOrders
      .filter(
        (o) =>
          o.paymentMethod === 'Paiement à la livraison' &&
          o.status !== 'livree' &&
          o.status !== 'annulee'
      )
      .reduce((sum, o) => sum + o.netSellerFcfa, 0);

    const grossRevenue = activeStoreOrders
      .filter((o) => o.status !== 'annulee')
      .reduce((sum, o) => sum + o.totalFcfa, 0);

    const availableBalance = Math.max(0, validSales - withdrawals);

    return {
      grossRevenue,
      availableBalance,
      pendingRelease: pendingRelease + codPending,
      totalWithdrawn: withdrawals,
    };
  }, [activeStoreOrders, activeStoreTransactions]);

  const requestPayout = useCallback(
    async (
      amountFcfa: number,
      channel: 'Wave' | 'Orange Money' | 'Virement bancaire',
      destination: string
    ) => {
      const currentUser = auth.currentUser;
      if (
        !currentUser ||
        !activeSeller ||
        activeSeller.verificationStatus === 'suspendu' ||
        amountFcfa <= 0 ||
        amountFcfa > financialSummary.availableBalance
      ) {
        return false;
      }

      const txId = `tx_${Date.now()}`;
      try {
        await setDoc(doc(db, 'transactions', txId), {
          id: txId,
          reference: `VIR-${String(Date.now()).slice(-5)}`,
          storeId: activeSeller.id,
          sellerOwnerId: currentUser.uid,
          type: 'retrait',
          label: `Virement vers ${channel} (${destination})`.slice(0, 200),
          channel,
          amountFcfa: -Math.round(amountFcfa),
          status: 'valide',
          createdAt: serverTimestamp(),
        });
        return true;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `transactions/${txId}`);
      }
    },
    [activeSeller, financialSummary.availableBalance]
  );

  const updateMarketplaceConfig = useCallback(
    async (patch: Partial<MarketplaceConfig>) => {
      const next: MarketplaceConfig = {
        ...marketplaceConfig,
        ...patch,
      };
      try {
        await setDoc(doc(db, 'marketplaceConfig', 'main'), {
          appName: next.appName.trim().slice(0, 60),
          heroHeadline: next.heroHeadline.trim().slice(0, 140),
          heroSubheadline: next.heroSubheadline.trim().slice(0, 320),
          accentTheme: next.accentTheme,
          commissionRate: next.commissionRate,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          'marketplaceConfig/main'
        );
      }
    },
    [marketplaceConfig]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  return {
    authReady,
    user,
    authError,
    isAdmin,
    loadingPublic,
    signInWithGoogle,
    signOutUser,
    marketplaceConfig,
    sellers: publicStores,
    myStores,
    activeSeller,
    setActiveSellerId,
    products,
    allPublicProducts: publicProducts,
    sellerProducts: activeStoreProducts,
    sellerOrders: activeStoreOrders,
    sellerTransactions: activeStoreTransactions,
    adminReports,
    cart,
    cartCount,
    financialSummary,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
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
  };
}
