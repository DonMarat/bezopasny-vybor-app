import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Flashlight,
  FlashlightOff,
  HelpCircle,
  Keyboard,
  Mic,
  QrCode,
  Search,
  SlidersHorizontal,
  Video,
  X,
} from 'lucide-react';
import { evaluateProductSafety, PRODUCTS } from '../data/products';
import { FamilyProfile, Product } from '../types';
import { ProductImage } from './BrandEmblem';

interface ScannerScreenProps {
  activeProfile: FamilyProfile;
  onScanProduct: (product: Product) => void;
  onScanUnknown: (barcode: string) => void;
  onOpenManualSearch: (initialQuery?: string) => void;
  onOpenFilters: () => void;
}

export function ScannerScreen({
  activeProfile,
  onScanProduct,
  onScanUnknown,
  onOpenManualSearch,
  onOpenFilters,
}: ScannerScreenProps) {
  const [torchOn, setTorchOn] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [liveCameraActive, setLiveCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [previewIndex, setPreviewIndex] = useState(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const detectedProduct = PRODUCTS[previewIndex] || PRODUCTS[0];
  const verdict = evaluateProductSafety(detectedProduct, activeProfile);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const toggleLiveCamera = async () => {
    if (liveCameraActive) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      setLiveCameraActive(false);
      setCameraError(null);
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Камера недоступна в браузере — используйте быстрый выбор штрихкода ниже');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setLiveCameraActive(true);
      setCameraError(null);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch {
      setCameraError('Доступ к камере не выдан — выберите штрихкод для проверки ниже');
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onOpenManualSearch(searchQuery.trim());
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Top Utility Context Bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="text-[11px] font-bold text-primary uppercase tracking-wider block">
            Умный видоискатель
          </span>
          <h2 className="text-lg font-bold text-on-surface truncate">Сканер продуктов</h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setTorchOn(!torchOn)}
            aria-label={torchOn ? 'Выключить фонарик' : 'Включить фонарик'}
            className={`w-11 h-11 rounded-full flex items-center justify-center shadow-sm transition-all active:scale-95 cursor-pointer ${
              torchOn
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            {torchOn ? <FlashlightOff className="w-5 h-5" /> : <Flashlight className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            aria-label="Справка по сканированию"
            className="w-11 h-11 rounded-full bg-surface-container text-on-surface-variant hover:bg-surface-container-high flex items-center justify-center shadow-sm transition-all active:scale-95 cursor-pointer"
          >
            <HelpCircle className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Search Pill Input */}
      <form
        onSubmit={handleSearchSubmit}
        className="h-12 w-full bg-surface-container-lowest rounded-full shadow-sm flex items-center px-4 gap-2.5 focus-within:shadow-md transition-shadow"
      >
        <Search className="w-5 h-5 text-primary shrink-0" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Поиск по названию или штрихкоду..."
          className="bg-transparent flex-1 text-sm text-on-surface placeholder:text-outline outline-none min-w-0"
        />
        <button
          type="button"
          onClick={() => onOpenManualSearch('Печенье')}
          aria-label="Быстрый голосовой запрос"
          className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
        >
          <Mic className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onOpenFilters}
          aria-label="Фильтры состава"
          className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </form>

      {/* Main Responsive Split: Viewfinder Left, Live Recognition & Quick Samples Right on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Camera Viewfinder */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div
            className={`relative rounded-3xl overflow-hidden h-[360px] sm:h-[390px] shadow-md flex flex-col items-center justify-between p-4 select-none transition-colors ${
              torchOn ? 'bg-[#1f2625]' : 'bg-inverse-surface'
            }`}
          >
            {liveCameraActive && (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="absolute inset-0 w-full h-full object-cover opacity-80"
              />
            )}

            <div className="absolute inset-0 bg-gradient-to-b from-inverse-surface/80 via-transparent to-inverse-surface/90 pointer-events-none" />

            {/* Top HUD Info */}
            <div className="relative z-10 flex items-center gap-2 bg-inverse-surface/75 backdrop-blur-md px-4 py-1.5 rounded-full shadow-sm">
              <span className="text-xs font-semibold text-inverse-on-surface tracking-wide">
                {liveCameraActive ? 'Живая камера активна · EAN/QR' : 'Автофокус активен · EAN/QR'}
              </span>
            </div>

            {/* Reticle Frame with Laser Beam */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => onScanProduct(detectedProduct)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onScanProduct(detectedProduct);
              }}
              title="Нажмите для мгновенного разбора распознанного штрихкода"
              className="relative z-10 w-[270px] h-[170px] flex items-center justify-center cursor-pointer group"
            >
              <div className="absolute -top-1 -left-1 w-8 h-8 rounded-tl-2xl border-t-4 border-l-4 border-primary-container" />
              <div className="absolute -top-1 -right-1 w-8 h-8 rounded-tr-2xl border-t-4 border-r-4 border-primary-container" />
              <div className="absolute -bottom-1 -left-1 w-8 h-8 rounded-bl-2xl border-b-4 border-l-4 border-primary-container" />
              <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-br-2xl border-b-4 border-r-4 border-primary-container" />

              <div className="w-full h-full rounded-2xl bg-primary-container/10 backdrop-blur-[1px] relative overflow-hidden flex flex-col items-center justify-center p-3">
                <div className="absolute left-0 right-0 top-0 h-[3px] bg-gradient-to-r from-transparent via-primary-fixed to-transparent shadow-[0_0_12px_#80d5cb] animate-scan-beam" />

                {/* Procedural EAN-13 Barcode */}
                <div className="flex flex-col items-center bg-surface-container-lowest/95 px-3 py-2 rounded-2xl shadow-sm group-hover:scale-105 transition-transform">
                  <div className="flex items-end h-10 gap-[2.5px] px-1">
                    {[2, 1, 3, 1, 4, 2, 1, 2, 3, 1, 2, 4, 1, 2, 3, 1, 2].map((w, idx) => (
                      <span
                        key={idx}
                        style={{ width: `${w}px` }}
                        className={`${idx % 5 === 0 ? 'h-full' : 'h-8'} bg-on-surface block`}
                      />
                    ))}
                  </div>
                  <span className="font-mono text-[11px] font-bold tracking-[0.18em] text-on-surface mt-1 tabular-nums">
                    {detectedProduct.barcode.replace(/(\d)(\d{6})(\d{6})/, '$1 $2 $3')}
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Controls inside Viewfinder */}
            <div className="relative z-10 flex flex-col items-center gap-2">
              <div className="bg-inverse-surface/75 backdrop-blur-md px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm">
                <QrCode className="w-4 h-4 text-primary-fixed" />
                <span className="text-xs text-inverse-on-surface">
                  Наведите камеру или нажмите на штрихкод
                </span>
              </div>
              <button
                type="button"
                onClick={toggleLiveCamera}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/30 hover:bg-primary/45 backdrop-blur-md text-primary-fixed border border-primary-fixed/30 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Video className="w-3.5 h-3.5" />
                <span>{liveCameraActive ? 'Остановить камеру' : 'Включить живую камеру'}</span>
              </button>
              {cameraError && (
                <span className="text-[11px] text-tertiary-fixed text-center px-2">{cameraError}</span>
              )}
            </div>
          </div>

          {/* Manual Code Entry Button */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => onOpenManualSearch('')}
              className="h-11 px-6 rounded-full bg-surface-container-high hover:bg-surface-container-highest text-on-surface flex items-center gap-2 text-sm font-semibold shadow-sm active:scale-95 transition-all cursor-pointer"
            >
              <Keyboard className="w-4 h-4 text-primary" />
              <span>Ввести штрихкод вручную</span>
            </button>
          </div>
        </div>

        {/* Right Column: Detected Product + Test Samples */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Recognized Product Detection Card */}
          <button
            type="button"
            onClick={() => onScanProduct(detectedProduct)}
            className="w-full text-left group bg-surface-container-lowest rounded-3xl p-4 shadow-md hover:shadow-lg active:scale-[0.99] transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2.5 text-xs">
              <span
                className={`font-bold flex items-center gap-1.5 ${
                  verdict.status === 'red'
                    ? 'text-error'
                    : verdict.status === 'yellow'
                    ? 'text-tertiary'
                    : 'text-secondary'
                }`}
              >
                {verdict.status === 'green' ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <AlertTriangle className="w-4 h-4" />
                )}
                Товар распознан
              </span>
              <span className="text-outline font-mono tabular-nums">EAN-13 · 99%</span>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-2xl overflow-hidden bg-surface-container-low shrink-0 shadow-sm">
                <ProductImage src={detectedProduct.image} alt={detectedProduct.name} />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-base font-bold text-on-surface truncate group-hover:text-primary transition-colors">
                  {detectedProduct.name}
                </h3>
                <p className="text-xs text-on-surface-variant truncate mt-0.5">
                  {detectedProduct.brand} · {detectedProduct.weight}
                </p>
                <div
                  className={`text-xs font-semibold mt-1 truncate ${
                    verdict.status === 'red'
                      ? 'text-error'
                      : verdict.status === 'yellow'
                      ? 'text-tertiary'
                      : 'text-secondary'
                  }`}
                >
                  {verdict.status === 'red'
                    ? `Риск: ${verdict.matchedAllergens.map((a) => a.label).join(', ')}`
                    : verdict.status === 'yellow'
                    ? verdict.cautionReasons[0] || 'Есть нюансы состава'
                    : 'Безопасно для профиля'}
                </div>
              </div>

              <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary flex items-center justify-center shrink-0 shadow-sm group-hover:translate-x-1 transition-transform">
                <ArrowRight className="w-5 h-5" />
              </div>
            </div>
          </button>

          {/* Quick Demo Barcodes Switcher */}
          <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-on-surface-variant">Быстрая проверка штрихкодов</span>
              <span className="text-[11px] text-outline">Для профиля: {activeProfile.name}</span>
            </div>

            <div className="flex flex-col gap-2">
              {PRODUCTS.slice(0, 4).map((p, idx) => {
                const v = evaluateProductSafety(p, activeProfile);
                const selected = idx === previewIndex;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPreviewIndex(idx)}
                    className={`w-full flex items-center justify-between gap-2 p-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                      selected
                        ? 'bg-primary-fixed/40 text-on-primary-fixed'
                        : 'bg-surface-container-low/70 hover:bg-surface-container text-on-surface'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold truncate">{p.shortName}</div>
                      <div className="text-[11px] font-mono text-outline tabular-nums">{p.barcode}</div>
                    </div>
                    <span
                      className={`text-[11px] font-bold shrink-0 ${
                        v.status === 'red'
                          ? 'text-error'
                          : v.status === 'yellow'
                          ? 'text-tertiary'
                          : 'text-secondary'
                      }`}
                    >
                      {v.status === 'red' ? 'Красный' : v.status === 'yellow' ? 'Жёлтый' : 'Зелёный'}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => onScanUnknown('4609876543210')}
                className="w-full flex items-center justify-between gap-2 p-2.5 rounded-xl bg-surface-container-low/70 hover:bg-surface-container text-left transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-on-surface">Неизвестный товар</div>
                  <div className="text-[11px] font-mono text-outline tabular-nums">4609876543210</div>
                </div>
                <span className="text-[11px] font-semibold text-primary shrink-0">Проверить</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Help Modal */}
      {helpOpen && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          onClick={() => setHelpOpen(false)}
        >
          <div
            className="w-full max-w-md bg-surface-container-lowest rounded-3xl p-6 shadow-2xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-on-surface">Как работает сканер</h3>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <ul className="text-sm text-on-surface-variant space-y-2 leading-relaxed">
              <li>1. Выберите или отсканируйте штрихкод EAN-13 в видоискателе.</li>
              <li>2. Если штрихкод повреждён, нажмите «Ввести штрихкод вручную».</li>
              <li>3. Приложение сверит состав и Е-добавки с вашим активным профилем и выдаст светофорный вердикт.</li>
            </ul>
            <button
              type="button"
              onClick={() => setHelpOpen(false)}
              className="w-full h-11 rounded-full bg-primary-container text-on-primary font-semibold text-sm cursor-pointer"
            >
              Понятно
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
