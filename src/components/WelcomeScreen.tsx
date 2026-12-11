import React, { useState } from 'react';
import { ArrowRight, Cloud, FileArchive, FileText, FlaskConical, ShieldCheck, TrafficCone, UserCircle, X } from 'lucide-react';
import { downloadLocalAsset } from '../utils/downloadFile';
import { BrandEmblem } from './BrandEmblem';
import { OfflineIndicator } from './OfflineIndicator';
import { PWAInstallButton } from './PWAInstallButton';

interface WelcomeScreenProps {
  onStartSetup: () => void;
  onGoogleAuth: () => void;
  onContinueGuest: () => void;
  authBusy?: boolean;
}

export function WelcomeScreen({
  onStartSetup,
  onGoogleAuth,
  onContinueGuest,
  authBusy = false,
}: WelcomeScreenProps) {
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [downloading, setDownloading] = useState<'zip' | 'docx' | null>(null);

  const handleDownload = async (kind: 'zip' | 'docx') => {
    setDownloading(kind);
    try {
      if (kind === 'zip') {
        await downloadLocalAsset('/bezopasny-vybor-android.zip', 'bezopasny-vybor-android.zip');
      } else {
        await downloadLocalAsset('/otchet-bezopasny-vybor.docx', 'otchet-bezopasny-vybor.docx');
      }
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col justify-center px-4 py-8 lg:py-12">
      <div className="max-w-4xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Hero Column */}
        <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left">
          <div className="text-xs font-semibold text-primary tracking-wide mb-4">
            Умный гид по покупкам · Версия 1.0
          </div>

          <div className="relative mb-5">
            <div className="absolute -inset-3 bg-primary-fixed-dim/30 rounded-full blur-xl pointer-events-none" />
            <div className="relative">
              <BrandEmblem size="lg" />
            </div>
          </div>

          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-on-surface mb-3 text-balance">
            Безопасный Выбор
          </h1>
          <p className="text-base text-on-surface-variant leading-relaxed max-w-md mb-6">
            Мгновенная проверка состава, аллергенов и Е-добавок в продуктах питания по штрихкоду.
          </p>

          {/* Onboarding Progress Dots */}
          <div className="flex items-center gap-1.5 mb-6 lg:mb-0">
            <span className="w-6 h-2 rounded-full bg-primary-container" />
            <span className="w-2 h-2 rounded-full bg-surface-variant" />
            <span className="w-2 h-2 rounded-full bg-surface-variant" />
          </div>
        </div>

        {/* Right Benefits & Actions Column */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-surface-container-lowest shadow-sm">
              <div className="w-12 h-12 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                <TrafficCone className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-on-surface">Светофорная оценка</h2>
                  <span className="text-xs font-semibold text-secondary whitespace-nowrap">за 3 сек</span>
                </div>
                <p className="text-xs text-on-surface-variant mt-0.5 leading-normal">
                  Мгновенный красный, жёлтый или зелёный вердикт для безопасности продуктов
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-2xl bg-surface-container-lowest shadow-sm">
              <div className="w-12 h-12 rounded-full bg-primary-fixed text-on-primary-fixed-variant flex items-center justify-center shrink-0">
                <UserCircle className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-bold text-on-surface">Персональный профиль</h2>
                <p className="text-xs text-on-surface-variant mt-0.5 leading-normal">
                  Персональный учёт ваших аллергенов, детских норм и облачная синхронизация семьи
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-2xl bg-surface-container-lowest shadow-sm">
              <div className="w-12 h-12 rounded-full bg-tertiary-fixed text-on-tertiary-fixed-variant flex items-center justify-center shrink-0">
                <FlaskConical className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-bold text-on-surface">Понятные Е-добавки</h2>
                <p className="text-xs text-on-surface-variant mt-0.5 leading-normal">
                  Расшифровка сложных Е-добавок и скрытых компонентов простым языком
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="button"
              onClick={onStartSetup}
              className="w-full h-12 bg-primary-container hover:bg-primary text-on-primary rounded-full font-semibold text-sm flex items-center justify-center gap-2 shadow-md active:scale-[0.99] transition-all cursor-pointer"
            >
              <span>Начать настройку профиля</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              type="button"
              disabled={authBusy}
              onClick={onGoogleAuth}
              className="w-full h-12 bg-surface-container-lowest hover:bg-surface-container-low disabled:opacity-60 text-on-surface rounded-full font-semibold text-sm flex items-center justify-center gap-3 shadow-sm transition-colors cursor-pointer"
            >
              <span className="w-6 h-6 rounded-full bg-surface-container flex items-center justify-center">
                <Cloud className="w-3.5 h-3.5 text-primary" />
              </span>
              <span>
                {authBusy ? 'Подключаем аккаунт Google...' : 'Войти через Google (синхронизация)'}
              </span>
            </button>

            <button
              type="button"
              onClick={onContinueGuest}
              className="w-full py-2.5 text-center text-sm font-medium text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
            >
              Продолжить локально без аккаунта
            </button>

            <PWAInstallButton variant="full" />

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                disabled={downloading !== null}
                onClick={() => handleDownload('zip')}
                className="h-10 px-3 rounded-full bg-surface-container hover:bg-surface-container-high disabled:opacity-60 text-on-surface text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <FileArchive className="w-3.5 h-3.5 text-primary shrink-0" />
                <span className="truncate">
                  {downloading === 'zip' ? 'Скачиваем...' : 'Android Studio (.zip)'}
                </span>
              </button>
              <button
                type="button"
                disabled={downloading !== null}
                onClick={() => handleDownload('docx')}
                className="h-10 px-3 rounded-full bg-surface-container hover:bg-surface-container-high disabled:opacity-60 text-on-surface text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-secondary shrink-0" />
                <span className="truncate">
                  {downloading === 'docx' ? 'Скачиваем...' : 'Отчёт Word (.docx)'}
                </span>
              </button>
            </div>

            <p className="text-center text-xs text-outline px-4">
              Нажимая «Начать», вы соглашаетесь с{' '}
              <button
                type="button"
                onClick={() => setShowPrivacyModal(true)}
                className="text-primary underline font-medium hover:text-primary-container cursor-pointer"
              >
                Политикой конфиденциальности
              </button>
            </p>
          </div>
        </div>
      </div>

      <OfflineIndicator />

      {/* Privacy Policy Modal */}
      {showPrivacyModal && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          onClick={() => setShowPrivacyModal(false)}
        >
          <div
            className="w-full max-w-md bg-surface-container-lowest rounded-3xl p-6 shadow-2xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-bold text-on-surface">Конфиденциальность и 152-ФЗ</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              При входе через Google ваши профили семьи, аллергены, избранное и история сканирований
              синхронизируются в защищённом облачном хранилище Firebase с доступом только для вашего
              аккаунта. В гостевом режиме данные остаются только на вашем устройстве.
            </p>
            <button
              type="button"
              onClick={() => setShowPrivacyModal(false)}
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
