import React, { useState } from 'react';
import { Baby, Barcode, Check, PlusCircle, ShieldCheck, Users } from 'lucide-react';

interface OnboardingStep2Props {
  userName: string;
  onChangeName: (name: string) => void;
  shoppingMode: 'family' | 'solo';
  onChangeMode: (mode: 'family' | 'solo') => void;
  onSetupChildProfile: () => void;
  onFinish: () => void;
}

export function OnboardingStep2({
  userName,
  onChangeName,
  shoppingMode,
  onChangeMode,
  onSetupChildProfile,
  onFinish,
}: OnboardingStep2Props) {
  const [consentAccepted, setConsentAccepted] = useState(true);

  const initials = userName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'АМ';

  return (
    <div className="flex flex-col gap-6 max-w-3xl mx-auto">
      {/* Progress */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-primary">Шаг 2 из 2: Данные и семья</span>
          <span className="text-on-surface-variant tabular-nums">100%</span>
        </div>
        <div className="w-full h-2 bg-surface-container-highest rounded-full overflow-hidden">
          <div className="h-full bg-primary-container rounded-full w-full transition-all duration-300" />
        </div>
      </div>

      {/* Intro */}
      <div>
        <h2 className="text-xl font-bold text-on-surface tracking-tight">Как к вам обращаться?</h2>
        <p className="text-sm text-on-surface-variant mt-1">
          Эти данные помогут персонализировать предупреждения и создать семейные списки.
        </p>
      </div>

      {/* Avatar & Name Input */}
      <section className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <div className="relative w-14 h-14 rounded-full bg-primary-fixed text-on-primary-fixed font-bold text-lg flex items-center justify-center shrink-0">
            {initials}
            <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-secondary rounded-full flex items-center justify-center shadow-sm">
              <Check className="w-3 h-3 text-on-secondary stroke-[3]" />
            </div>
          </div>
          <div className="min-w-0">
            <div className="text-base font-semibold text-on-surface truncate">Персональный профиль</div>
            <div className="text-xs text-on-surface-variant">Основной аккаунт хранителя дома</div>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="userNameInput" className="text-xs font-semibold text-on-surface-variant">
            Ваше имя
          </label>
          <div className="relative flex items-center">
            <input
              id="userNameInput"
              type="text"
              maxLength={60}
              value={userName}
              onChange={(e) => onChangeName(e.target.value)}
              placeholder="Введите имя"
              className="w-full h-12 px-4 pr-11 rounded-2xl bg-surface-container-low text-base text-on-surface focus:outline-none focus:bg-surface-container transition-colors"
            />
            <ShieldCheck className="w-5 h-5 text-primary absolute right-4 pointer-events-none" />
          </div>
        </div>
      </section>

      {/* Shopping Mode Selection */}
      <section className="flex flex-col gap-2.5">
        <h3 className="text-base font-bold text-on-surface">Основной режим покупок</h3>

        <button
          type="button"
          onClick={() => onChangeMode('family')}
          className={`text-left p-4 rounded-2xl shadow-sm transition-all flex items-start gap-3.5 cursor-pointer ${
            shoppingMode === 'family' ? 'bg-secondary-fixed/25' : 'bg-surface-container-lowest'
          }`}
        >
          <div
            className={`w-6 h-6 rounded-full flex items-center justify-center mt-0.5 shrink-0 ${
              shoppingMode === 'family'
                ? 'bg-primary-container text-on-primary'
                : 'bg-surface-container-highest'
            }`}
          >
            {shoppingMode === 'family' && <span className="w-2.5 h-2.5 rounded-full bg-on-primary" />}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-base font-semibold text-on-surface">Покупаю для семьи и детей</span>
              <Users className="w-4 h-4 text-primary shrink-0" />
            </div>
            <p className="text-xs text-on-surface-variant mt-1 leading-snug">
              Активирует расширенные проверки на детские консерванты, добавки и критические аллергены.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onChangeMode('solo')}
          className={`text-left p-4 rounded-2xl shadow-sm transition-all flex items-start gap-3.5 cursor-pointer ${
            shoppingMode === 'solo' ? 'bg-secondary-fixed/25' : 'bg-surface-container-lowest'
          }`}
        >
          <div
            className={`w-6 h-6 rounded-full flex items-center justify-center mt-0.5 shrink-0 ${
              shoppingMode === 'solo'
                ? 'bg-primary-container text-on-primary'
                : 'bg-surface-container-highest'
            }`}
          >
            {shoppingMode === 'solo' && <span className="w-2.5 h-2.5 rounded-full bg-on-primary" />}
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-base font-semibold text-on-surface">Покупаю только для себя</span>
            <p className="text-xs text-on-surface-variant mt-1 leading-snug">
              Персональный рацион с упором на выбранные вами непереносимости.
            </p>
          </div>
        </button>
      </section>

      {/* Child Profile Prompt */}
      <section className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex flex-col gap-3.5">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-primary-fixed/50 text-primary flex items-center justify-center shrink-0">
            <Baby className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-base font-semibold text-on-surface">Профиль ребёнка</span>
              <span className="text-xs font-semibold text-on-secondary-fixed-variant">Рекомендуем</span>
            </div>
            <p className="text-xs text-on-surface-variant mt-1 leading-snug">
              Добавить профиль ребёнка сейчас? Приложение будет отдельно проверять составы на детские нормы сахара и красителей.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onSetupChildProfile}
          className="w-full h-11 rounded-2xl bg-primary-fixed/40 hover:bg-primary-fixed/60 text-primary-container font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <PlusCircle className="w-5 h-5" />
          <span>Настроить профиль ребёнка</span>
        </button>
      </section>

      {/* Consent Checkbox */}
      <button
        type="button"
        onClick={() => setConsentAccepted(!consentAccepted)}
        className="flex items-start gap-3 text-left cursor-pointer"
      >
        <div
          className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
            consentAccepted
              ? 'bg-primary-container text-on-primary'
              : 'bg-surface-container-highest text-transparent'
          }`}
        >
          <Check className="w-4 h-4 stroke-[3]" />
        </div>
        <span className="text-xs text-on-surface-variant leading-snug">
          Согласен на обработку обезличенных данных о диетах и пищевых предпочтениях в соответствии с 152-ФЗ
        </span>
      </button>

      {/* Finish CTA */}
      <button
        type="button"
        disabled={!consentAccepted}
        onClick={onFinish}
        className="w-full h-12 rounded-full bg-primary-container hover:bg-primary disabled:opacity-50 text-on-primary font-semibold text-sm shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
      >
        <Barcode className="w-5 h-5" />
        <span>Завершить и перейти к покупкам</span>
      </button>
    </div>
  );
}
