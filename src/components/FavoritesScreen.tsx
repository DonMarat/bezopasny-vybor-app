import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Baby,
  Check,
  Heart,
  QrCode,
  RotateCcw,
  Search,
  SearchX,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { evaluateProductSafety, PRODUCTS } from '../data/products';
import { FamilyProfile, Product, ProductCategory } from '../types';
import { ProductImage } from './BrandEmblem';

interface FavoritesScreenProps {
  favoriteIds: string[];
  activeProfile: FamilyProfile;
  profiles: FamilyProfile[];
  onToggleFavorite: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickScan: () => void;
}

export function FavoritesScreen({
  favoriteIds,
  activeProfile,
  profiles,
  onToggleFavorite,
  onSelectProduct,
  onQuickScan,
}: FavoritesScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<'all' | ProductCategory>('all');

  const childProfile = profiles.find((p) => p.isChild);

  const favoriteProducts = useMemo(() => {
    return PRODUCTS.filter((p) => favoriteIds.includes(p.id));
  }, [favoriteIds]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return favoriteProducts.filter((p) => {
      const catMatch = category === 'all' || p.category === category;
      const queryMatch =
        !q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [favoriteProducts, category, searchQuery]);

  const counts = useMemo(() => {
    return {
      all: favoriteProducts.length,
      bread: favoriteProducts.filter((p) => p.category === 'bread').length,
      dairy: favoriteProducts.filter((p) => p.category === 'dairy').length,
      drinks: favoriteProducts.filter((p) => p.category === 'drinks').length,
    };
  }, [favoriteProducts]);

  return (
    <div className="flex flex-col gap-5">
      {/* Header Counter & Search */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <h2 className="text-xl font-bold text-on-surface">Сохранённые</h2>
            <span className="text-xs font-bold text-primary tabular-nums">
              {favoriteProducts.length} товара
            </span>
          </div>
        </div>

        <div className="flex items-center w-full h-11 bg-surface-container-lowest rounded-full px-4 shadow-sm">
          <SlidersHorizontal className="w-4 h-4 text-outline mr-2.5 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Искать в сохранённых продуктах..."
            className="w-full bg-transparent text-sm text-on-surface placeholder:text-outline focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-outline hover:text-on-surface cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {[
          { id: 'all' as const, label: `Все (${counts.all})` },
          { id: 'bread' as const, label: `Хлеб и злаки (${counts.bread})` },
          { id: 'dairy' as const, label: `Молочные (${counts.dairy})` },
          { id: 'drinks' as const, label: `Напитки (${counts.drinks})` },
        ].map((chip) => {
          const active = category === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => setCategory(chip.id)}
              className={`shrink-0 h-9 px-4 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                active
                  ? 'bg-primary-container text-on-primary shadow-sm'
                  : 'bg-surface-container-lowest text-on-surface-variant shadow-sm hover:bg-surface-container-low'
              }`}
            >
              {active && <Check className="w-3.5 h-3.5" />}
              <span>{chip.label}</span>
            </button>
          );
        })}
      </div>

      {/* Product Feed */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((product) => {
            const verdict = evaluateProductSafety(product, activeProfile);
            const childVerdict = childProfile
              ? evaluateProductSafety(product, childProfile)
              : null;

            return (
              <div
                key={product.id}
                onClick={() => onSelectProduct(product)}
                className="bg-surface-container-lowest rounded-3xl p-4 shadow-sm hover:shadow-md active:scale-[0.99] transition-all cursor-pointer flex flex-col justify-between gap-3"
              >
                <div className="flex gap-3.5">
                  <div className="relative w-22 h-22 shrink-0 rounded-2xl overflow-hidden bg-surface-container-low">
                    <ProductImage src={product.image} alt={product.name} />
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[11px] font-semibold text-outline uppercase tracking-wider block truncate">
                          {product.brand} · {product.weight}
                        </span>
                        <h3 className="text-base font-bold text-on-surface truncate mt-0.5">
                          {product.shortName}
                        </h3>
                      </div>

                      <button
                        type="button"
                        aria-label="Удалить из избранного"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(product.id);
                        }}
                        className="w-9 h-9 -mr-1 -mt-1 rounded-full flex items-center justify-center hover:bg-surface-container text-error cursor-pointer shrink-0"
                      >
                        <Heart className="w-5 h-5 fill-current" />
                      </button>
                    </div>

                    <div
                      className={`mt-1 text-xs font-semibold flex items-center gap-1 ${
                        verdict.status === 'green'
                          ? 'text-secondary'
                          : verdict.status === 'yellow'
                          ? 'text-tertiary'
                          : 'text-error'
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span className="truncate">
                        {verdict.status === 'green'
                          ? 'Полностью безопасно (0 рисков)'
                          : verdict.status === 'yellow'
                          ? 'Есть нюансы состава'
                          : 'Содержит аллерген'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom Context Row */}
                <div className="pt-2.5 px-3 py-2 bg-surface-container-low/70 rounded-2xl flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0 text-xs font-medium text-primary">
                    {childProfile && childVerdict?.status === 'green' ? (
                      <>
                        <Baby className="w-4 h-4 shrink-0" />
                        <span className="truncate">Подходит для {childProfile.name}</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4 shrink-0" />
                        <span className="truncate">Проверено в каталоге</span>
                      </>
                    )}
                  </div>
                  <span className="text-primary-container text-xs font-semibold flex items-center gap-0.5 shrink-0">
                    <span>Состав</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-10 px-4 text-center bg-surface-container-lowest rounded-3xl shadow-sm">
          <div className="w-16 h-16 rounded-full bg-primary-fixed/40 flex items-center justify-center mb-3 text-primary">
            <SearchX className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-on-surface">Ничего не найдено</h3>
          <p className="text-xs text-outline mt-1 max-w-[240px]">
            Попробуйте выбрать другую категорию или изменить поисковый запрос.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategory('all');
            }}
            className="mt-4 px-5 h-10 rounded-full bg-primary-container text-on-primary text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Сбросить фильтры</span>
          </button>
        </div>
      )}

      {/* Bottom Quick Scan Banner */}
      <div className="bg-primary-container text-on-primary rounded-3xl p-4 sm:p-5 flex items-center justify-between gap-4 shadow-md">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-full bg-on-primary/15 flex items-center justify-center shrink-0">
            <Search className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h4 className="text-sm sm:text-base font-bold truncate">Проверить состав в магазине?</h4>
            <p className="text-xs text-on-primary-container truncate">Наведите камеру на штрихкод</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onQuickScan}
          className="shrink-0 px-4 h-10 rounded-full bg-surface-container-lowest text-primary font-semibold text-xs shadow-sm flex items-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
        >
          <span>Скан</span>
          <QrCode className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
