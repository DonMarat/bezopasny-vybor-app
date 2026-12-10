import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Barcode,
  ChevronRight,
  Delete,
  QrCode,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import { evaluateProductSafety, PRODUCTS } from '../data/products';
import { FamilyProfile, Product } from '../types';
import { ProductImage } from './BrandEmblem';

interface ManualSearchScreenProps {
  initialQuery?: string;
  activeProfile: FamilyProfile;
  onSelectProduct: (product: Product) => void;
  onNotFound: (barcode: string) => void;
  onBackToScanner: () => void;
}

export function ManualSearchScreen({
  initialQuery = '',
  activeProfile,
  onSelectProduct,
  onNotFound,
  onBackToScanner,
}: ManualSearchScreenProps) {
  const [mode, setMode] = useState<'name' | 'code'>(
    initialQuery && !/^\d+$/.test(initialQuery) ? 'name' : 'code'
  );
  const [query, setQuery] = useState(initialQuery || (mode === 'code' ? '4607001234567' : ''));
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS;
    return PRODUCTS.filter(
      (p) =>
        p.barcode.includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
    );
  }, [query]);

  const handleDigit = (digit: string) => {
    if (query.length < 13) {
      setQuery((prev) => (/^\d*$/.test(prev) ? prev + digit : digit));
    }
  };

  const handleBackspace = () => {
    setQuery((prev) => prev.slice(0, -1));
  };

  const handleSwitchMode = (nextMode: 'name' | 'code') => {
    setMode(nextMode);
    if (nextMode === 'name' && /^\d+$/.test(query)) {
      setQuery('Печенье овсяное');
    } else if (nextMode === 'code' && !/^\d+$/.test(query)) {
      setQuery('4607001234567');
    }
  };

  const previewVerdict = previewProduct
    ? evaluateProductSafety(previewProduct, activeProfile)
    : null;

  return (
    <div className="flex flex-col gap-5">
      {/* Top Search & Mode Switcher */}
      <div className="flex flex-col gap-3 max-w-3xl mx-auto w-full">
        <div className="w-full bg-surface-container-lowest rounded-full shadow-sm px-4 py-2.5 flex items-center justify-between gap-3 focus-within:ring-2 focus-within:ring-primary/30">
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <Barcode className="w-5 h-5 text-primary shrink-0" />
            {mode === 'name' ? (
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Введите название или марку..."
                className="w-full bg-transparent text-base font-semibold text-on-surface placeholder:text-outline focus:outline-none"
              />
            ) : (
              <div className="flex items-center min-w-0 flex-1">
                <span className="font-mono text-base font-bold text-on-surface tracking-wide truncate tabular-nums">
                  {query || 'Введите цифры штрихкода'}
                </span>
                <span className="w-[2px] h-5 bg-primary ml-1 rounded-full animate-pulse shrink-0" />
              </div>
            )}
          </div>

          {query.length > 0 && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Очистить ввод"
              className="w-9 h-9 rounded-full flex items-center justify-center text-outline hover:bg-surface-container transition-colors cursor-pointer"
            >
              <XCircle className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Mode Segmented Control */}
        <div className="flex items-center p-1 bg-surface-container rounded-full">
          <button
            type="button"
            onClick={() => handleSwitchMode('name')}
            className={`flex-1 py-2 px-3 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              mode === 'name'
                ? 'bg-primary-container text-on-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>По названию товара</span>
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('code')}
            className={`flex-1 py-2 px-3 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              mode === 'code'
                ? 'bg-primary-container text-on-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span># По цифрам (EAN-13)</span>
          </button>
        </div>
      </div>

      {/* Responsive Split: Results Left, Numeric Keypad Right on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className={`${mode === 'code' ? 'lg:col-span-7' : 'lg:col-span-12'} flex flex-col gap-3`}>
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-semibold text-on-surface-variant flex items-center gap-1.5">
              <Search className="w-4 h-4 text-primary" />
              <span>Найденные совпадения в каталоге</span>
            </h2>
            <span className="text-xs font-bold text-primary tabular-nums">{matches.length} товара</span>
          </div>

          {matches.length > 0 ? (
            <div className="flex flex-col gap-2.5">
              {matches.map((product) => {
                const verdict = evaluateProductSafety(product, activeProfile);
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => setPreviewProduct(product)}
                    className="w-full text-left bg-surface-container-lowest rounded-2xl p-3.5 shadow-sm hover:shadow-md active:scale-[0.99] transition-all flex items-center gap-3.5 cursor-pointer"
                  >
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-surface-container shrink-0">
                      <ProductImage src={product.image} alt={product.name} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-bold text-on-surface truncate">{product.name}</h3>
                      <p className="text-xs text-outline truncate mt-0.5 font-mono tabular-nums">
                        {product.barcode} · {product.brand}
                      </p>
                      <div className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold">
                        {verdict.status === 'red' ? (
                          <span className="text-error flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Риск: {verdict.matchedAllergens.map((a) => a.label).join(', ')}
                          </span>
                        ) : verdict.status === 'yellow' ? (
                          <span className="text-tertiary flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            {verdict.cautionReasons[0]}
                          </span>
                        ) : (
                          <span className="text-secondary flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            0 критических рисков
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center text-primary shrink-0">
                      <ChevronRight className="w-5 h-5" />
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="bg-surface-container-lowest rounded-2xl p-6 text-center shadow-sm flex flex-col items-center gap-3">
              <p className="text-sm font-semibold text-on-surface">
                По запросу «{query}» совпадений не найдено
              </p>
              <p className="text-xs text-on-surface-variant max-w-xs">
                Вы можете распознать состав упаковки по фото или вернуться к каталогу.
              </p>
              <button
                type="button"
                onClick={() => onNotFound(query || '4609876543210')}
                className="h-11 px-5 rounded-full bg-primary-container text-on-primary text-sm font-semibold cursor-pointer"
              >
                Открыть экран «Товар не найден»
              </button>
            </div>
          )}

          <div className="flex items-center justify-between px-3.5 py-2.5 bg-surface-container-low rounded-2xl text-xs text-on-surface-variant">
            <span>База ГОСТ / ЕАС онлайн (1.4M SKU)</span>
            <span className="font-semibold tabular-nums">99.8% точность</span>
          </div>
        </div>

        {/* Numeric Keypad in Code Mode */}
        {mode === 'code' && (
          <div className="lg:col-span-5 bg-surface-container-low rounded-3xl p-3 shadow-sm">
            <div className="grid grid-cols-3 gap-2">
              {[
                { num: '1', sub: '' },
                { num: '2', sub: 'ABC' },
                { num: '3', sub: 'DEF' },
                { num: '4', sub: 'GHI' },
                { num: '5', sub: 'JKL' },
                { num: '6', sub: 'MNO' },
                { num: '7', sub: 'PQRS' },
                { num: '8', sub: 'TUV' },
                { num: '9', sub: 'WXYZ' },
              ].map((k) => (
                <button
                  key={k.num}
                  type="button"
                  onClick={() => handleDigit(k.num)}
                  className="h-13 rounded-xl bg-surface-container-lowest hover:bg-surface-container-high active:scale-95 shadow-xs flex flex-col items-center justify-center transition-all cursor-pointer"
                >
                  <span className="text-lg font-bold text-on-surface leading-none">{k.num}</span>
                  {k.sub && <span className="text-[9px] text-outline mt-0.5">{k.sub}</span>}
                </button>
              ))}

              <button
                type="button"
                onClick={onBackToScanner}
                aria-label="Вернуться к сканеру"
                className="h-13 rounded-xl flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high active:scale-95 transition-all cursor-pointer"
              >
                <QrCode className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={() => handleDigit('0')}
                className="h-13 rounded-xl bg-surface-container-lowest hover:bg-surface-container-high active:scale-95 shadow-xs flex items-center justify-center transition-all cursor-pointer"
              >
                <span className="text-lg font-bold text-on-surface">0</span>
              </button>
              <button
                type="button"
                onClick={handleBackspace}
                aria-label="Стереть символ"
                className="h-13 rounded-xl flex items-center justify-center text-on-surface hover:bg-surface-container-high active:scale-95 transition-all cursor-pointer"
              >
                <Delete className="w-6 h-6" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Quick Product Preview Modal Sheet */}
      {previewProduct && previewVerdict && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setPreviewProduct(null)}
        >
          <div
            className="w-full max-w-md bg-surface-container-lowest rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl flex flex-col gap-4 pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-surface-container-highest rounded-full self-center sm:hidden" />

            <div className="flex items-start justify-between gap-3">
              <div>
                <div
                  className={`text-xs font-bold mb-1 ${
                    previewVerdict.status === 'red'
                      ? 'text-error'
                      : previewVerdict.status === 'yellow'
                      ? 'text-tertiary'
                      : 'text-secondary'
                  }`}
                >
                  {previewVerdict.headline}
                </div>
                <h3 className="text-lg font-bold text-on-surface leading-snug">{previewProduct.name}</h3>
                <span className="text-xs text-outline font-mono">
                  {previewProduct.barcode} · {previewProduct.brand}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewProduct(null)}
                className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-surface-container-low rounded-2xl flex items-center gap-3">
              <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0">
                <ProductImage src={previewProduct.image} alt={previewProduct.name} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-on-surface">Результат для профиля «{activeProfile.name}»</div>
                <div className="text-xs text-on-surface-variant mt-0.5 line-clamp-2">
                  {previewVerdict.summary}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-xs font-bold text-on-surface-variant">Состав продукта</span>
              <p className="text-xs text-on-surface leading-relaxed bg-surface-container-low/60 p-3 rounded-2xl">
                {previewProduct.ingredientsText}
              </p>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  const chosen = previewProduct;
                  setPreviewProduct(null);
                  onSelectProduct(chosen);
                }}
                className="flex-1 h-12 rounded-full bg-primary-container hover:bg-primary text-on-primary font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Открыть карточку</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setPreviewProduct(null);
                  onBackToScanner();
                }}
                aria-label="Назад к сканеру"
                className="w-12 h-12 rounded-full bg-surface-container text-primary flex items-center justify-center cursor-pointer"
              >
                <QrCode className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
