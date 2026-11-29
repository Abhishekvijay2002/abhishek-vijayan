# Firestore Security Specification

## Data Invariants
1. Only an authenticated, email-verified admin (`bhshkvijayan@gmail.com` or UID in `/admins`) can create, update, or delete `/site_config`, `/sections`, `/projects`, `/skills`, or `/timeline`.
2. Public visitors can only `get` `/site_config/main`, `get`/`list` visible items (`visible == true`) in `/sections`, `/projects`, `/skills`, and `/timeline`, and `create` valid `/messages` with `status == 'new'` and `createdAt == request.time`.
3. Visitor PII in `/messages` (`name`, `email`, `message`) is strictly isolated: only `isAdmin()` may `get`, `list`, `update`, or `delete` `/messages`.
4. `/admins` is read-restricted and immutable from client SDKs to prevent privilege escalation.
5. Every write enforces strict allowlisted keys (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update), bounded string/array lengths, valid document ID regex, and server `request.time` timestamps.

## Adversarial Payloads ("Dirty Dozen")
1. **Unauthenticated Project Create**: Anonymous user attempts `setDoc(doc(db, 'projects', 'p1'), validProject)` -> `PERMISSION_DENIED`.
2. **Non-Admin Signed-In Config Update**: Non-admin Google user attempts `updateDoc(doc(db, 'site_config', 'main'), { name: 'Hacked' })` -> `PERMISSION_DENIED`.
3. **Spoofed Unverified Admin Email**: User with unverified email token (`email_verified: false`) attempts admin write -> `PERMISSION_DENIED`.
4. **Self-Assigned Admin Document**: Signed-in non-admin attempts `setDoc(doc(db, 'admins', uid), { role: 'admin' })` -> `PERMISSION_DENIED`.
5. **PII Message Scraping**: Non-admin signed-in user attempts `getDocs(collection(db, 'messages'))` -> `PERMISSION_DENIED`.
6. **Hidden Section Leakage**: Non-admin queries `/sections` for `visible == false` documents -> `PERMISSION_DENIED`.
7. **Shadow Field Injection**: Admin or visitor injects extra ghost key `isVerified: true` into `/messages` or `/projects` -> `PERMISSION_DENIED`.
8. **ID Poisoning**: Attempt to write document with 200-char or invalid-character ID `bad/id$123` -> `PERMISSION_DENIED`.
9. **Oversized Array Denial-of-Wallet**: Attempt to write `projects` with 50 stack items (> 10 max) -> `PERMISSION_DENIED`.
10. **Client-Forged Timestamp**: Visitor submits `/messages` with `createdAt` != `request.time` -> `PERMISSION_DENIED`.
11. **Terminal/Status Bypass on Message Create**: Visitor submits `/messages` with `status: 'read'` instead of `'new'` -> `PERMISSION_DENIED`.
12. **Oversized String Payload**: Visitor submits `/messages` with 10,000-character message (> 2000 max) -> `PERMISSION_DENIED`.
