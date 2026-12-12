# U Mart Security Specification

## 1. Data Invariants
1. Every document ID across `products`, `orders`, `orderTracking`, `phoneIndex`, and `settings` must pass `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
2. `products/{productId}` is publicly readable (`get` and `list`), while `create`, `update`, and `delete` are strictly restricted to verified admin (`request.auth.token.email == 'tayebkjl@gmail.com' && request.auth.token.email_verified == true`).
3. `orders/{orderId}` contains customer PII (`customerName`, `phone`, `address`, `trxId`). Public `get` and `list` are strictly denied (`isAdmin()` only). Public `create` is allowed only when:
   - The payload satisfies `isValidOrder(incoming())` (including `status == 'Pending'`, `stockDeducted == false`, `createdAt == request.time`, `updatedAt == request.time`, bounded `items` array `1..30`).
   - An atomic `orderTracking/{orderId}` document is written in the same batch (`existsAfter` / `getAfter` verified).
4. `orderTracking/{orderId}` contains zero PII. Public `get` is permitted by exact `orderId`, while `list` is restricted to `isAdmin()`.
5. `phoneIndex/{phoneHash}` stores only SHA-256 hex-keyed `orderIds` (max 25). Public `list` is denied; `get` is allowed only by exact 64-char hex `phoneHash`; `create`/`update` is bounded and appends without erasing existing IDs for non-admins.
6. `settings/{settingId}` (`store`) is publicly readable via `get`; writes require `isAdmin()`.
7. All `createdAt` / `updatedAt` timestamps must match `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unverified Admin Email Spoof**: Auth token has `email: "tayebkjl@gmail.com"` with `email_verified: false` attempting `products` write -> `PERMISSION_DENIED`.
2. **Non-Admin Authenticated User**: Auth token has `email: "other@gmail.com"` attempting `orders` list or `products` create -> `PERMISSION_DENIED`.
3. **Public PII Scraping**: Unauthenticated client attempting `list` or `get` on `orders` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection on Order**: Public `orders` create includes extra field `isPaidByAdmin: true` -> `PERMISSION_DENIED`.
5. **Status Skipping on Order Create**: Public `orders` create sets `status: "Delivered"` instead of `"Pending"` -> `PERMISSION_DENIED`.
6. **Non-Atomic Orphan Order**: Public `orders` create without creating `orderTracking/{orderId}` in the same batch -> `PERMISSION_DENIED`.
7. **Timestamp Forgery**: Client sends past ISO string or fake timestamp for `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
8. **ID Poisoning**: Document ID with slashes, spaces, or >128 chars (`../admin/hack`) -> `PERMISSION_DENIED`.
9. **Unbounded Array / Payload Exhaustion**: `orders` create with >30 items or `address` >400 chars -> `PERMISSION_DENIED`.
10. **Stock Manipulation by Non-Admin**: Unauthenticated or non-admin user attempting `products` update to set `price: 1` -> `PERMISSION_DENIED`.
11. **Public Scraping of Phone Index**: Unauthenticated user attempting `list` on `phoneIndex` -> `PERMISSION_DENIED`.
12. **PII Leak in Public Tracking**: Public `orderTracking` create attempting to inject `phone` or `address` field -> `PERMISSION_DENIED`.
