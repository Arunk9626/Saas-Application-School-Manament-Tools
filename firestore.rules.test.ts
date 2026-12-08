// Security rule verification specification test suite for Dirty Dozen payloads
// Verifies tenant isolation, RBAC immutability, timestamp integrity, and schema strictness.
export const dirtyDozenVectors = [
  { name: 'Unauthenticated organization read', path: '/organizations/org_1', expected: 'PERMISSION_DENIED' },
  { name: 'Self-elevation to super_admin on user create', path: '/users/u1', payload: { role: 'super_admin' }, expected: 'PERMISSION_DENIED' },
  { name: 'Cross-user role overwrite', path: '/users/other_uid', payload: { role: 'super_admin' }, expected: 'PERMISSION_DENIED' },
  { name: 'Ghost field injection on organization', path: '/organizations/org_1', payload: { isEnterpriseBypass: true }, expected: 'PERMISSION_DENIED' },
  { name: 'Identity spoofing ownerUid', path: '/organizations/org_1', payload: { ownerUid: 'victim_uid' }, expected: 'PERMISSION_DENIED' },
  { name: 'Client-forged createdAt timestamp', path: '/organizations/org_1', payload: { createdAt: '2020-01-01T00:00:00Z' }, expected: 'PERMISSION_DENIED' },
  { name: 'Unverified email write blocked', path: '/deployments/dep_1', emailVerified: false, expected: 'PERMISSION_DENIED' },
  { name: 'Oversized 200-char ID poisoning', path: '/organizations/' + 'a'.repeat(200), expected: 'PERMISSION_DENIED' },
  { name: 'Orphaned employee subcollection write', path: '/organizations/missing_org/employees/emp_1', expected: 'PERMISSION_DENIED' },
  { name: 'Cross-tenant list scraping', path: '/organizations', query: 'all', expected: 'PERMISSION_DENIED' },
  { name: 'Immutable ownerUid mutation on deployment', path: '/deployments/dep_1', payload: { ownerUid: 'other' }, expected: 'PERMISSION_DENIED' },
  { name: 'Non-admin organization deletion', path: '/organizations/org_1', expected: 'PERMISSION_DENIED' },
];
