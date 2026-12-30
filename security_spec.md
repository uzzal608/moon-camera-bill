# Security Specification — সিসিটিভি বিলবুক

## 1. Data Invariants
1. Every document lives under `/users/{userId}/...` and strictly enforces `request.auth.uid == userId`, `request.auth.token.email_verified == true`, and `data.ownerId == request.auth.uid`.
2. Company profile documents are restricted to document ID `'company'` (contains business PII: phone, email, address).
3. All `VoucherItem` records live in the subcollection `/users/{userId}/vouchers/{voucherId}/items/{itemId}` and require their parent voucher to exist (`exists(...) || existsAfter(...)` on create) and belong to `request.auth.uid`.
4. All numeric amounts (`unitPrice`, `quantity`, `subtotal`, `installationCharge`, `discountAmount`, `grandTotal`, `paidAmount`, `dueAmount`) are non-negative bounded numbers (`quantity > 0`).
5. Immutable fields (`ownerId`, `createdAt`) cannot be modified after creation. Server timestamp checks (`request.time`) enforce `createdAt == request.time` on create and `updatedAt == request.time` on create/update.
6. Strict `hasAll` and `hasOnly` key allowlists prevent shadow fields on every collection.
7. All `allow list` queries evaluate `request.auth.uid == userId && resource.data.ownerId == request.auth.uid` directly without delegating filtering to the client.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Cross-user read**: Authenticated user `uid_B` attempts `get` on `/users/uid_A/vouchers/v1`.
2. **Cross-user list**: Authenticated user `uid_B` attempts `list` on `/users/uid_A/vouchers`.
3. **Unverified email write**: Authenticated user with `email_verified: false` attempts to create `/users/uid_A/vouchers/v1`.
4. **Owner spoofing**: Authenticated user `uid_A` creates a voucher under `/users/uid_A/vouchers/v1` with `ownerId: "uid_B"`.
5. **Shadow field injection**: User creates a voucher with an extra undocumented field `isAdmin: true`.
6. **Profile ID poisoning**: User writes to `/users/uid_A/profile/other` instead of `/users/uid_A/profile/company`.
7. **Invalid document ID poisoning**: User creates `/users/uid_A/catalog/bad$id%20with!chars` or a 200-character ID.
8. **Negative money / zero quantity tampering**: User creates a voucher item with `quantity: -2` or `unitPrice: -500`.
9. **Client timestamp forgery**: User creates a voucher with `createdAt: "2020-01-01T00:00:00Z"` instead of `serverTimestamp()`.
10. **Immutable owner mutation**: User updates an existing voucher changing `ownerId` from `uid_A` to `uid_B`.
11. **Oversized description (Denial of Wallet)**: User inserts a 5,000-character string into `customerName` or `description`.
12. **Orphaned voucher item**: User creates `/users/uid_A/vouchers/nonexistent_v/items/i1` with no parent voucher.
