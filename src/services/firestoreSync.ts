import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  DietaryRules,
  ErrorReport,
  FamilyProfile,
  ScanHistoryItem,
} from '../types';

export interface CloudUserState {
  activeProfileId: string;
  shoppingMode: 'family' | 'solo';
  hasCompletedOnboarding: boolean;
  profiles: FamilyProfile[];
  history: ScanHistoryItem[];
  favoriteIds: string[];
  reports: ErrorReport[];
}

function sanitizeId(raw: string, fallback = 'item'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 128);
  return cleaned.length > 0 ? cleaned : fallback;
}

function sanitizeBarcode(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, '').slice(0, 32);
  if (digits.length >= 4) return digits;
  return '4600000000000';
}

function sanitizeRules(rules: DietaryRules): DietaryRules {
  return {
    warnExcessSugar: Boolean(rules.warnExcessSugar),
    excludePalmOil: Boolean(rules.excludePalmOil),
    flagCriticalEAdditives: Boolean(rules.flagCriticalEAdditives),
    strictChildColorants: Boolean(rules.strictChildColorants),
    strictChildSugar: Boolean(rules.strictChildSugar),
    hideTraces: Boolean(rules.hideTraces),
  };
}

function sanitizeAllergens(allergens: string[]): string[] {
  return allergens
    .map((a) => String(a).trim().slice(0, 60))
    .filter((a) => a.length > 0)
    .slice(0, 30);
}

function buildProfilePayload(
  profile: FamilyProfile,
  uid: string,
  isCreate: boolean
): Record<string, unknown> {
  const safeId = sanitizeId(profile.id, `profile-${Date.now()}`);
  const safeName = (profile.name.trim() || 'Профиль').slice(0, 60);
  const safeInitials = (profile.initials.trim() || safeName[0] || 'П')
    .toUpperCase()
    .slice(0, 4);

  const payload: Record<string, unknown> = {
    name: safeName,
    initials: safeInitials,
    isChild: Boolean(profile.isChild),
    subtitle: (profile.subtitle || '').slice(0, 100),
    allergens: sanitizeAllergens(profile.allergens),
    rules: sanitizeRules(profile.rules),
    updatedAt: serverTimestamp(),
  };

  if (profile.ageGroup) {
    payload.ageGroup = profile.ageGroup;
  }
  if (profile.ageLabel) {
    payload.ageLabel = profile.ageLabel.slice(0, 32);
  }

  if (isCreate) {
    payload.id = safeId;
    payload.ownerId = uid;
    payload.createdAt = serverTimestamp();
  }

  return payload;
}

export async function loadOrSeedUserCloudData(
  uid: string,
  localSeed: {
    activeProfileId: string;
    shoppingMode: 'family' | 'solo';
    hasCompletedOnboarding: boolean;
    profiles: FamilyProfile[];
    favoriteIds: string[];
  }
): Promise<CloudUserState> {
  const userDocPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  let userSnap;
  try {
    userSnap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userDocPath);
  }

  if (!userSnap.exists()) {
    // Seed initial profile and favorites atomically once on first sign-in
    const seededProfiles = localSeed.profiles.slice(0, 5).map((p) => ({
      ...p,
      id: sanitizeId(p.id, 'profile-main'),
    }));
    const safeActiveId = seededProfiles.some((p) => p.id === localSeed.activeProfileId)
      ? localSeed.activeProfileId
      : seededProfiles[0]?.id || 'profile-mom';

    const batch = writeBatch(db);
    batch.set(userRef, {
      ownerId: uid,
      activeProfileId: safeActiveId,
      shoppingMode: localSeed.shoppingMode,
      hasCompletedOnboarding: Boolean(localSeed.hasCompletedOnboarding),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    for (const prof of seededProfiles) {
      const profRef = doc(db, 'users', uid, 'familyProfiles', prof.id);
      batch.set(profRef, buildProfilePayload(prof, uid, true));
    }

    for (const rawProductId of localSeed.favoriteIds.slice(0, 5)) {
      const safeProdId = sanitizeId(rawProductId, 'prod-1').slice(0, 64);
      const favRef = doc(db, 'users', uid, 'favorites', safeProdId);
      batch.set(favRef, {
        ownerId: uid,
        productId: safeProdId,
        createdAt: serverTimestamp(),
      });
    }

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, userDocPath);
    }

    return {
      activeProfileId: safeActiveId,
      shoppingMode: localSeed.shoppingMode,
      hasCompletedOnboarding: Boolean(localSeed.hasCompletedOnboarding),
      profiles: seededProfiles,
      history: [],
      favoriteIds: localSeed.favoriteIds.slice(0, 5),
      reports: [],
    };
  }

  const userData = userSnap.data() as {
    activeProfileId?: string;
    shoppingMode?: 'family' | 'solo';
    hasCompletedOnboarding?: boolean;
  };

  // Load bounded subcollections + user's reports in parallel
  const profilesPath = `users/${uid}/familyProfiles`;
  const historyPath = `users/${uid}/scanHistory`;
  const favoritesPath = `users/${uid}/favorites`;
  const reportsPath = 'reports';

  const [profilesSnap, historySnap, favoritesSnap, reportsSnap] = await Promise.all([
    getDocs(
      query(
        collection(db, profilesPath),
        where('ownerId', '==', uid),
        limit(20)
      )
    ).catch((error) => handleFirestoreError(error, OperationType.LIST, profilesPath)),
    getDocs(
      query(
        collection(db, historyPath),
        where('ownerId', '==', uid),
        limit(50)
      )
    ).catch((error) => handleFirestoreError(error, OperationType.LIST, historyPath)),
    getDocs(
      query(
        collection(db, favoritesPath),
        where('ownerId', '==', uid),
        limit(50)
      )
    ).catch((error) => handleFirestoreError(error, OperationType.LIST, favoritesPath)),
    getDocs(
      query(
        collection(db, reportsPath),
        where('ownerId', '==', uid),
        limit(30)
      )
    ).catch((error) => handleFirestoreError(error, OperationType.LIST, reportsPath)),
  ]);

  const profiles: FamilyProfile[] = profilesSnap.docs.map((d) => {
    const data = d.data();
    return {
      id: String(data.id || d.id),
      name: String(data.name || 'Профиль'),
      initials: String(data.initials || 'П'),
      isChild: Boolean(data.isChild),
      ageGroup: data.ageGroup as FamilyProfile['ageGroup'],
      ageLabel: data.ageLabel ? String(data.ageLabel) : undefined,
      subtitle: String(data.subtitle || ''),
      allergens: Array.isArray(data.allergens) ? data.allergens.map(String) : [],
      rules: sanitizeRules((data.rules || {}) as DietaryRules),
    };
  });

  const history: ScanHistoryItem[] = historySnap.docs
    .map((d) => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        productId: String(data.productId || ''),
        barcode: String(data.barcode || ''),
        scannedAt: String(data.scannedAt || 'Недавно'),
        timestamp: Number(data.timestamp || 0),
      };
    })
    .sort((a, b) => b.timestamp - a.timestamp);

  const favoriteIds: string[] = favoritesSnap.docs.map((d) =>
    String(d.data().productId || d.id)
  );

  const reports: ErrorReport[] = reportsSnap.docs.map((d) => {
    const data = d.data();
    return {
      id: String(data.id || d.id),
      productId: String(data.productId || ''),
      productName: String(data.productName || ''),
      issueType: (data.issueType || 'allergen') as ErrorReport['issueType'],
      comment: String(data.comment || ''),
      photoName: data.photoName ? String(data.photoName) : undefined,
      createdAt: String(data.createdAtLabel || ''),
    };
  });

  const fallbackProfiles = profiles.length > 0 ? profiles : localSeed.profiles;
  const activeProfileId = fallbackProfiles.some(
    (p) => p.id === userData.activeProfileId
  )
    ? String(userData.activeProfileId)
    : fallbackProfiles[0].id;

  return {
    activeProfileId,
    shoppingMode: userData.shoppingMode === 'solo' ? 'solo' : 'family',
    hasCompletedOnboarding: Boolean(userData.hasCompletedOnboarding),
    profiles: fallbackProfiles,
    history,
    favoriteIds,
    reports,
  };
}

export async function updateUserSettingsInCloud(
  uid: string,
  updates: Partial<{
    activeProfileId: string;
    shoppingMode: 'family' | 'solo';
    hasCompletedOnboarding: boolean;
  }>
): Promise<void> {
  const path = `users/${uid}`;
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (updates.activeProfileId !== undefined) {
    payload.activeProfileId = sanitizeId(updates.activeProfileId);
  }
  if (updates.shoppingMode !== undefined) {
    payload.shoppingMode = updates.shoppingMode;
  }
  if (updates.hasCompletedOnboarding !== undefined) {
    payload.hasCompletedOnboarding = updates.hasCompletedOnboarding;
  }
  try {
    await updateDoc(doc(db, 'users', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveFamilyProfileInCloud(
  uid: string,
  profile: FamilyProfile,
  isNew: boolean
): Promise<void> {
  const safeId = sanitizeId(profile.id, `profile-${Date.now()}`);
  const path = `users/${uid}/familyProfiles/${safeId}`;
  const ref = doc(db, 'users', uid, 'familyProfiles', safeId);

  try {
    if (isNew) {
      await setDoc(ref, buildProfilePayload({ ...profile, id: safeId }, uid, true));
    } else {
      await updateDoc(ref, buildProfilePayload({ ...profile, id: safeId }, uid, false));
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function addScanHistoryInCloud(
  uid: string,
  item: ScanHistoryItem
): Promise<void> {
  const safeId = sanitizeId(item.id, `scan-${Date.now()}`);
  const path = `users/${uid}/scanHistory/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'scanHistory', safeId), {
      id: safeId,
      ownerId: uid,
      productId: sanitizeId(item.productId, 'prod-1').slice(0, 64),
      barcode: sanitizeBarcode(item.barcode),
      scannedAt: (item.scannedAt || 'Только что').slice(0, 40),
      timestamp: item.timestamp > 0 ? item.timestamp : Date.now(),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function clearScanHistoryInCloud(
  uid: string,
  entryIds: string[]
): Promise<void> {
  if (entryIds.length === 0) return;
  const path = `users/${uid}/scanHistory`;
  const batch = writeBatch(db);
  for (const id of entryIds.slice(0, 50)) {
    const safeId = sanitizeId(id);
    batch.delete(doc(db, 'users', uid, 'scanHistory', safeId));
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function setFavoriteInCloud(
  uid: string,
  productId: string,
  isFavorite: boolean
): Promise<void> {
  const safeProductId = sanitizeId(productId, 'prod-1').slice(0, 64);
  const path = `users/${uid}/favorites/${safeProductId}`;
  const ref = doc(db, 'users', uid, 'favorites', safeProductId);
  try {
    if (isFavorite) {
      await setDoc(ref, {
        ownerId: uid,
        productId: safeProductId,
        createdAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(ref);
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isFavorite ? OperationType.CREATE : OperationType.DELETE,
      path
    );
  }
}

export async function submitErrorReportInCloud(
  uid: string,
  report: ErrorReport
): Promise<void> {
  const safeId = sanitizeId(report.id, `rep-${Date.now()}`);
  const path = `reports/${safeId}`;
  const payload: Record<string, unknown> = {
    id: safeId,
    ownerId: uid,
    productId: sanitizeId(report.productId, 'prod-unknown').slice(0, 64),
    productName: (report.productName.trim() || 'Товар').slice(0, 120),
    issueType: report.issueType,
    comment: report.comment.trim().slice(0, 300),
    status: 'pending',
    createdAtLabel: (report.createdAt || 'Только что').slice(0, 20),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (report.photoName && report.photoName.trim().length > 0) {
    payload.photoName = report.photoName.trim().slice(0, 200);
  }

  try {
    await setDoc(doc(db, 'reports', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
