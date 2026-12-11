# Security Specification — Halyshop Anti-Scam Marketplace

## 1. Data Invariants
1. **Marketplace Config (`marketplaceConfig/main`)**: Readable publicly; writable only by verified marketplace admin (`halimana2006@gmail.com` with `email_verified == true` or `admins/{uid}`).
2. **Store Ownership, Anti-Scam Charter & Verification (`stores/{storeId}` & `stores/{storeId}/private/payoutInfo`)**:
   - Public store document holds only non-PII (`storeName`, `city`, `description`, `ownerId`, `charterAccepted`, `charterAcceptedAt`, `verificationStatus`).
   - Creating a new store requires `charterAccepted == true`, `charterAcceptedAt == request.time`, and `verificationStatus == 'en_verification'` (sellers cannot self-verify or bypass the charter).
   - Only `isAdmin()` can modify `verificationStatus` (`'en_verification'`, `'verifie'`, `'suspendu'`).
   - Private payout details (`ownerName`, `wavePhone`, `orangeMoneyPhone`) remain isolated in `stores/{storeId}/private/payoutInfo` and are readable/writable only by `ownerId == request.auth.uid` or admin.
3. **Strict Brand-New & Seller-Owned Products (`products/{productId}`)**:
   - A product cannot be created unless `storeId` exists, belongs to `request.auth.uid`, AND the store's `verificationStatus != 'suspendu'`.
   - Every newly created product MUST strictly satisfy `condition == 'neuf'`, `isNewUnused == true`, and `isOwnProduct == true`. Used/second-hand items (`'occasion'`) are rejected at the Firestore rule level.
   - Suspended stores cannot publish, edit, or reactivate products.
   - Inactive products (`active == false`) cannot be listed by other users.
4. **Order Integrity, Escrow Protection & Terminal Locking (`orders/{orderId}` & `orders/{orderId}/items/{itemId}`)**:
   - An order must originate with `buyerId == request.auth.uid`, `status == 'en_attente'`, valid `sellerOwnerId` matching the parent `stores/{storeId}.ownerId`, and the store must not be `'suspendu'`.
   - Order line items live in `/orders/{orderId}/items/{itemId}` and are governed by the Master Gate `get(/databases/$(database)/documents/orders/$(orderId))`.
   - Orders in terminal states (`livree`, `annulee`) cannot be modified by non-admins.
5. **Financial Ledger & Escrow Release (`transactions/{transactionId}`)**:
   - Sellers can only read/list transactions where `sellerOwnerId == request.auth.uid`.
   - Prepaid orders generate `'vente'` entries with `status: 'en_cours'` (held in escrow) until the seller completes delivery (`en_attente -> en_preparation -> expediee -> livree`).
   - Seller withdrawals (`type == 'retrait'`) must have negative `amountFcfa` and belong to a verified store owned by `request.auth.uid`.
6. **Customer Anti-Scam Reporting (`reports/{reportId}`)**:
   - Verified buyers can submit scam or used-item reports referencing an existing product (`reporterId == request.auth.uid`, `status == 'ouvert'`, `createdAt == request.time`).
   - Reports are private: only the reporter (`reporterId == request.auth.uid`) or `isAdmin()` can read them; only `isAdmin()` can update status (`'ouvert'`, `'examine'`, `'action_prise'`) or delete them.

## 2. Adversarial Attack Payloads (Expected: `PERMISSION_DENIED`)
1. Unauthenticated write to `marketplaceConfig/main`.
2. Non-admin modifying `commissionRate` in `marketplaceConfig/main`.
3. Spoofed `ownerId` or self-assigned `verificationStatus: 'verifie'` when creating `stores/store_spoof`.
4. Reading `stores/{storeId}/private/payoutInfo` as another authenticated user (`uid != ownerId`).
5. Creating a `products/{productId}` with a ghost field `isFeaturedVerified: true`.
6. Creating a `products/{productId}` referencing another seller's `storeId` or belonging to a `suspendu` store.
7. Creating a `products/{productId}` with `condition: 'occasion'` or `isNewUnused: false` or `isOwnProduct: false`.
8. Updating another seller's product price or stock (`uid != existing().ownerId`).
9. Querying `orders` with blanket `list` without filtering by `buyerId` or `sellerOwnerId`.
10. Buyer creating an order directly with `status: 'livree'` or against a `suspendu` store.
11. Seller updating an already `livree` or `annulee` order back to `en_attente`.
12. Creating a `retrait` transaction with a positive `amountFcfa` or for someone else's `sellerOwnerId`.
13. Seller reading or updating a customer anti-scam report in `reports/{reportId}` filed against their store.
