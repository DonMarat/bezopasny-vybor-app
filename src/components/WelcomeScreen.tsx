import React, { useState } from 'react';
import { ArrowRight, FlaskConical, ShieldCheck, TrafficCone, UserCircle, X } from 'lucide-react';
import { BrandEmblem } from './BrandEmblem';

interface WelcomeScreenProps {
  onStartSetup: () => void;
  onSocialAuth: (provider: 'yandex' | 'vk') => void;
  onContinueGuest: () => void;
}

export function WelcomeScreen({ onStartSetup, onSocialAuth, onContinueGuest }: WelcomeScreenProps) {
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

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
                  Персональный учёт ваших аллергенов, детских норм и индивидуальных диет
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
              onClick={() => setShowAuthModal(true)}
              className="w-full h-12 bg-surface-container-lowest hover:bg-surface-container-low text-on-surface rounded-full font-semibold text-sm flex items-center justify-center gap-3 shadow-sm transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <span className="w-6 h-6 rounded-full bg-[#FC3F1D] text-white flex items-center justify-center text-xs font-bold">
                  Я
                </span>
                <span className="w-6 h-6 rounded-full bg-[#0077FF] text-white flex items-center justify-center text-[10px] font-extrabold">
                  VK
                </span>
              </span>
              <span>Войти через Яндекс ID / VK ID</span>
            </button>

            <button
              type="button"
              onClick={onContinueGuest}
              className="w-full py-2.5 text-center text-sm font-medium text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
            >
              Продолжить как гость (без сохранения истории)
            </button>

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

      {/* Social Auth Quick Sign-In Sheet */}
      {showAuthModal && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          onClick={() => setShowAuthModal(false)}
        >
          <div
            className="w-full max-w-md bg-surface-container-lowest rounded-3xl p-6 shadow-2xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-on-surface">Быстрый вход</h3>
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-on-surface-variant">
              Выберите сервис для входа с готовым профилем Анны М. и сохранёнными фильтрами семьи.
            </p>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowAuthModal(false);
                  onSocialAuth('yandex');
                }}
                className="w-full h-12 rounded-full bg-[#FC3F1D] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-95 cursor-pointer"
              >
                <span className="font-bold text-base">Я</span>
                <span>Войти с Яндекс ID</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAuthModal(false);
                  onSocialAuth('vk');
                }}
                className="w-full h-12 rounded-full bg-[#0077FF] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-95 cursor-pointer"
              >
                <span className="font-extrabold text-xs">VK</span>
                <span>Войти с VK ID</span>
              </button>
            </div>
          </div>
        </div>
      )}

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
              Ваши настройки аллергенов, профили семьи и история сканирований хранятся локально в защищённом хранилище
              устройства без передачи третьим лицам. Оценка состава носит справочный характер и не заменяет консультацию
              врача.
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
