# Security Specification — Software Solutions Technology HRMS SaaS

## 1. Data Invariants
1. Every tenant organization (`organizations/{orgId}`) is strictly owned by `ownerUid == request.auth.uid` (or accessed by the verified Super Admin `arunk9626@gmail.com`).
2. Every subcollection document (`employees`, `attendance`, `leaves`, `payrolls`, `students`, `fees`) MUST belong to a parent organization that exists (`exists(/databases/$(database)/documents/organizations/$(orgId))`), match `orgId`, and enforce `ownerUid` ownership.
3. Users cannot self-assign `super_admin` in `users/{userId}` on create or update.
4. `createdAt` and `ownerUid` are immutable after document creation and `createdAt`/`updatedAt` must equal `request.time`.
5. No `allow list` rule delegates filtering to the client; every `allow list` inspects `resource.data.ownerUid == request.auth.uid || isSuperAdmin()`.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read on `/organizations/org_1`.
2. Self-elevation: creating `/users/user_abc` with `role: "super_admin"`.
3. Cross-user profile overwrite: updating `/users/other_uid` `role` field.
4. Ghost field injection: creating `/organizations/org_1` with an extra shadow key `isEnterpriseBypass: true`.
5. Identity spoofing: creating `/organizations/org_1` with `ownerUid: "victim_uid"`.
6. Timestamp tampering: creating `/organizations/org_1` with backdated `createdAt`.
7. Unverified email write: authenticated token with `email_verified: false` creating `/deployments/dep_1`.
8. Oversized ID poisoning: writing `/organizations/` + 200-char ID.
9. Orphaned subcollection write: creating `/organizations/nonexistent_org/employees/emp_1`.
10. Cross-tenant list scraping: listing `/organizations` without `ownerUid` matching caller (non-admin).
11. Immutable field mutation: updating `ownerUid` or `createdAt` on `/deployments/dep_1`.
12. Cross-tenant deletion: non-super-admin attempting `delete` on `/organizations/org_1`.
