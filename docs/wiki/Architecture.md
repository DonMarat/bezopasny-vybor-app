# Архитектура и стек технологий

## Технологический стек
- **Frontend:** React 19, TypeScript, Vite 8
- **Стилизация:** Tailwind CSS v4 (Material 3 палитра `#005c55` / `#0f766e`)
- **Иконки:** `lucide-react`
- **Аутентификация и БД:** Firebase Authentication (Google Sign-In) + Cloud Firestore (`firebase-applet-config.json`)
- **Локальный кэш:** `localStorage` (`bezopasny_vybor_state_v1`)

## Структура модулей
- `src/App.tsx` — корневой контроллер навигации, состояния профилей и синхронизации.
- `src/types.ts` — доменные модели (`Product`, `FamilyProfile`, `DietaryRules`, `SafetyVerdict`, `ScanHistoryItem`, `ErrorReport`).
- `src/data/products.ts` — каталог товаров, стандартные аллергены и движок `evaluateProductSafety`.
- `src/firebase.ts` — инициализация Firebase SDK, `testConnection()` и структурированный обработчик `handleFirestoreError`.
- `src/services/firestoreSync.ts` — CRUD-операции и санитизация данных перед записью в Firestore.
- `src/components/` — модульные экраны приложения (`WelcomeScreen`, `OnboardingStep1`, `OnboardingStep2`, `ChildProfileScreen`, `ScannerScreen`, `ManualSearchScreen`, `ProductDetailScreen`, `IngredientsBreakdownScreen`, `ComparisonScreen`, `NotFoundScreen`, `HistoryScreen`, `FavoritesScreen`, `ProfileScreen`, `ReportErrorScreen`, `AppShell`, `ErrorBoundary`).
