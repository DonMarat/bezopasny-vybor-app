import React, { useEffect, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { Heart, Share2, SlidersHorizontal } from 'lucide-react';
import { AppShell } from './components/AppShell';
import { ChildProfileScreen } from './components/ChildProfileScreen';
import { ComparisonScreen } from './components/ComparisonScreen';
import { FavoritesScreen } from './components/FavoritesScreen';
import { HistoryScreen } from './components/HistoryScreen';
import { IngredientsBreakdownScreen } from './components/IngredientsBreakdownScreen';
import { ManualSearchScreen } from './components/ManualSearchScreen';
import { NotFoundScreen } from './components/NotFoundScreen';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OnboardingStep1 } from './components/OnboardingStep1';
import { OnboardingStep2 } from './components/OnboardingStep2';
import { ProductDetailScreen } from './components/ProductDetailScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { ReportErrorScreen } from './components/ReportErrorScreen';
import { ScannerScreen } from './components/ScannerScreen';
import { WelcomeScreen } from './components/WelcomeScreen';
import {
  INITIAL_FAVORITE_IDS,
  INITIAL_HISTORY,
  INITIAL_PROFILES,
  PRODUCTS,
} from './data/products';
import { auth, googleProvider } from './firebase';
import {
  addScanHistoryInCloud,
  clearScanHistoryInCloud,
  loadOrSeedUserCloudData,
  saveFamilyProfileInCloud,
  setFavoriteInCloud,
  submitErrorReportInCloud,
  updateUserSettingsInCloud,
} from './services/firestoreSync';
import {
  ErrorReport,
  FamilyProfile,
  Product,
  ScanHistoryItem,
  ScreenId,
} from './types';

const STORAGE_KEY = 'bezopasny_vybor_state_v1';

interface PersistedState {
  hasCompletedOnboarding: boolean;
  isGuest: boolean;
  shoppingMode: 'family' | 'solo';
  profiles: FamilyProfile[];
  activeProfileId: string;
  history: ScanHistoryItem[];
  favoriteIds: string[];
  reports: ErrorReport[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.profiles && parsed.profiles.length > 0) {
        return {
          hasCompletedOnboarding: Boolean(parsed.hasCompletedOnboarding),
          isGuest: Boolean(parsed.isGuest),
          shoppingMode: parsed.shoppingMode === 'solo' ? 'solo' : 'family',
          profiles: parsed.profiles,
          activeProfileId: parsed.activeProfileId || parsed.profiles[0].id,
          history: parsed.history || INITIAL_HISTORY,
          favoriteIds: parsed.favoriteIds || INITIAL_FAVORITE_IDS,
          reports: parsed.reports || [],
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }

  return {
    hasCompletedOnboarding: false,
    isGuest: false,
    shoppingMode: 'family',
    profiles: INITIAL_PROFILES,
    activeProfileId: INITIAL_PROFILES[0].id,
    history: INITIAL_HISTORY,
    favoriteIds: INITIAL_FAVORITE_IDS,
    reports: [],
  };
}

export default function App() {
  const initial = loadInitialState();

  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(
    initial.hasCompletedOnboarding
  );
  const [isGuest, setIsGuest] = useState(initial.isGuest);
  const [screenStack, setScreenStack] = useState<ScreenId[]>([
    initial.hasCompletedOnboarding ? 'scanner' : 'welcome',
  ]);
  const [profiles, setProfiles] = useState<FamilyProfile[]>(initial.profiles);
  const [activeProfileId, setActiveProfileId] = useState<string>(initial.activeProfileId);
  const [shoppingMode, setShoppingMode] = useState<'family' | 'solo'>(initial.shoppingMode);
  const [history, setHistory] = useState<ScanHistoryItem[]>(initial.history);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(initial.favoriteIds);
  const [reports, setReports] = useState<ErrorReport[]>(initial.reports);

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const [selectedProductId, setSelectedProductId] = useState<string>(PRODUCTS[0].id);
  const [unknownBarcode, setUnknownBarcode] = useState<string>('4609876543210');
  const [reportCustomBarcode, setReportCustomBarcode] = useState<string | undefined>(undefined);
  const [manualQuery, setManualQuery] = useState<string>('');
  const [toast, setToast] = useState<string | null>(null);

  const profileSyncTimerRef = useRef<number | null>(null);
  const latestStateRef = useRef({
    activeProfileId,
    shoppingMode,
    hasCompletedOnboarding,
    profiles,
    favoriteIds,
  });

  latestStateRef.current = {
    activeProfileId,
    shoppingMode,
    hasCompletedOnboarding,
    profiles,
    favoriteIds,
  };

  if (fatalError) {
    throw fatalError;
  }

  const currentScreen = screenStack[screenStack.length - 1] || 'welcome';
  const activeProfile =
    profiles.find((p) => p.id === activeProfileId) || profiles[0] || INITIAL_PROFILES[0];
  const selectedProduct =
    PRODUCTS.find((p) => p.id === selectedProductId) || PRODUCTS[0];

  const reportAsyncError = (err: unknown) => {
    const msg = err instanceof Error ? err.message : String(err);
    const lower = msg.toLowerCase();
    if (
      (typeof navigator !== 'undefined' && !navigator.onLine) ||
      lower.includes('offline') ||
      lower.includes('unavailable') ||
      lower.includes('network')
    ) {
      showToast('Офлайн-режим: данные сохраняются локально');
      return;
    }
    setFatalError(err instanceof Error ? err : new Error(msg));
  };

  // Subscribe to Firebase Auth state and hydrate cloud data when signed in
  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!active) return;
      setFirebaseUser(user);
      setAuthReady(true);

      if (!user) return;

      setIsGuest(false);
      try {
        const snapshot = latestStateRef.current;
        const cloud = await loadOrSeedUserCloudData(user.uid, {
          activeProfileId: snapshot.activeProfileId,
          shoppingMode: snapshot.shoppingMode,
          hasCompletedOnboarding: snapshot.hasCompletedOnboarding,
          profiles: snapshot.profiles,
          favoriteIds: snapshot.favoriteIds,
        });
        if (!active) return;
        setProfiles(cloud.profiles);
        setActiveProfileId(cloud.activeProfileId);
        setShoppingMode(cloud.shoppingMode);
        setHasCompletedOnboarding(cloud.hasCompletedOnboarding);
        setHistory(cloud.history);
        setFavoriteIds(cloud.favoriteIds);
        setReports(cloud.reports);
        setScreenStack((prev) =>
          prev[prev.length - 1] === 'welcome' ? ['scanner'] : prev
        );
      } catch (err) {
        if (active) reportAsyncError(err);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Local storage mirror for instant load & guest fallback
  useEffect(() => {
    try {
      const payload: PersistedState = {
        hasCompletedOnboarding,
        isGuest,
        shoppingMode,
        profiles,
        activeProfileId,
        history,
        favoriteIds,
        reports,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [
    hasCompletedOnboarding,
    isGuest,
    shoppingMode,
    profiles,
    activeProfileId,
    history,
    favoriteIds,
    reports,
  ]);

  useEffect(() => {
    return () => {
      if (profileSyncTimerRef.current !== null) {
        window.clearTimeout(profileSyncTimerRef.current);
      }
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const navigate = (nextScreen: ScreenId, resetStack = false) => {
    if (resetStack) {
      setScreenStack([nextScreen]);
    } else {
      setScreenStack((prev) =>
        prev[prev.length - 1] === nextScreen ? prev : [...prev, nextScreen]
      );
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    setScreenStack((prev) => {
      if (prev.length <= 1) return [hasCompletedOnboarding ? 'scanner' : 'welcome'];
      return prev.slice(0, -1);
    });
  };

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user) {
        setIsGuest(false);
        setHasCompletedOnboarding(true);
        showToast('Синхронизация с Google подключена');
        if (currentScreen === 'welcome') {
          navigate('scanner', true);
        }
      }
    } catch (error) {
      const code = (error as { code?: string })?.code || '';
      if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request'
      ) {
        showToast('Вход отменён');
      } else {
        showToast('Не удалось войти через Google. Попробуйте ещё раз.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setIsGuest(true);
      showToast('Вы вышли из аккаунта Google');
    } catch {
      showToast('Не удалось выполнить выход');
    }
  };

  const recordProductScan = (product: Product) => {
    setSelectedProductId(product.id);
    if (!isGuest || firebaseUser) {
      const newEntry: ScanHistoryItem = {
        id: `scan-${Date.now()}`,
        productId: product.id,
        barcode: product.barcode,
        scannedAt: 'Только что',
        timestamp: Date.now(),
      };
      const duplicateIds = history
        .filter((item) => item.productId === product.id)
        .map((item) => item.id);

      setHistory((prev) => [
        newEntry,
        ...prev.filter((item) => item.productId !== product.id).slice(0, 19),
      ]);

      if (authReady && firebaseUser) {
        addScanHistoryInCloud(firebaseUser.uid, newEntry).catch(reportAsyncError);
        if (duplicateIds.length > 0) {
          clearScanHistoryInCloud(firebaseUser.uid, duplicateIds).catch(reportAsyncError);
        }
      }
    }
    navigate('product_detail');
  };

  const toggleFavorite = (productId: string) => {
    const exists = favoriteIds.includes(productId);
    const next = exists
      ? favoriteIds.filter((id) => id !== productId)
      : [productId, ...favoriteIds];
    setFavoriteIds(next);
    showToast(exists ? 'Удалено из избранного' : 'Сохранено в избранное');

    if (authReady && firebaseUser) {
      setFavoriteInCloud(firebaseUser.uid, productId, !exists).catch(reportAsyncError);
    }
  };

  const flushProfileSync = (profileToSync: FamilyProfile) => {
    if (profileSyncTimerRef.current !== null) {
      window.clearTimeout(profileSyncTimerRef.current);
      profileSyncTimerRef.current = null;
    }
    if (authReady && firebaseUser) {
      saveFamilyProfileInCloud(firebaseUser.uid, profileToSync, false).catch(reportAsyncError);
    }
  };

  const updateActiveProfile = (updater: (p: FamilyProfile) => FamilyProfile) => {
    const updatedProfile = updater(activeProfile);
    setProfiles((prev) =>
      prev.map((p) => (p.id === activeProfile.id ? updatedProfile : p))
    );

    if (authReady && firebaseUser) {
      const uid = firebaseUser.uid;
      if (profileSyncTimerRef.current !== null) {
        window.clearTimeout(profileSyncTimerRef.current);
      }
      profileSyncTimerRef.current = window.setTimeout(() => {
        profileSyncTimerRef.current = null;
        saveFamilyProfileInCloud(uid, updatedProfile, false).catch(reportAsyncError);
      }, 1000);
    }
  };

  const handleSwitchProfile = (id: string, toastPrefix = 'Активный профиль') => {
    setActiveProfileId(id);
    const switched = profiles.find((p) => p.id === id);
    if (switched) showToast(`${toastPrefix}: ${switched.name}`);
    if (authReady && firebaseUser) {
      updateUserSettingsInCloud(firebaseUser.uid, { activeProfileId: id }).catch(
        reportAsyncError
      );
    }
  };

  const handleSaveChildProfile = (childProfile: FamilyProfile) => {
    const exists = profiles.some((p) => p.id === childProfile.id);
    setProfiles((prev) => {
      if (exists) {
        return prev.map((p) => (p.id === childProfile.id ? childProfile : p));
      }
      return [...prev, childProfile];
    });
    setActiveProfileId(childProfile.id);

    if (authReady && firebaseUser) {
      saveFamilyProfileInCloud(firebaseUser.uid, childProfile, !exists).catch(
        reportAsyncError
      );
      updateUserSettingsInCloud(firebaseUser.uid, {
        activeProfileId: childProfile.id,
      }).catch(reportAsyncError);
    }

    showToast(`Профиль «${childProfile.name}» сохранён`);
    goBack();
  };

  const handleShare = (title: string, text: string) => {
    if (navigator.share) {
      navigator.share({ title, text }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(`${title}: ${text}`).catch(() => {});
      showToast('Ссылка и сводка скопированы');
    } else {
      showToast('Готово к отправке');
    }
  };

  // Welcome screen has its own full-page layout without AppShell
  if (currentScreen === 'welcome') {
    return (
      <WelcomeScreen
        authBusy={authBusy}
        onStartSetup={() => {
          setIsGuest(false);
          navigate('onboarding_step1');
        }}
        onGoogleAuth={handleGoogleSignIn}
        onContinueGuest={() => {
          setIsGuest(true);
          setHasCompletedOnboarding(true);
          showToast('Локальный режим без облачной синхронизации');
          navigate('scanner', true);
        }}
      />
    );
  }

  const isOnboardingFlow =
    currentScreen === 'onboarding_step1' ||
    currentScreen === 'onboarding_step2' ||
    currentScreen === 'child_profile';

  const screenMeta: Record<
    Exclude<ScreenId, 'welcome'>,
    { title: string; subtitle?: string; showBack: boolean }
  > = {
    onboarding_step1: { title: 'Настройка аллергенов', showBack: true },
    onboarding_step2: { title: 'Настройка профиля', showBack: true },
    child_profile: { title: 'Создание профиля ребёнка', showBack: true },
    scanner: { title: 'Сканер', subtitle: 'Безопасный Выбор', showBack: false },
    manual_search: { title: 'Поиск и ручной ввод штрихкода', showBack: true },
    product_detail: { title: 'Карточка товара', showBack: true },
    ingredients_breakdown: { title: 'Разбор состава и добавок', showBack: true },
    comparison: { title: 'Сравнение товаров', showBack: true },
    not_found: { title: 'Товар не найден', showBack: true },
    history: { title: 'История и Избранное', subtitle: 'Контроль состава', showBack: false },
    favorites: { title: 'Избранные продукты', showBack: false },
    profile: { title: 'Профиль и семья', subtitle: 'Безопасный Выбор', showBack: false },
    report_error: { title: 'Сообщить об ошибке', showBack: true },
  };

  const meta = screenMeta[currentScreen];

  let rightAction: React.ReactNode = null;
  if (currentScreen === 'scanner') {
    rightAction = (
      <button
        type="button"
        onClick={() => navigate('onboarding_step1')}
        aria-label="Настроить фильтры"
        className="w-10 h-10 rounded-full hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant cursor-pointer"
      >
        <SlidersHorizontal className="w-5 h-5" />
      </button>
    );
  } else if (currentScreen === 'product_detail') {
    const isFav = favoriteIds.includes(selectedProduct.id);
    rightAction = (
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => toggleFavorite(selectedProduct.id)}
          aria-label="Избранное"
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            isFav ? 'text-error bg-error-container/50' : 'text-on-surface-variant hover:bg-surface-container-high'
          }`}
        >
          <Heart className={`w-5 h-5 ${isFav ? 'fill-current' : ''}`} />
        </button>
        <button
          type="button"
          onClick={() => handleShare(selectedProduct.name, selectedProduct.ingredientsText)}
          aria-label="Поделиться"
          className="w-10 h-10 rounded-full hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant cursor-pointer"
        >
          <Share2 className="w-5 h-5" />
        </button>
      </div>
    );
  } else if (currentScreen === 'comparison' || currentScreen === 'ingredients_breakdown') {
    rightAction = (
      <button
        type="button"
        onClick={() => handleShare(selectedProduct.name, 'Сравнение состава в «Безопасный Выбор»')}
        aria-label="Поделиться"
        className="w-10 h-10 rounded-full hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant cursor-pointer"
      >
        <Share2 className="w-5 h-5" />
      </button>
    );
  }

  return (
    <>
      <AppShell
        currentScreen={currentScreen}
        title={meta.title}
        subtitle={meta.subtitle}
        showBack={meta.showBack}
        onBack={goBack}
        onNavigate={(tab) => navigate(tab, true)}
        rightAction={rightAction}
        activeProfile={activeProfile}
        profiles={profiles}
        onSwitchProfile={(id) => handleSwitchProfile(id, 'Активный профиль')}
        hideBottomNav={isOnboardingFlow}
      >
        {currentScreen === 'onboarding_step1' && (
          <OnboardingStep1
            selectedAllergens={activeProfile.allergens}
            onChangeAllergens={(allergens) =>
              updateActiveProfile((p) => ({ ...p, allergens }))
            }
            rules={activeProfile.rules}
            onChangeRules={(rules) => updateActiveProfile((p) => ({ ...p, rules }))}
            onNext={() => {
              flushProfileSync(activeProfile);
              if (hasCompletedOnboarding) {
                showToast('Фильтры обновлены');
                goBack();
              } else {
                navigate('onboarding_step2');
              }
            }}
          />
        )}

        {currentScreen === 'onboarding_step2' && (
          <OnboardingStep2
            userName={activeProfile.name}
            onChangeName={(name) =>
              updateActiveProfile((p) => ({
                ...p,
                name,
                initials:
                  name
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((s) => s[0]?.toUpperCase() || '')
                    .join('') || 'АМ',
              }))
            }
            shoppingMode={shoppingMode}
            onChangeMode={(mode) => {
              setShoppingMode(mode);
              if (authReady && firebaseUser) {
                updateUserSettingsInCloud(firebaseUser.uid, {
                  shoppingMode: mode,
                }).catch(reportAsyncError);
              }
            }}
            onSetupChildProfile={() => navigate('child_profile')}
            onFinish={() => {
              flushProfileSync(activeProfile);
              setHasCompletedOnboarding(true);
              if (authReady && firebaseUser) {
                updateUserSettingsInCloud(firebaseUser.uid, {
                  hasCompletedOnboarding: true,
                  shoppingMode,
                }).catch(reportAsyncError);
              }
              showToast('Профиль готов к работе');
              navigate('scanner', true);
            }}
          />
        )}

        {currentScreen === 'child_profile' && (
          <ChildProfileScreen
            existingChild={profiles.find((p) => p.isChild)}
            onSaveChild={handleSaveChildProfile}
          />
        )}

        {currentScreen === 'scanner' && (
          <ScannerScreen
            activeProfile={activeProfile}
            onScanProduct={recordProductScan}
            onScanUnknown={(barcode) => {
              setUnknownBarcode(barcode);
              navigate('not_found');
            }}
            onOpenManualSearch={(q) => {
              setManualQuery(q || '');
              navigate('manual_search');
            }}
            onOpenFilters={() => navigate('onboarding_step1')}
          />
        )}

        {currentScreen === 'manual_search' && (
          <ManualSearchScreen
            initialQuery={manualQuery}
            activeProfile={activeProfile}
            onSelectProduct={recordProductScan}
            onNotFound={(barcode) => {
              setUnknownBarcode(barcode);
              navigate('not_found');
            }}
            onBackToScanner={() => navigate('scanner', true)}
          />
        )}

        {currentScreen === 'product_detail' && (
          <ProductDetailScreen
            product={selectedProduct}
            activeProfile={activeProfile}
            isFavorite={favoriteIds.includes(selectedProduct.id)}
            onToggleFavorite={toggleFavorite}
            onOpenBreakdown={() => navigate('ingredients_breakdown')}
            onOpenComparison={() => navigate('comparison')}
            onEditProfile={() => navigate('profile', true)}
            onReportError={() => {
              setReportCustomBarcode(undefined);
              navigate('report_error');
            }}
          />
        )}

        {currentScreen === 'ingredients_breakdown' && (
          <IngredientsBreakdownScreen
            product={selectedProduct}
            activeProfile={activeProfile}
            isFavorite={favoriteIds.includes(selectedProduct.id)}
            onToggleFavorite={toggleFavorite}
            onReportError={() => {
              setReportCustomBarcode(undefined);
              navigate('report_error');
            }}
          />
        )}

        {currentScreen === 'comparison' && (
          <ComparisonScreen
            baseProduct={selectedProduct}
            activeProfile={activeProfile}
            onSelectSafeProduct={recordProductScan}
          />
        )}

        {currentScreen === 'not_found' && (
          <NotFoundScreen
            barcode={unknownBarcode}
            onManualSearch={() => {
              setManualQuery('');
              navigate('manual_search');
            }}
            onBackToScanner={() => navigate('scanner', true)}
            onSubmitPackagingPhoto={() => {
              setReportCustomBarcode(unknownBarcode);
              navigate('report_error');
            }}
          />
        )}

        {currentScreen === 'history' && (
          <HistoryScreen
            history={history}
            favoriteIds={favoriteIds}
            activeProfile={activeProfile}
            onSelectProduct={recordProductScan}
            onToggleFavorite={toggleFavorite}
            onClearHistory={() => {
              const idsToDelete = history.map((h) => h.id);
              setHistory([]);
              if (authReady && firebaseUser && idsToDelete.length > 0) {
                clearScanHistoryInCloud(firebaseUser.uid, idsToDelete).catch(
                  reportAsyncError
                );
              }
              showToast('История очищена');
            }}
            onSwitchToFavorites={() => navigate('favorites', true)}
          />
        )}

        {currentScreen === 'favorites' && (
          <FavoritesScreen
            favoriteIds={favoriteIds}
            activeProfile={activeProfile}
            profiles={profiles}
            onToggleFavorite={toggleFavorite}
            onSelectProduct={recordProductScan}
            onQuickScan={() => navigate('scanner', true)}
          />
        )}

        {currentScreen === 'profile' && (
          <ProfileScreen
            profiles={profiles}
            activeProfile={activeProfile}
            onSwitchProfile={(id) => handleSwitchProfile(id, 'Профиль переключён')}
            onAddChildProfile={() => navigate('child_profile')}
            onEditFilters={() => navigate('onboarding_step1')}
            onNavigate={(s) => {
              if (s === 'report_error') setReportCustomBarcode(undefined);
              navigate(s);
            }}
            historyCount={history.length}
            favoritesCount={favoriteIds.length}
            firebaseUser={firebaseUser}
            authBusy={authBusy}
            onSignInGoogle={handleGoogleSignIn}
            onSignOut={handleSignOut}
          />
        )}

        {currentScreen === 'report_error' && (
          <ReportErrorScreen
            product={selectedProduct}
            customBarcode={reportCustomBarcode}
            onSubmitReport={(report) => {
              setReports((prev) => [report, ...prev]);
              if (authReady && firebaseUser) {
                submitErrorReportInCloud(firebaseUser.uid, report).catch(
                  reportAsyncError
                );
              }
              showToast('Спасибо! Отправлено на модерацию');
              goBack();
            }}
          />
        )}
      </AppShell>

      <OfflineIndicator />

      {/* Non-blocking Toast */}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-inverse-surface text-inverse-on-surface px-4 py-2.5 rounded-full shadow-xl text-xs font-semibold whitespace-nowrap pointer-events-none">
          {toast}
        </div>
      )}
    </>
  );
}
