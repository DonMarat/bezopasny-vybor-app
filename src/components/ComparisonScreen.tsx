import React, { useState } from 'react';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Flame,
  FlaskConical,
  Search,
  ShieldCheck,
  ShoppingCart,
  Star,
  ThumbsDown,
  Utensils,
  X,
  XCircle,
} from 'lucide-react';
import { evaluateProductSafety, PRODUCTS } from '../data/products';
import { FamilyProfile, Product } from '../types';
import { ProductImage } from './BrandEmblem';

interface ComparisonScreenProps {
  baseProduct: Product;
  activeProfile: FamilyProfile;
  onSelectSafeProduct: (product: Product) => void;
}

export function ComparisonScreen({
  baseProduct,
  activeProfile,
  onSelectSafeProduct,
}: ComparisonScreenProps) {
  const defaultAlt =
    PRODUCTS.find((p) => p.id === baseProduct.safeAlternativeId) ||
    PRODUCTS.find((p) => p.id !== baseProduct.id && evaluateProductSafety(p, activeProfile).status === 'green') ||
    PRODUCTS.find((p) => p.id !== baseProduct.id) ||
    PRODUCTS[0];

  const [altProduct, setAltProduct] = useState<Product>(defaultAlt);
  const [bannerVisible, setBannerVisible] = useState(true);
  const [pickerOpen, setPickerOpen] = useState(false);

  const leftVerdict = evaluateProductSafety(baseProduct, activeProfile);
  const rightVerdict = evaluateProductSafety(altProduct, activeProfile);

  const sugarDiffPercent =
    baseProduct.nutrition.sugar > 0
      ? Math.round(
          ((altProduct.nutrition.sugar - baseProduct.nutrition.sugar) /
            baseProduct.nutrition.sugar) *
            100
        )
      : 0;

  const calDiffPercent =
    baseProduct.nutrition.calories > 0
      ? Math.round(
          ((altProduct.nutrition.calories - baseProduct.nutrition.calories) /
            baseProduct.nutrition.calories) *
            100
        )
      : 0;

  return (
    <div className="flex flex-col gap-5">
      {/* Smart Alternative Alert Banner */}
      {bannerVisible && (
        <div className="bg-secondary-container/35 rounded-2xl p-3.5 flex items-center gap-3 shadow-sm">
          <div className="w-9 h-9 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-on-surface truncate">Умная альтернатива найдена</p>
            <p className="text-[11px] text-on-surface-variant truncate">
              Безопасно для профиля «{activeProfile.name}»
            </p>
          </div>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            className="text-xs font-bold text-primary px-2 py-1 cursor-pointer"
          >
            OK
          </button>
        </div>
      )}

      {/* Split Comparison Hero */}
      <section className="relative bg-surface-container-lowest rounded-3xl p-5 shadow-sm">
        <div className="grid grid-cols-2 gap-4 items-start">
          {/* Left Product */}
          <div className="flex flex-col items-center text-center min-w-0">
            <div className="relative w-full aspect-square max-w-[140px] rounded-2xl overflow-hidden bg-surface-container-low mb-2.5 shadow-inner">
              <ProductImage src={baseProduct.image} alt={baseProduct.name} />
              <span className="absolute top-1.5 left-1.5 bg-surface-container-highest/90 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] font-bold text-on-surface-variant">
                Текущий
              </span>
            </div>
            <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider truncate w-full">
              {baseProduct.brand}
            </p>
            <h2 className="text-sm font-bold text-on-surface leading-tight line-clamp-2 mt-0.5 min-h-[38px]">
              {baseProduct.shortName}
            </h2>
            <div
              className={`mt-2 inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold w-full max-w-[180px] ${
                leftVerdict.status === 'red'
                  ? 'bg-error-container text-on-error-container'
                  : leftVerdict.status === 'yellow'
                  ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                  : 'bg-secondary-container text-on-secondary-container'
              }`}
            >
              {leftVerdict.status === 'green' ? (
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Ban className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="truncate">
                {leftVerdict.status === 'red'
                  ? 'Опасно · Аллерген'
                  : leftVerdict.status === 'yellow'
                  ? 'Осторожно'
                  : 'Безопасно'}
              </span>
            </div>
          </div>

          {/* Central VS Badge */}
          <div className="absolute left-1/2 top-16 -translate-x-1/2 z-10 w-9 h-9 rounded-full bg-primary-container text-on-primary font-bold text-xs flex items-center justify-center shadow-md">
            VS
          </div>

          {/* Right Product */}
          <div className="flex flex-col items-center text-center min-w-0">
            <div className="relative w-full aspect-square max-w-[140px] rounded-2xl overflow-hidden bg-surface-container-low mb-2.5 shadow-inner">
              <ProductImage src={altProduct.image} alt={altProduct.name} />
              <span className="absolute top-1.5 right-1.5 bg-secondary/90 backdrop-blur-md text-on-secondary px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums">
                {rightVerdict.matchPercent}%
              </span>
            </div>
            <p className="text-[11px] font-bold text-primary uppercase tracking-wider truncate w-full">
              {altProduct.brand}
            </p>
            <h2 className="text-sm font-bold text-on-surface leading-tight line-clamp-2 mt-0.5 min-h-[38px]">
              {altProduct.shortName}
            </h2>
            <div
              className={`mt-2 inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold w-full max-w-[180px] ${
                rightVerdict.status === 'red'
                  ? 'bg-error-container text-on-error-container'
                  : rightVerdict.status === 'yellow'
                  ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                  : 'bg-secondary-container text-on-secondary-container'
              }`}
            >
              {rightVerdict.status === 'green' ? (
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="truncate">
                {rightVerdict.status === 'green'
                  ? 'Безопасно · Чисто'
                  : rightVerdict.status === 'yellow'
                  ? 'Умеренный риск'
                  : 'Есть аллерген'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Parameter Comparison Matrix */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-base font-bold text-on-surface">Сопоставление состава</h3>
          <span className="text-xs text-on-surface-variant">5 параметров</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* 1. Allergens */}
          <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm">
            <div className="text-xs font-semibold text-on-surface-variant flex items-center gap-1.5 mb-2.5">
              <AlertTriangle className="w-4 h-4 text-primary" />
              <span>Аллергены для вашего профиля</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div
                className={`p-2.5 rounded-xl flex items-start gap-1.5 ${
                  leftVerdict.matchedAllergens.length > 0
                    ? 'bg-error-container/45'
                    : 'bg-secondary-container/40'
                }`}
              >
                {leftVerdict.matchedAllergens.length > 0 ? (
                  <XCircle className="w-4 h-4 text-error shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                )}
                <span className="text-xs font-medium text-on-surface leading-tight">
                  {leftVerdict.matchedAllergens.length > 0
                    ? leftVerdict.matchedAllergens.map((a) => a.label).join(', ')
                    : 'Аллергенов нет'}
                </span>
              </div>
              <div
                className={`p-2.5 rounded-xl flex items-start gap-1.5 ${
                  rightVerdict.matchedAllergens.length > 0
                    ? 'bg-error-container/45'
                    : 'bg-secondary-container/40'
                }`}
              >
                {rightVerdict.matchedAllergens.length > 0 ? (
                  <XCircle className="w-4 h-4 text-error shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                )}
                <span className="text-xs font-medium text-on-surface leading-tight">
                  {rightVerdict.matchedAllergens.length > 0
                    ? rightVerdict.matchedAllergens.map((a) => a.label).join(', ')
                    : 'Аллергенов не обнаружено'}
                </span>
              </div>
            </div>
          </div>

          {/* 2. Sugar */}
          <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm">
            <div className="text-xs font-semibold text-on-surface-variant flex items-center gap-1.5 mb-2.5">
              <Utensils className="w-4 h-4 text-primary" />
              <span>Сахар на 100 г</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-tertiary-fixed/45 p-2.5 rounded-xl">
                <div className="text-sm font-bold text-tertiary tabular-nums">
                  {baseProduct.nutrition.sugar} г
                </div>
                <div className="text-[11px] text-on-surface-variant mt-0.5">
                  {baseProduct.nutrition.sugar > 15 ? 'Высокий уровень' : 'Умеренный уровень'}
                </div>
              </div>
              <div className="bg-secondary-container/40 p-2.5 rounded-xl">
                <div className="text-sm font-bold text-secondary tabular-nums">
                  {altProduct.nutrition.sugar} г
                </div>
                <div className="text-[11px] text-on-surface-variant mt-0.5 tabular-nums">
                  {sugarDiffPercent < 0 ? `Ниже (${sugarDiffPercent}%)` : 'Низкий уровень'}
                </div>
              </div>
            </div>
          </div>

          {/* 3. E-Additives */}
          <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm">
            <div className="text-xs font-semibold text-on-surface-variant flex items-center gap-1.5 mb-2.5">
              <FlaskConical className="w-4 h-4 text-primary" />
              <span>Пищевые добавки (Е-коды)</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-surface-container p-2.5 rounded-xl">
                <div className="text-xs font-bold text-on-surface tabular-nums">
                  {baseProduct.additives.length} добавки
                </div>
                <div className="text-[11px] text-on-surface-variant mt-0.5 line-clamp-2">
                  {baseProduct.additives.length > 0
                    ? baseProduct.additives.map((a) => a.name).join(', ')
                    : 'Без добавок'}
                </div>
              </div>
              <div className="bg-secondary-container/40 p-2.5 rounded-xl">
                <div className="text-xs font-bold text-secondary tabular-nums">
                  {altProduct.additives.length} добавок
                </div>
                <div className="text-[11px] text-on-surface-variant mt-0.5 line-clamp-2">
                  {altProduct.additives.length > 0
                    ? altProduct.additives.map((a) => a.name).join(', ')
                    : 'Без красителей и консервантов'}
                </div>
              </div>
            </div>
          </div>

          {/* 4. Calories */}
          <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm">
            <div className="text-xs font-semibold text-on-surface-variant flex items-center gap-1.5 mb-2.5">
              <Flame className="w-4 h-4 text-primary" />
              <span>Калорийность (ккал / 100 г)</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-surface-container-low p-3 rounded-xl flex items-baseline justify-between">
                <span className="text-base font-bold text-on-surface tabular-nums">
                  {baseProduct.nutrition.calories}
                </span>
                <span className="text-xs text-on-surface-variant">ккал</span>
              </div>
              <div className="bg-secondary-container/30 p-3 rounded-xl flex items-baseline justify-between">
                <span className="text-base font-bold text-secondary tabular-nums">
                  {altProduct.nutrition.calories} ккал
                </span>
                {calDiffPercent < 0 && (
                  <span className="text-xs font-bold text-secondary tabular-nums">
                    {calDiffPercent}%
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 5. Final Verdict */}
        <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-semibold text-on-surface-variant mb-2.5">
            Оценка для вашего профиля
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-error-container/45 p-3 rounded-xl flex items-center gap-2">
              <ThumbsDown className="w-4 h-4 text-error shrink-0" />
              <span className="text-xs font-bold text-on-error-container">
                {leftVerdict.status === 'red' ? 'Не рекомендуется' : 'Есть ограничения'}
              </span>
            </div>
            <div className="bg-secondary-container p-3 rounded-xl flex items-center gap-2">
              <Star className="w-4 h-4 text-secondary shrink-0 fill-current" />
              <span className="text-xs font-bold text-on-secondary-container">
                {rightVerdict.status === 'green' ? 'Отличный выбор' : 'Лучше текущего'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTAs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        <button
          type="button"
          onClick={() => onSelectSafeProduct(altProduct)}
          className="w-full h-12 bg-primary-container hover:bg-primary text-on-primary rounded-full font-semibold text-sm flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>Выбрать безопасный аналог</span>
        </button>

        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="w-full h-12 bg-surface-container-high hover:bg-surface-container-highest text-primary rounded-full font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Search className="w-4 h-4" />
          <span>Искать другие аналоги</span>
        </button>
      </div>

      {/* Alternative Picker Modal */}
      {pickerOpen && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="w-full max-w-md bg-surface-container-lowest rounded-3xl p-5 shadow-2xl flex flex-col gap-3 max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-on-surface">Выберите товар для сравнения</h3>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col gap-2">
              {PRODUCTS.filter((p) => p.id !== baseProduct.id).map((candidate) => {
                const v = evaluateProductSafety(candidate, activeProfile);
                return (
                  <button
                    key={candidate.id}
                    type="button"
                    onClick={() => {
                      setAltProduct(candidate);
                      setPickerOpen(false);
                    }}
                    className="flex items-center gap-3 p-3 rounded-2xl bg-surface-container-low hover:bg-surface-container text-left transition-colors cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                      <ProductImage src={candidate.image} alt={candidate.name} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold text-on-surface truncate">{candidate.name}</div>
                      <div
                        className={`text-xs font-semibold ${
                          v.status === 'green'
                            ? 'text-secondary'
                            : v.status === 'yellow'
                            ? 'text-tertiary'
                            : 'text-error'
                        }`}
                      >
                        {v.status === 'green' ? 'Безопасно' : v.status === 'yellow' ? 'Умеренно' : 'Аллерген'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
