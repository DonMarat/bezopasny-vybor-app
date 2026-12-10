/**
 * Security Rules Unit Specification ("Dirty Dozen" Adversarial Payloads)
 * Designed for verification against @firebase/rules-unit-testing when running emulator tests.
 */
export interface SecurityTestCase {
  id: number;
  name: string;
  actorUid: string | null;
  emailVerified: boolean;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated write to user settings',
    actorUid: null,
    emailVerified: false,
    operation: 'create',
    path: 'users/user_1',
    payload: {
      ownerId: 'user_1',
      activeProfileId: 'prof_1',
      shoppingMode: 'family',
      hasCompletedOnboarding: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-user write hijack',
    actorUid: 'attacker_uid',
    emailVerified: true,
    operation: 'create',
    path: 'users/victim_uid',
    payload: {
      ownerId: 'victim_uid',
      activeProfileId: 'prof_1',
      shoppingMode: 'family',
      hasCompletedOnboarding: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-user PII read',
    actorUid: 'attacker_uid',
    emailVerified: true,
    operation: 'get',
    path: 'users/victim_uid',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Unverified email write blocked',
    actorUid: 'unverified_uid',
    emailVerified: false,
    operation: 'create',
    path: 'users/unverified_uid',
    payload: {
      ownerId: 'unverified_uid',
      activeProfileId: 'prof_1',
      shoppingMode: 'solo',
      hasCompletedOnboarding: false,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow field injection (isAdmin)',
    actorUid: 'attacker_uid',
    emailVerified: true,
    operation: 'create',
    path: 'users/attacker_uid',
    payload: {
      ownerId: 'attacker_uid',
      activeProfileId: 'prof_1',
      shoppingMode: 'family',
      hasCompletedOnboarding: true,
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Path variable ID poisoning',
    actorUid: 'attacker_uid',
    emailVerified: true,
    operation: 'create',
    path: `users/attacker_uid/familyProfiles/${'a'.repeat(200)}`,
    payload: {
      id: 'a'.repeat(200),
      ownerId: 'attacker_uid',
      name: 'Test',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'OwnerId spoofing on report create',
    actorUid: 'attacker_uid',
    emailVerified: true,
    operation: 'create',
    path: 'reports/rep_spoof',
    payload: {
      id: 'rep_spoof',
      ownerId: 'victim_uid',
      productId: 'prod-1',
      productName: 'Молоко',
      issueType: 'allergen',
      comment: 'Spoofed report',
      status: 'pending',
      createdAtLabel: '12:00',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Immutable createdAt tampering on update',
    actorUid: 'owner_uid',
    emailVerified: true,
    operation: 'update',
    path: 'users/owner_uid/familyProfiles/profile-mom',
    payload: {
      createdAt: '2020-01-01T00:00:00Z',
      name: 'Updated Name',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Allergens array size & element type poisoning',
    actorUid: 'owner_uid',
    emailVerified: true,
    operation: 'update',
    path: 'users/owner_uid/familyProfiles/profile-mom',
    payload: {
      allergens: Array.from({ length: 45 }, (_, i) => `item_${i}`),
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Oversized comment / base64 payload DoS',
    actorUid: 'owner_uid',
    emailVerified: true,
    operation: 'create',
    path: 'reports/rep_dos',
    payload: {
      id: 'rep_dos',
      ownerId: 'owner_uid',
      productId: 'prod-1',
      productName: 'Молоко',
      issueType: 'allergen',
      comment: 'x'.repeat(500),
      photoName: 'data:image/png;base64,' + 'A'.repeat(1000),
      status: 'pending',
      createdAtLabel: '12:00',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Status shortcutting by non-admin user',
    actorUid: 'owner_uid',
    emailVerified: true,
    operation: 'create',
    path: 'reports/rep_shortcut',
    payload: {
      id: 'rep_shortcut',
      ownerId: 'owner_uid',
      productId: 'prod-1',
      productName: 'Молоко',
      issueType: 'allergen',
      comment: 'Trying to pre-resolve',
      status: 'resolved',
      createdAtLabel: '12:00',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unscoped reports collection list scraping',
    actorUid: 'attacker_uid',
    emailVerified: true,
    operation: 'list',
    path: 'reports',
    expected: 'PERMISSION_DENIED',
  },
];
