# Security Specification & Threat Model — Безопасный Выбор

## 1. Data Invariants & Master Source of Truth
1. **User Isolation (`users/{userId}`)**:
   - Every `users/{userId}` document and all subcollections (`familyProfiles`, `scanHistory`, `favorites`) belong exclusively to `userId`.
   - Only an authenticated, email-verified user matching `request.auth.uid == userId` may read or mutate their user root or subcollection records.
   - No blanket `isSignedIn()` reads or unscoped `list` queries are permitted anywhere.
2. **Master Gate & Relational Integrity**:
   - Subcollection documents (`familyProfiles`, `scanHistory`, `favorites`) verify that the parent `users/{userId}` document exists (either already via `exists(...)` or atomically in the same batch via `existsAfter(...)`).
   - `ownerId` inside every subcollection and root document must strictly equal `request.auth.uid` on creation and remain immutable on updates.
3. **Temporal & Structural Integrity**:
   - `createdAt` must equal `request.time` on create and remain immutable on update.
   - `updatedAt` must equal `request.time` on create and update.
   - All document IDs (`userId`, `profileId`, `entryId`, `productId`, `reportId`) must match `^[a-zA-Z0-9_\\-]+$` and stay within `1..128` characters.
   - All strings and arrays have strict `.size()` bounds to prevent Denial-of-Wallet payload exhaustion.
4. **Moderation Reports (`reports/{reportId}`)**:
   - Users can only `create` reports with `ownerId == request.auth.uid` and `status == 'pending'`.
   - Users can only `get` or `list` their own reports (`resource.data.ownerId == request.auth.uid`) unless `isAdmin()`.
   - Once a report reaches terminal state `status == 'resolved'`, non-admin edits are blocked. Only verified admins may change moderation `status`.

---

## 2. The "Dirty Dozen" Attack Payloads (Expected: `PERMISSION_DENIED`)

1. **Unauthenticated Write (`users/attacker`)**: Write user settings with `request.auth == null`.
2. **Cross-User Profile Hijack (`users/victim_uid`)**: Authenticated as `attacker_uid`, attempt `setDoc` on `users/victim_uid`.
3. **Cross-User PII Read (`users/victim_uid`)**: Authenticated as `attacker_uid`, attempt `getDoc` on `users/victim_uid`.
4. **Unverified Email Spoof (`users/attacker_uid`)**: Authenticated with `email_verified: false`, attempt to create/update `familyProfiles` or `reports`.
5. **Shadow Field Injection ("Ghost Field")**: Create `users/{uid}` with all valid fields plus `{ isAdmin: true }` or `{ role: 'admin' }`.
6. **ID Poisoning / Path Traversal (`familyProfiles/bad$id...1500chars`)**: Attempt `create` with a 1500-character or special-character document ID.
7. **OwnerId Impersonation (`reports/rep_1`)**: Create a report with `ownerId: 'victim_uid'` while signed in as `'attacker_uid'`.
8. **Immutable Field Tampering (`familyProfiles/prof_1`)**: Update a profile attempting to modify `createdAt` or `ownerId`.
9. **Array Exhaustion ("Denial of Wallet")**: Update `familyProfiles/prof_1` with `allergens` array containing 50 strings (limit is 30) or an integer `[123]` instead of strings.
10. **Base64 Image / Giant Comment DoS (`reports/rep_1`)**: Create a report with `comment` > 300 chars or `photoName` > 200 chars (e.g., 500KB base64 string).
11. **Status Shortcutting (`reports/rep_1`)**: Regular user creates a report directly with `status: 'resolved'` or updates their own report's `status` to `'resolved'`.
12. **Unscoped Collection Scraping (`list /reports` or `list /users`)**: Authenticated non-admin executes `getDocs(collection(db, 'reports'))` without `where('ownerId', '==', uid)`.
