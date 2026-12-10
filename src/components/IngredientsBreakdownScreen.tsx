import React from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  FlaskConical,
  Info,
  MessageSquareWarning,
  SearchCheck,
  Utensils,
} from 'lucide-react';
import { evaluateProductSafety } from '../data/products';
import { FamilyProfile, Product } from '../types';
import { ProductImage } from './BrandEmblem';

interface IngredientsBreakdownScreenProps {
  product: Product;
  activeProfile: FamilyProfile;
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  onReportError: () => void;
}

export function IngredientsBreakdownScreen({
  product,
  activeProfile,
  isFavorite,
  onToggleFavorite,
  onReportError,
}: IngredientsBreakdownScreenProps) {
  const verdict = evaluateProductSafety(product, activeProfile);

  const sugarHigh = product.nutrition.sugar > 15;
  const sugarPercent = Math.min(100, Math.round((product.nutrition.sugar / 40) * 100));
  const calPercent = Math.min(100, Math.round((product.nutrition.calories / 700) * 100));
  const fatPercent = Math.min(100, Math.round((product.nutrition.fat / 40) * 100));

  return (
    <div className="flex flex-col gap-6">
      {/* Top Product Context Card */}
      <section className="bg-surface-container-lowest rounded-3xl p-4 shadow-sm flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl overflow-hidden bg-surface-container shrink-0">
          <ProductImage src={product.image} alt={product.name} />
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-[11px] font-bold text-primary uppercase tracking-wider">{product.brand}</span>
          <h2 className="text-base font-bold text-on-surface truncate">{product.name}</h2>
          <div className="text-xs text-on-surface-variant mt-0.5">
            {verdict.status === 'red'
              ? 'Содержит аллерген из профиля'
              : verdict.status === 'yellow'
              ? 'Есть компоненты внимания'
              : 'Подходит для вашего профиля'}
          </div>
        </div>
        <button
          type="button"
          onClick={() => onToggleFavorite(product.id)}
          aria-label="Сохранить в избранное"
          className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
            isFavorite
              ? 'bg-primary-fixed text-primary'
              : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
          }`}
        >
          <Bookmark className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Block 1: Full Ingredients Matrix */}
        <section className="lg:col-span-7 bg-surface-container-lowest rounded-3xl p-5 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-on-surface flex items-center gap-2">
              <SearchCheck className="w-5 h-5 text-primary" />
              <span>Полный состав по маркировке</span>
            </h3>
            <span className="text-xs font-semibold text-on-surface-variant">{product.standard}</span>
          </div>

          <div className="bg-surface-container-low rounded-2xl p-4 text-sm text-on-surface leading-relaxed">
            {product.ingredientTokens.map((token, idx) => {
              const isProfileMatch =
                token.allergenId && activeProfile.allergens.includes(token.allergenId);
              if (isProfileMatch) {
                return (
                  <span
                    key={idx}
                    className="bg-error-container text-on-error-container font-semibold px-2 py-0.5 rounded-full inline-flex items-center gap-1 mx-0.5"
                  >
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>{token.text}</span>
                  </span>
                );
              }
              if (token.riskType === 'caution' || token.additiveCode) {
                return (
                  <span
                    key={idx}
                    className="bg-tertiary-fixed text-on-tertiary-fixed font-semibold px-2 py-0.5 rounded-full inline-flex items-center gap-1 mx-0.5"
                  >
                    <Info className="w-3.5 h-3.5 shrink-0" />
                    <span>{token.text}</span>
                  </span>
                );
              }
              return <React.Fragment key={idx}>{token.text}</React.Fragment>;
            })}
          </div>

          {/* Color Legend */}
          <div className="flex flex-col gap-1.5 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-error">Красный:</span>
              <span className="text-on-surface-variant">Аллерген из вашего персонального профиля</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-tertiary">Жёлтый:</span>
              <span className="text-on-surface-variant">Спорная Е-добавка или компонент внимания</span>
            </div>
          </div>

          {/* Nutritional Values Grid */}
          <div className="pt-3 border-t border-surface-container-high">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-on-surface flex items-center gap-2">
                <Utensils className="w-5 h-5 text-primary" />
                <span>Пищевая ценность</span>
              </h3>
              <span className="text-xs text-on-surface-variant">на 100 грамм</span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="bg-surface-container-low rounded-2xl p-3 flex flex-col items-center text-center">
                <span className="text-[11px] font-bold text-on-surface-variant mb-1">Калории</span>
                <span className="text-xl font-bold text-on-surface tabular-nums">
                  {product.nutrition.calories}
                </span>
                <span className="text-xs text-on-surface-variant mb-2">ккал</span>
                <div className="w-full bg-surface-container-highest rounded-full h-1.5 overflow-hidden">
                  <div className="bg-primary h-full rounded-full" style={{ width: `${calPercent}%` }} />
                </div>
              </div>

              <div className="bg-surface-container-low rounded-2xl p-3 flex flex-col items-center text-center">
                <span className="text-[11px] font-bold text-on-surface-variant mb-1">Сахар</span>
                <span
                  className={`text-xl font-bold tabular-nums ${
                    sugarHigh ? 'text-tertiary-container' : 'text-secondary'
                  }`}
                >
                  {product.nutrition.sugar} г
                </span>
                <span
                  className={`text-[11px] font-semibold mb-2 ${
                    sugarHigh ? 'text-tertiary' : 'text-secondary'
                  }`}
                >
                  {sugarHigh ? 'Высокий' : 'В норме'}
                </span>
                <div className="w-full bg-surface-container-highest rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      sugarHigh ? 'bg-tertiary-container' : 'bg-secondary'
                    }`}
                    style={{ width: `${Math.max(8, sugarPercent)}%` }}
                  />
                </div>
              </div>

              <div className="bg-surface-container-low rounded-2xl p-3 flex flex-col items-center text-center">
                <span className="text-[11px] font-bold text-on-surface-variant mb-1">Жиры</span>
                <span className="text-xl font-bold text-on-surface tabular-nums">
                  {product.nutrition.fat} г
                </span>
                <span className="text-xs text-secondary font-medium mb-2">Умеренно</span>
                <div className="w-full bg-surface-container-highest rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-secondary-container h-full rounded-full"
                    style={{ width: `${Math.max(8, fatPercent)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Block 2: Food Additives (E-Codes) */}
        <section className="lg:col-span-5 flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-base font-bold text-on-surface flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-primary" />
              <span>Пищевые добавки (Е-коды)</span>
            </h3>
            <span className="text-xs font-bold text-primary tabular-nums">
              {product.additives.length} найдено
            </span>
          </div>

          {product.additives.length > 0 ? (
            <div className="flex flex-col gap-3">
              {product.additives.map((add) => {
                const isSafe = add.safetyLevel === 'safe';
                return (
                  <div key={add.code} className="bg-surface-container-lowest rounded-3xl p-4 shadow-sm flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                            isSafe
                              ? 'bg-secondary-container text-on-secondary-container'
                              : 'bg-tertiary-fixed text-on-tertiary-fixed'
                          }`}
                        >
                          E
                        </span>
                        <div>
                          <h4 className="text-sm font-bold text-on-surface">{add.name}</h4>
                          <span className="text-xs text-on-surface-variant">{add.category}</span>
                        </div>
                      </div>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 ${
                          isSafe
                            ? 'bg-secondary-container text-on-secondary-container'
                            : 'bg-tertiary-fixed text-on-tertiary-fixed'
                        }`}
                      >
                        {add.badgeLabel}
                      </span>
                    </div>
                    <p className="text-xs text-on-surface-variant bg-surface-container-low p-3 rounded-2xl leading-relaxed">
                      {add.description}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-surface-container-lowest rounded-3xl p-5 shadow-sm flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-secondary shrink-0" />
              <div>
                <div className="text-sm font-bold text-on-surface">Е-добавки отсутствуют</div>
                <div className="text-xs text-on-surface-variant">
                  В маркировке товара не указаны искусственные красители и консерванты.
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onReportError}
            className="w-full h-11 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <MessageSquareWarning className="w-4 h-4 text-primary" />
            <span>Состав на упаковке отличается? Сообщить</span>
          </button>
        </section>
      </div>
    </div>
  );
}
