/**
 * Security Rule Verification Harness for U Mart ("Dirty Dozen" Payloads)
 * Documents the expected ALLOW / PERMISSION_DENIED outcomes against firestore.rules.
 */

export const DIRTY_DOZEN_CASES = [
  {
    name: '1. Unverified Admin Email Spoof',
    auth: { uid: 'spoof-uid', token: { email: 'tayebkjl@gmail.com', email_verified: false } },
    operation: 'create',
    path: 'products/prod_1',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Non-Admin Authenticated User on Admin Route',
    auth: { uid: 'buyer-uid', token: { email: 'buyer@gmail.com', email_verified: true } },
    operation: 'list',
    path: 'orders',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Public PII Scraping on Orders',
    auth: null,
    operation: 'get',
    path: 'orders/UM-100001',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Shadow Field Injection on Order Create',
    auth: null,
    operation: 'create',
    path: 'orders/UM-100002',
    payload: { orderId: 'UM-100002', isVerifiedByAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Status Skipping on Order Create',
    auth: null,
    operation: 'create',
    path: 'orders/UM-100003',
    payload: { orderId: 'UM-100003', status: 'Delivered' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Non-Atomic Orphan Order Create (missing orderTracking)',
    auth: null,
    operation: 'create',
    path: 'orders/UM-100004',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Timestamp Forgery on Product Create',
    auth: { uid: 'admin-uid', token: { email: 'tayebkjl@gmail.com', email_verified: true } },
    operation: 'create',
    path: 'products/prod_2',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. ID Poisoning on Product Path',
    auth: { uid: 'admin-uid', token: { email: 'tayebkjl@gmail.com', email_verified: true } },
    operation: 'create',
    path: 'products/invalid$id',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Unbounded Payload Exhaustion on Order Items',
    auth: null,
    operation: 'create',
    path: 'orders/UM-100005',
    payload: { itemsCount: 35 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Price Manipulation by Public Buyer',
    auth: null,
    operation: 'update',
    path: 'products/prod_1',
    payload: { price: 1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Public List Scraping on Phone Index',
    auth: null,
    operation: 'list',
    path: 'phoneIndex',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. PII Injection on Public Order Tracking',
    auth: null,
    operation: 'create',
    path: 'orderTracking/UM-100006',
    payload: { phone: '01712558802', address: 'Rajshahi' },
    expected: 'PERMISSION_DENIED',
  },
];
