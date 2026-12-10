import React, { useState } from 'react';
import {
  Camera,
  Check,
  CheckCircle2,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ErrorReport, Product } from '../types';
import { ProductImage } from './BrandEmblem';

interface ReportErrorScreenProps {
  product: Product;
  customBarcode?: string;
  onSubmitReport: (report: ErrorReport) => void;
}

const ISSUE_OPTIONS: {
  value: 'allergen' | 'composition' | 'photo_name';
  title: string;
  subtitle: string;
}[] = [
  {
    value: 'allergen',
    title: 'Не указан аллерген, который есть на упаковке',
    subtitle: 'Высокий приоритет модерации',
  },
  {
    value: 'composition',
    title: 'Производитель изменил состав или Е-добавки',
    subtitle: 'Рецептура, пищевая ценность, калорийность',
  },
  {
    value: 'photo_name',
    title: 'Неверная фотография или название',
    subtitle: 'Опечатка, старый дизайн пачки или объём',
  },
];

export function ReportErrorScreen({
  product,
  customBarcode,
  onSubmitReport,
}: ReportErrorScreenProps) {
  const [issueType, setIssueType] = useState<'allergen' | 'composition' | 'photo_name'>('allergen');
  const [comment, setComment] = useState('');
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const report: ErrorReport = {
      id: `rep-${Date.now()}`,
      productId: product.id,
      productName: customBarcode ? `Товар (${customBarcode})` : product.name,
      issueType,
      comment: comment.trim(),
      photoName: photoName || undefined,
      createdAt: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
    };
    setTimeout(() => {
      onSubmitReport(report);
    }, 900);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 max-w-2xl mx-auto">
      {/* Product Context Card */}
      <div className="bg-surface-container-lowest rounded-2xl p-3.5 flex items-center gap-3.5 shadow-sm">
        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-surface-container shrink-0">
          <ProductImage src={product.image} alt={product.name} />
        </div>
        <div className="min-w-0 flex-1">
          <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
            {customBarcode ? 'Новый штрихкод' : 'Продукт'}
          </span>
          <h2 className="text-base font-bold text-on-surface truncate">
            {customBarcode ? `Добавление товара ${customBarcode}` : product.name}
          </h2>
          <p className="text-xs text-outline truncate font-mono tabular-nums">
            EAN-13: {customBarcode || product.barcode} · {product.brand}
          </p>
        </div>
      </div>

      {/* Issue Type Selection */}
      <div className="flex flex-col gap-2.5">
        <span className="text-base font-bold text-on-surface">Что не так с информацией о товаре?</span>
        <div className="flex flex-col gap-2">
          {ISSUE_OPTIONS.map((opt) => {
            const active = issueType === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setIssueType(opt.value)}
                className={`text-left rounded-2xl p-3.5 flex items-center gap-3 shadow-sm transition-all cursor-pointer ${
                  active ? 'bg-primary-fixed/25' : 'bg-surface-container-lowest hover:bg-surface-container-low'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-highest text-transparent'
                  }`}
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`text-sm ${active ? 'font-bold text-primary' : 'text-on-surface'}`}>
                    {opt.title}
                  </p>
                  <span className="text-xs text-outline">{opt.subtitle}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Photo Upload Dropzone */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-base font-bold text-on-surface">Подтверждающее фото упаковки</span>
          <span className="text-xs font-semibold text-primary">Обязательно</span>
        </div>

        {!photoPreviewUrl ? (
          <label className="relative rounded-2xl p-6 text-center cursor-pointer bg-primary-fixed/15 hover:bg-primary-fixed/25 transition-all shadow-sm flex flex-col items-center justify-center">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
            />
            <div className="w-12 h-12 rounded-full bg-surface-container-lowest shadow-md flex items-center justify-center text-primary mb-2">
              <Camera className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-primary mb-0.5">Сфотографируйте состав на упаковке</p>
            <p className="text-xs text-on-surface-variant max-w-xs">
              Чётко снимите блок ингредиентов, предупреждения и дату изготовления
            </p>
          </label>
        ) : (
          <div className="flex items-center gap-3 w-full bg-surface-container-lowest p-3 rounded-2xl shadow-sm">
            <img
              src={photoPreviewUrl}
              alt="Фото упаковки"
              className="w-14 h-14 rounded-xl object-cover shrink-0"
            />
            <div className="flex flex-col text-left flex-1 min-w-0">
              <span className="text-sm font-bold text-on-surface truncate">{photoName}</span>
              <span className="text-xs text-secondary flex items-center gap-1 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Фото прикреплено</span>
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setPhotoName(null);
                setPhotoPreviewUrl(null);
              }}
              aria-label="Удалить фото"
              className="w-9 h-9 rounded-full bg-surface-container-high text-on-surface flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Comment Input */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="report-comment" className="text-base font-bold text-on-surface">
            Комментарий покупателя
          </label>
          <span className="text-xs text-outline tabular-nums">{comment.length} / 300</span>
        </div>
        <textarea
          id="report-comment"
          rows={3}
          maxLength={300}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="На упаковке написано: может содержать следы кунжута и арахиса..."
          className="w-full bg-surface-container-lowest rounded-2xl p-3.5 text-sm text-on-surface placeholder:text-outline shadow-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
        />
      </div>

      {/* Safety Moderation Note */}
      <div className="bg-primary-fixed/20 rounded-2xl p-3.5 flex items-start gap-3">
        <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0 mt-0.5">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <p className="text-xs text-on-primary-fixed-variant leading-relaxed">
          Все исправления проверяются экспертами-нутрициологами перед обновлением общей базы данных сервиса. Обычно это занимает не более 2 часов.
        </p>
      </div>

      {/* Submit CTA */}
      <button
        type="submit"
        disabled={submitted}
        className={`w-full h-12 rounded-full font-semibold text-sm shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer ${
          submitted
            ? 'bg-secondary text-on-secondary'
            : 'bg-primary-container hover:bg-primary text-on-primary'
        }`}
      >
        {submitted ? (
          <>
            <CheckCircle2 className="w-5 h-5" />
            <span>Данные отправлены экспертам!</span>
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            <span>Отправить на модерацию</span>
          </>
        )}
      </button>
    </form>
  );
}
