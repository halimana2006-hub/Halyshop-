# Security Specification — Multi-Seller Shopping App

## 1. Data Invariants
1. **Marketplace Config (`marketplaceConfig/main`)**: Readable publicly; writable only by verified marketplace admin (`halimana2006@gmail.com` with `email_verified == true` or `admins/{uid}`).
2. **Store Ownership & PII Split (`stores/{storeId}` & `stores/{storeId}/private/payoutInfo`)**:
   - Public store document holds only non-PII (`storeName`, `city`, `description`, `ownerId`).
   - Private payout details (`ownerName`, `wavePhone`, `orangeMoneyPhone`) are isolated in `stores/{storeId}/private/payoutInfo` and readable/writable only by `ownerId == request.auth.uid` or admin.
3. **Product Ownership (`products/{productId}`)**:
   - A product cannot be created unless `storeId` exists and belongs to `request.auth.uid`.
   - Inactive products (`active == false`) cannot be listed by other users.
4. **Order Integrity & Terminal Locking (`orders/{orderId}` & `orders/{orderId}/items/{itemId}`)**:
   - An order must originate with `buyerId == request.auth.uid`, `status == 'en_attente'`, and valid `sellerOwnerId` matching the parent `stores/{storeId}.ownerId`.
   - Order line items live in `/orders/{orderId}/items/{itemId}` and are governed by the Master Gate `get(/databases/$(database)/documents/orders/$(orderId))`.
   - Orders in terminal states (`livree`, `annulee`) cannot be modified by non-admins.
5. **Financial Ledger (`transactions/{transactionId}`)**:
   - Sellers can only read/list transactions where `sellerOwnerId == request.auth.uid`.
   - Seller withdrawals (`type == 'retrait'`) must have negative `amountFcfa` and belong to a verified store owned by `request.auth.uid`.
   - Sale transactions (`type == 'vente'`) require atomic existence (`existsAfter` / `exists`) of the referenced order.

## 2. The "Dirty Dozen" Attack Payloads (Expected: `PERMISSION_DENIED`)
1. Unauthenticated write to `marketplaceConfig/main`.
2. Non-admin modifying `commissionRate` in `marketplaceConfig/main`.
3. Spoofed `ownerId` when creating `stores/store_spoof` (`ownerId != request.auth.uid`).
4. Reading `stores/{storeId}/private/payoutInfo` as another authenticated user (`uid != ownerId`).
5. Creating a `products/{productId}` with a ghost field `isFeaturedVerified: true`.
6. Creating a `products/{productId}` referencing another seller's `storeId`.
7. Updating another seller's product price or stock (`uid != existing().ownerId`).
8. Querying `orders` with blanket `list` without filtering by `buyerId` or `sellerOwnerId`.
9. Buyer creating an order directly with `status: 'livree'` or forged `createdAt`.
10. Seller updating an already `livree` or `annulee` order back to `en_attente`.
11. Injecting a 2KB oversized string into `{productId}` path variable.
12. Creating a `retrait` transaction with a positive `amountFcfa` or for someone else's `sellerOwnerId`.
