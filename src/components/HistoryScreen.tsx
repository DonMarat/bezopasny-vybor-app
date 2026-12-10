import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Check,
  Clock,
  Download,
  History,
  Search,
  Shield,
  Trash2,
  X,
} from 'lucide-react';
import { evaluateProductSafety, PRODUCTS, STANDARD_ALLERGENS } from '../data/products';
import { FamilyProfile, Product, ScanHistoryItem } from '../types';
import { ProductImage } from './BrandEmblem';

interface HistoryScreenProps {
  history: ScanHistoryItem[];
  favoriteIds: string[];
  activeProfile: FamilyProfile;
  onSelectProduct: (product: Product) => void;
  onToggleFavorite: (productId: string) => void;
  onClearHistory: () => void;
  onSwitchToFavorites: () => void;
}

export function HistoryScreen({
  history,
  favoriteIds,
  activeProfile,
  onSelectProduct,
  onToggleFavorite,
  onClearHistory,
  onSwitchToFavorites,
}: HistoryScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'danger' | 'safe' | 'warning'>('all');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const enrichedItems = useMemo(() => {
    return history
      .map((item) => {
        const product = PRODUCTS.find((p) => p.id === item.productId);
        if (!product) return null;
        const verdict = evaluateProductSafety(product, activeProfile);
        return { item, product, verdict };
      })
      .filter((x): x is { item: ScanHistoryItem; product: Product; verdict: ReturnType<typeof evaluateProductSafety> } => Boolean(x));
  }, [history, activeProfile]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedItems.filter(({ product, verdict }) => {
      const matchesQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.brand.toLowerCase().includes(q) ||
        product.barcode.includes(q);
      if (!matchesQuery) return false;

      if (filter === 'danger') return verdict.status === 'red';
      if (filter === 'safe') return verdict.status === 'green';
      if (filter === 'warning') return verdict.status === 'red' || verdict.status === 'yellow';
      return true;
    });
  }, [enrichedItems, searchQuery, filter]);

  const activeAllergenNames = activeProfile.allergens
    .map((id) => STANDARD_ALLERGENS.find((a) => a.id === id)?.label.split(' ')[0] || id)
    .join(', ');

  const handleExport = () => {
    const lines = enrichedItems.map(({ item, product, verdict }) => {
      const statusLabel =
        verdict.status === 'red' ? 'ОПАСНО' : verdict.status === 'yellow' ? 'ОСТОРОЖНО' : 'БЕЗОПАСНО';
      return `${item.scannedAt} | ${product.name} (${product.barcode}) | ${statusLabel}`;
    });
    const content = `Отчёт проверок («Безопасный Выбор»)\nПрофиль: ${activeProfile.name}\n\n${lines.join('\n')}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bezopasny-vybor-history.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Top Segmented Switch: History vs Favorites */}
      <div className="bg-surface-container-high p-1 rounded-2xl flex items-center max-w-md">
        <button
          type="button"
          className="flex-1 py-2 px-3 rounded-xl text-xs font-bold text-on-primary bg-primary-container shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <History className="w-4 h-4" />
          <span>История</span>
        </button>
        <button
          type="button"
          onClick={onSwitchToFavorites}
          className="flex-1 py-2 px-3 rounded-xl text-xs font-semibold text-on-surface-variant hover:text-on-surface flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Bookmark className="w-4 h-4" />
          <span className="tabular-nums">Избранное ({favoriteIds.length})</span>
        </button>
      </div>

      {/* Search + Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1 flex items-center bg-surface-container-lowest border border-outline-variant/50 rounded-full px-4 h-11 shadow-xs focus-within:border-primary-container transition-colors">
          <Search className="w-4 h-4 text-outline mr-2.5 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Поиск по отсканированным..."
            className="w-full bg-transparent text-xs sm:text-sm text-on-surface placeholder:text-outline focus:outline-none"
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

        {/* Active Profile Strip */}
        <div className="bg-surface-container-high/70 border border-outline-variant/40 rounded-full px-3.5 py-2 flex items-center gap-2 text-xs shrink-0">
          <Shield className="w-4 h-4 text-primary shrink-0" />
          <span className="text-on-surface-variant truncate">
            Фильтр: <strong className="text-on-surface">{activeAllergenNames || 'Нет ограничений'}</strong>
          </span>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {[
          { id: 'all' as const, label: 'Все' },
          { id: 'danger' as const, label: 'Только опасные' },
          { id: 'safe' as const, label: 'Только безопасные' },
          { id: 'warning' as const, label: 'С рисками' },
        ].map((chip) => {
          const active = filter === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => setFilter(chip.id)}
              className={`h-9 px-3.5 rounded-full text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
                active
                  ? 'bg-primary-container text-on-primary shadow-xs'
                  : 'bg-surface-container-lowest border border-outline-variant/50 text-on-surface-variant hover:bg-surface-container-low'
              }`}
            >
              {active && <Check className="w-3.5 h-3.5" />}
              <span>{chip.label}</span>
            </button>
          );
        })}
      </div>

      {/* Cards Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map(({ item, product, verdict }) => {
            const isFav = favoriteIds.includes(product.id);
            return (
              <article
                key={item.id}
                onClick={() => onSelectProduct(product)}
                className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm border border-outline-variant/40 flex flex-col gap-3 cursor-pointer hover:shadow-md active:scale-[0.99] transition-all"
              >
                <div className="flex items-start gap-3">
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-surface-container shrink-0">
                    <ProductImage src={product.image} alt={product.name} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[11px] text-outline font-medium truncate">
                        {product.brand} · {product.weight}
                      </span>
                      <button
                        type="button"
                        aria-label="В избранное"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(product.id);
                        }}
                        className={`p-1 -m-1 rounded-full cursor-pointer transition-colors ${
                          isFav ? 'text-primary' : 'text-outline hover:text-primary'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    <h2 className="text-sm font-bold text-on-surface truncate mt-0.5">{product.name}</h2>

                    <div
                      className={`mt-1.5 text-xs font-bold truncate ${
                        verdict.status === 'red'
                          ? 'text-error'
                          : verdict.status === 'yellow'
                          ? 'text-tertiary'
                          : 'text-secondary'
                      }`}
                    >
                      {verdict.status === 'red'
                        ? `Аллерген: ${verdict.matchedAllergens.map((a) => a.label).join(', ')}`
                        : verdict.status === 'yellow'
                        ? verdict.cautionReasons[0]
                        : 'Безопасно, 0 рисков для профиля'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-outline pt-2.5 border-t border-surface-container-low">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{item.scannedAt}</span>
                  </span>
                  <span className="text-primary-container font-semibold flex items-center gap-1">
                    <span>Подробнее</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="bg-surface-container-lowest rounded-2xl p-8 text-center shadow-sm flex flex-col items-center gap-2">
          <History className="w-8 h-8 text-outline" />
          <p className="text-sm font-bold text-on-surface">Записей не найдено</p>
          <p className="text-xs text-on-surface-variant">
            Отсканируйте продукты или сбросьте активные фильтры.
          </p>
        </div>
      )}

      {/* Export / Clear Actions */}
      {history.length > 0 && (
        <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="h-10 px-4 rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Экспорт отчёта</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="h-10 px-4 rounded-full border border-error/25 bg-error-container/40 text-error hover:bg-error-container/70 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Очистить историю</span>
          </button>
        </div>
      )}

      {/* Confirm Clear Modal */}
      {confirmClearOpen && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          onClick={() => setConfirmClearOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-surface-container-lowest rounded-3xl p-6 shadow-2xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-on-surface">Очистить историю?</h3>
            <p className="text-sm text-on-surface-variant">
              Все записи о прошлых сканированиях будут удалены с этого устройства.
            </p>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className="flex-1 h-11 rounded-full bg-surface-container text-on-surface font-semibold text-sm cursor-pointer"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearHistory();
                  setConfirmClearOpen(false);
                }}
                className="flex-1 h-11 rounded-full bg-error text-on-error font-semibold text-sm cursor-pointer"
              >
                Очистить
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
