import React, { useEffect, useState } from 'react';
import { Heart, Share2, SlidersHorizontal } from 'lucide-react';
import { AppShell } from './components/AppShell';
import { ChildProfileScreen } from './components/ChildProfileScreen';
import { ComparisonScreen } from './components/ComparisonScreen';
import { FavoritesScreen } from './components/FavoritesScreen';
import { HistoryScreen } from './components/HistoryScreen';
import { IngredientsBreakdownScreen } from './components/IngredientsBreakdownScreen';
import { ManualSearchScreen } from './components/ManualSearchScreen';
import { NotFoundScreen } from './components/NotFoundScreen';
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
  const [shoppingMode, setShoppingMode] = useState<'family' | 'solo'>('family');
  const [history, setHistory] = useState<ScanHistoryItem[]>(initial.history);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(initial.favoriteIds);
  const [reports, setReports] = useState<ErrorReport[]>(initial.reports);

  const [selectedProductId, setSelectedProductId] = useState<string>(PRODUCTS[0].id);
  const [unknownBarcode, setUnknownBarcode] = useState<string>('4609876543210');
  const [reportCustomBarcode, setReportCustomBarcode] = useState<string | undefined>(undefined);
  const [manualQuery, setManualQuery] = useState<string>('');
  const [toast, setToast] = useState<string | null>(null);

  const currentScreen = screenStack[screenStack.length - 1] || 'welcome';
  const activeProfile =
    profiles.find((p) => p.id === activeProfileId) || profiles[0] || INITIAL_PROFILES[0];
  const selectedProduct =
    PRODUCTS.find((p) => p.id === selectedProductId) || PRODUCTS[0];

  useEffect(() => {
    try {
      const payload: PersistedState = {
        hasCompletedOnboarding,
        isGuest,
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
  }, [hasCompletedOnboarding, isGuest, profiles, activeProfileId, history, favoriteIds, reports]);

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

  const recordProductScan = (product: Product) => {
    setSelectedProductId(product.id);
    if (!isGuest) {
      const newEntry: ScanHistoryItem = {
        id: `scan-${Date.now()}`,
        productId: product.id,
        barcode: product.barcode,
        scannedAt: 'Только что',
        timestamp: Date.now(),
      };
      setHistory((prev) => [
        newEntry,
        ...prev.filter((item) => item.productId !== product.id).slice(0, 19),
      ]);
    }
    navigate('product_detail');
  };

  const toggleFavorite = (productId: string) => {
    setFavoriteIds((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
      showToast(exists ? 'Удалено из избранного' : 'Сохранено в избранное');
      return next;
    });
  };

  const updateActiveProfile = (updater: (p: FamilyProfile) => FamilyProfile) => {
    setProfiles((prev) =>
      prev.map((p) => (p.id === activeProfile.id ? updater(p) : p))
    );
  };

  const handleSaveChildProfile = (childProfile: FamilyProfile) => {
    setProfiles((prev) => {
      const exists = prev.some((p) => p.id === childProfile.id);
      if (exists) {
        return prev.map((p) => (p.id === childProfile.id ? childProfile : p));
      }
      return [...prev, childProfile];
    });
    setActiveProfileId(childProfile.id);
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
        onStartSetup={() => {
          setIsGuest(false);
          navigate('onboarding_step1');
        }}
        onSocialAuth={(provider) => {
          setIsGuest(false);
          setHasCompletedOnboarding(true);
          showToast(
            provider === 'yandex'
              ? 'Вход выполнен через Яндекс ID'
              : 'Вход выполнен через VK ID'
          );
          navigate('scanner', true);
        }}
        onContinueGuest={() => {
          setIsGuest(true);
          setHasCompletedOnboarding(true);
          showToast('Гостевой режим без сохранения истории');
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
        onSwitchProfile={(id) => {
          setActiveProfileId(id);
          const switched = profiles.find((p) => p.id === id);
          if (switched) showToast(`Активный профиль: ${switched.name}`);
        }}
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
            onChangeMode={setShoppingMode}
            onSetupChildProfile={() => navigate('child_profile')}
            onFinish={() => {
              setHasCompletedOnboarding(true);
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
              setHistory([]);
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
            onSwitchProfile={(id) => {
              setActiveProfileId(id);
              const switched = profiles.find((p) => p.id === id);
              if (switched) showToast(`Профиль переключён: ${switched.name}`);
            }}
            onAddChildProfile={() => navigate('child_profile')}
            onEditFilters={() => navigate('onboarding_step1')}
            onNavigate={(s) => {
              if (s === 'report_error') setReportCustomBarcode(undefined);
              navigate(s);
            }}
            historyCount={history.length}
            favoritesCount={favoriteIds.length}
          />
        )}

        {currentScreen === 'report_error' && (
          <ReportErrorScreen
            product={selectedProduct}
            customBarcode={reportCustomBarcode}
            onSubmitReport={(report) => {
              setReports((prev) => [report, ...prev]);
              showToast('Спасибо! Отправлено на модерацию');
              goBack();
            }}
          />
        )}
      </AppShell>

      {/* Non-blocking Toast */}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-inverse-surface text-inverse-on-surface px-4 py-2.5 rounded-full shadow-xl text-xs font-semibold whitespace-nowrap pointer-events-none">
          {toast}
        </div>
      )}
    </>
  );
}
