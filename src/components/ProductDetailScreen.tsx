import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  Barcode,
  Bookmark,
  BookOpen,
  Check,
  ChevronRight,
  FlaskConical,
  Heart,
  Info,
  Scale,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { evaluateProductSafety } from '../data/products';
import { FamilyProfile, Product } from '../types';
import { ProductImage } from './BrandEmblem';

interface ProductDetailScreenProps {
  product: Product;
  activeProfile: FamilyProfile;
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  onOpenBreakdown: () => void;
  onOpenComparison: () => void;
  onEditProfile: () => void;
  onReportError: () => void;
}

export function ProductDetailScreen({
  product,
  activeProfile,
  isFavorite,
  onToggleFavorite,
  onOpenBreakdown,
  onOpenComparison,
  onEditProfile,
  onReportError,
}: ProductDetailScreenProps) {
  const verdict = evaluateProductSafety(product, activeProfile);

  // Safe Green Layout (Screen 8)
  if (verdict.status === 'green') {
    return (
      <div className="flex flex-col gap-5">
        {/* Green Status Hero Banner */}
        <section className="rounded-3xl bg-secondary-container/35 p-5 shadow-sm flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-secondary text-on-secondary flex items-center justify-center shrink-0 shadow-md">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-secondary mb-1">Безопасно · 0 рисков</div>
            <h2 className="text-xl font-bold text-on-surface text-balance">{verdict.headline}</h2>
            <p className="text-sm text-on-surface-variant mt-1 leading-relaxed">{verdict.summary}</p>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Product Highlight Card */}
          <section className="lg:col-span-7 bg-surface-container-lowest rounded-3xl p-5 shadow-sm flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row gap-4 items-stretch">
              <div className="relative w-full aspect-[16/9] sm:w-48 sm:aspect-square rounded-2xl overflow-hidden bg-surface-container shrink-0">
                <ProductImage src={product.image} alt={product.name} />
                <span className="absolute top-2 left-2 bg-surface-container-lowest/90 backdrop-blur-md text-on-surface text-xs font-bold px-2.5 py-0.5 rounded-full shadow-sm">
                  {product.weight}
                </span>
              </div>

              <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-on-surface-variant mb-1">
                    <span className="truncate">
                      {product.brand} · {product.categoryLabel}
                    </span>
                    {product.isOrganic && <span className="text-secondary font-semibold shrink-0">Органик</span>}
                  </div>
                  <h3 className="text-lg font-bold text-on-surface leading-snug">{product.name}</h3>
                  <p className="text-xs text-on-surface-variant font-mono mt-1 tabular-nums">
                    Штрихкод: {product.barcode}
                  </p>
                </div>

                {/* 3 Nutrition Metrics */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-surface-container-low rounded-2xl p-2.5 text-center">
                    <span className="block text-[11px] text-on-surface-variant">Калории</span>
                    <span className="text-base font-bold text-on-surface tabular-nums">
                      {product.nutrition.calories}
                    </span>
                    <span className="block text-[11px] text-on-surface-variant">ккал</span>
                  </div>
                  <div className="bg-surface-container-low rounded-2xl p-2.5 text-center">
                    <span className="block text-[11px] text-on-surface-variant">Сахар</span>
                    <span className="text-base font-bold text-secondary tabular-nums">
                      {product.nutrition.sugar} г
                    </span>
                    <span className="block text-[11px] text-secondary font-medium">Низкий</span>
                  </div>
                  <div className="bg-surface-container-low rounded-2xl p-2.5 text-center">
                    <span className="block text-[11px] text-on-surface-variant">Белок</span>
                    <span className="text-base font-bold text-on-surface tabular-nums">
                      {product.nutrition.protein} г
                    </span>
                    <span className="block text-[11px] text-on-surface-variant">на 100 г</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-surface-variant/40">
              <div className="flex items-center justify-between mb-1.5">
                <h4 className="text-sm font-bold text-on-surface">Состав продукта</h4>
                <span className="text-xs font-semibold text-secondary">Проверено</span>
              </div>
              <p className="text-sm text-on-surface-variant leading-relaxed">{product.ingredientsText}</p>
            </div>
          </section>

          {/* Right Column: Advantages, Filter Compatibility & CTAs */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <section className="bg-surface-container-lowest rounded-3xl p-5 shadow-sm flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h4 className="text-base font-bold text-on-surface">Преимущества состава</h4>
                <span className="text-xs font-semibold text-secondary">Проверено базой</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                {product.advantages.map((adv, idx) => (
                  <div key={idx} className="flex items-center gap-3 bg-surface-container-low p-3 rounded-2xl">
                    <div className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-on-surface truncate">{adv.title}</div>
                      <div className="text-xs text-on-surface-variant truncate">{adv.subtitle}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Filter Match */}
            <section className="bg-surface-container-low rounded-3xl p-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-on-surface">Совместимость с фильтрами</span>
                <span className="text-xs font-bold text-secondary tabular-nums">100%</span>
              </div>
              <p className="text-xs text-on-surface-variant">
                Проверено для профиля «{activeProfile.name}» ({activeProfile.allergens.length} аллергена)
              </p>
            </section>

            {/* Actions */}
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onOpenBreakdown}
                className="w-full h-12 rounded-full bg-primary-container hover:bg-primary text-on-primary flex items-center justify-between px-5 shadow-sm font-semibold text-sm transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  <span>Посмотреть полный состав и КБЖУ</span>
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenComparison}
                className="w-full h-12 rounded-full border border-primary text-primary bg-surface hover:bg-primary/10 flex items-center justify-between px-5 font-semibold text-sm transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Scale className="w-4 h-4" />
                  <span>Сравнить с другим товаром</span>
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onToggleFavorite(product.id)}
                className={`w-full h-11 rounded-full flex items-center justify-center gap-2 font-semibold text-sm transition-colors cursor-pointer ${
                  isFavorite
                    ? 'bg-error-container text-on-error-container'
                    : 'bg-surface-container-high text-on-surface hover:bg-surface-container-highest'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                <span>{isFavorite ? 'В избранном' : 'Сохранить в избранное'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="bg-surface-container-low rounded-2xl p-3.5 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Info className="w-5 h-5 text-outline shrink-0 mt-0.5" />
            <p className="text-xs text-outline leading-relaxed">
              Внимание: Оценка носит исключительно ознакомительный характер и не является медицинской рекомендацией. Всегда сверяйте состав на физической упаковке.
            </p>
          </div>
          <button
            type="button"
            onClick={onReportError}
            className="text-xs font-semibold text-primary hover:underline shrink-0 cursor-pointer"
          >
            Неточность?
          </button>
        </div>
      </div>
    );
  }

  // Red / Yellow Verdict Layout (Screen 3 + reference screenshot)
  const isRed = verdict.status === 'red';

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Product Identity + Traffic-Light Verdict */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* Product Identity Card */}
          <section className="bg-surface-container-lowest rounded-3xl p-4 sm:p-5 shadow-sm flex flex-col gap-4">
            <div className="flex gap-4 items-start">
              <div className="relative w-24 h-24 rounded-2xl overflow-hidden bg-surface-container-high shrink-0">
                <ProductImage src={product.image} alt={product.name} />
                <span className="absolute top-1.5 left-1.5 bg-surface-container-highest/90 backdrop-blur-sm rounded-full px-2 py-0.5 text-[11px] font-bold text-on-surface">
                  {product.weight}
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-xs text-on-surface-variant font-medium truncate">
                  {product.brand} · {product.categoryLabel}
                </div>
                <h2 className="text-lg font-bold text-on-surface leading-snug mt-0.5">{product.name}</h2>
                <div className="mt-2.5 inline-flex items-center gap-1.5 bg-surface-container px-3 py-1 rounded-full">
                  <Barcode className="w-4 h-4 text-on-surface-variant" />
                  <span className="text-xs font-mono font-bold text-on-surface tabular-nums">
                    {product.barcode}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Glance 3-Column Metrics */}
            <div className="grid grid-cols-3 gap-2 bg-surface-container-low rounded-2xl p-2">
              <div className="flex flex-col items-center justify-center p-2 text-center">
                <span className="text-[11px] text-on-surface-variant">Аллергены</span>
                <span
                  className={`text-sm font-bold flex items-center gap-1 mt-0.5 tabular-nums ${
                    verdict.matchedAllergens.length > 0 ? 'text-error' : 'text-secondary'
                  }`}
                >
                  {verdict.matchedAllergens.length > 0 ? (
                    <>
                      <XCircle className="w-4 h-4" />
                      {verdict.matchedAllergens.length} совп.
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />0 совп.
                    </>
                  )}
                </span>
              </div>

              <div className="flex flex-col items-center justify-center p-2 text-center bg-surface-container-lowest rounded-xl shadow-xs">
                <span className="text-[11px] text-on-surface-variant">Добавки E</span>
                <span
                  className={`text-sm font-bold flex items-center gap-1 mt-0.5 ${
                    product.additives.length > 0 ? 'text-tertiary' : 'text-secondary'
                  }`}
                >
                  {product.additives.length > 0 ? (
                    <>
                      <AlertTriangle className="w-4 h-4" />
                      {product.additives[0].code}
                    </>
                  ) : (
                    'Нет'
                  )}
                </span>
              </div>

              <div className="flex flex-col items-center justify-center p-2 text-center">
                <span className="text-[11px] text-on-surface-variant">Калории</span>
                <span className="text-sm font-bold text-on-surface mt-0.5 tabular-nums">
                  {product.nutrition.calories} ккал
                </span>
              </div>
            </div>
          </section>

          {/* Main Traffic-Light Verdict Card */}
          <section
            className={`rounded-3xl p-5 shadow-sm flex flex-col gap-3.5 ${
              isRed
                ? 'bg-error-container text-on-error-container'
                : 'bg-tertiary-fixed text-on-tertiary-fixed'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div
                className={`px-3.5 py-1.5 rounded-full inline-flex items-center gap-1.5 text-sm font-bold shadow-sm ${
                  isRed ? 'bg-error text-on-error' : 'bg-tertiary text-on-tertiary'
                }`}
              >
                <ShieldAlert className="w-4 h-4" />
                <span>{verdict.headline}</span>
              </div>
            </div>

            <p className="text-sm text-on-surface leading-relaxed">{verdict.summary}</p>

            {/* Matched Allergens & Additives */}
            <div className="flex flex-wrap gap-2">
              {verdict.matchedAllergens.map((m) => (
                <span
                  key={m.id}
                  className="bg-error text-on-error px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold shadow-xs"
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{m.label} (ваш аллерген)</span>
                </span>
              ))}

              {product.additives
                .filter((a) => a.safetyLevel !== 'safe')
                .map((add) => (
                  <span
                    key={add.code}
                    className="bg-tertiary text-on-tertiary px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold shadow-xs"
                  >
                    <FlaskConical className="w-3.5 h-3.5" />
                    <span>{add.name}</span>
                  </span>
                ))}

              {product.allergens
                .filter((id) => !verdict.matchedAllergens.some((m) => m.id === id))
                .map((id) => (
                  <span
                    key={id}
                    className="bg-surface-container-highest text-on-surface-variant px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold"
                  >
                    <span>{product.allergenLabels[id] || id}</span>
                  </span>
                ))}
            </div>

            <div
              className={`pt-2 flex items-center gap-1.5 text-xs font-bold ${
                isRed ? 'text-error' : 'text-tertiary'
              }`}
            >
              <Ban className="w-4 h-4 shrink-0" />
              <span>{verdict.guidance}</span>
            </div>
          </section>
        </div>

        {/* Right Column: Filter Context + Actions + Disclaimer */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Interactive Allergen Profile Context */}
          <section className="bg-surface-container-lowest rounded-3xl p-4 shadow-sm flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-primary-fixed text-primary flex items-center justify-center shrink-0">
                <UserCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-on-surface">Ваш фильтр рисков</div>
                <div className="text-xs text-on-surface-variant truncate">
                  Профиль: «{activeProfile.name}»
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onEditProfile}
              className="text-primary font-semibold text-xs flex items-center gap-0.5 shrink-0 hover:underline cursor-pointer"
            >
              <span>Изменить</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </section>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onOpenBreakdown}
              className="w-full h-12 bg-primary-container hover:bg-primary text-on-primary rounded-full font-semibold text-sm shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Подробный разбор состава и Е-кодов</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onOpenComparison}
              className="w-full h-12 bg-secondary-container/60 hover:bg-secondary-container text-on-secondary-container rounded-full font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Scale className="w-4 h-4" />
              <span>Сравнить с безопасным аналогом</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(product.id)}
              className={`w-full h-12 rounded-full font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                isFavorite
                  ? 'bg-error-container text-on-error-container'
                  : 'bg-surface-container-high hover:bg-surface-container-highest text-on-surface'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isFavorite ? 'fill-current' : 'text-tertiary'}`} />
              <span>{isFavorite ? 'В избранном' : 'Сохранить в избранное'}</span>
            </button>
          </div>

          {/* Disclaimer + Report Error */}
          <div className="bg-surface-container-low rounded-2xl p-4 flex flex-col gap-2.5">
            <div className="flex items-start gap-2.5">
              <Info className="w-5 h-5 text-outline shrink-0 mt-0.5" />
              <p className="text-xs text-outline leading-relaxed">
                Внимание: Оценка носит исключительно ознакомительный характер и не является медицинской рекомендацией. Всегда сверяйте состав на физической упаковке.
              </p>
            </div>
            <button
              type="button"
              onClick={onReportError}
              className="text-xs font-semibold text-primary hover:underline self-start ml-7 cursor-pointer"
            >
              Сообщить о неточности состава
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
