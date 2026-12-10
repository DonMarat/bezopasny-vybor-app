import React, { useState } from 'react';
import {
  Barcode,
  Camera,
  Check,
  Copy,
  FileScan,
  HelpCircle,
  Package,
  QrCode,
  Search,
  ShieldCheck,
} from 'lucide-react';

interface NotFoundScreenProps {
  barcode: string;
  onManualSearch: () => void;
  onBackToScanner: () => void;
  onSubmitPackagingPhoto: () => void;
}

export function NotFoundScreen({
  barcode,
  onManualSearch,
  onBackToScanner,
  onSubmitPackagingPhoto,
}: NotFoundScreenProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(barcode).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex flex-col items-center text-center max-w-xl mx-auto py-4 gap-6">
      {/* Visual Box & Scanner Graphic */}
      <div className="relative w-36 h-36 rounded-full bg-surface-container-high flex items-center justify-center shadow-sm">
        <div className="relative flex flex-col items-center">
          <div className="relative">
            <Package className="w-16 h-16 text-tertiary" />
            <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-tertiary text-on-tertiary flex items-center justify-center shadow-md">
              <HelpCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 px-2.5 py-0.5 rounded-full bg-surface-container-lowest shadow-xs flex items-center gap-1 text-[11px] font-mono text-on-surface-variant">
            <span>•••• {barcode.slice(-4)}</span>
          </div>
        </div>
      </div>

      {/* Barcode Copy Pill */}
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface-container-high text-on-surface-variant shadow-xs">
        <Barcode className="w-4 h-4 text-primary" />
        <span className="text-xs font-medium">
          Штрихкод: <span className="font-mono font-bold text-on-surface tabular-nums">{barcode}</span>
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Скопировать штрихкод"
          className="text-primary hover:opacity-80 cursor-pointer flex items-center"
        >
          {copied ? <Check className="w-4 h-4 text-secondary" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>

      {/* Headline & Narrative */}
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-bold text-on-surface">Штрихкод пока не найден в базе</h2>
        <p className="text-sm text-on-surface-variant max-w-sm leading-relaxed">
          Этого продукта ещё нет в нашей базе проверенных товаров. Вы можете отправить фото состава или найти товар по названию вручную.
        </p>
      </div>

      {/* Express Analysis Spotlight */}
      <div className="w-full text-left rounded-3xl bg-surface-container-low p-4 shadow-sm flex items-start gap-3.5">
        <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
          <FileScan className="w-6 h-6" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-sm font-bold text-on-surface">Экспресс-анализ состава</span>
            <span className="text-xs font-semibold text-secondary">~5 сек</span>
          </div>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Сделайте фото состава на упаковке — модератор и система распознавания добавят товар и предупредят об аллергенах.
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="w-full flex flex-col gap-2.5">
        <button
          type="button"
          onClick={onSubmitPackagingPhoto}
          className="w-full h-12 rounded-full bg-primary hover:bg-primary-container text-on-primary font-semibold text-sm flex items-center justify-center gap-2 shadow-md active:scale-[0.99] transition-all cursor-pointer"
        >
          <Camera className="w-5 h-5" />
          <span>Сфотографировать состав упаковки</span>
        </button>

        <button
          type="button"
          onClick={onManualSearch}
          className="w-full h-12 rounded-full bg-surface-container-lowest hover:bg-surface-container-low text-primary font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
        >
          <Search className="w-4 h-4" />
          <span>Найти товар по названию вручную</span>
        </button>

        <button
          type="button"
          onClick={onBackToScanner}
          className="w-full h-11 rounded-full text-on-surface-variant hover:text-on-surface font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <QrCode className="w-4 h-4" />
          <span>Вернуться к сканированию</span>
        </button>
      </div>

      <div className="flex items-center justify-center gap-2 text-xs text-on-surface-variant pt-1">
        <ShieldCheck className="w-4 h-4 text-secondary shrink-0" />
        <span>Недавно добавленные товары проходят модерацию экспертами-нутрициологами.</span>
      </div>
    </div>
  );
}
