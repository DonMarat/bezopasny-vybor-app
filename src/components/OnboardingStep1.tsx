import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Cookie,
  FlaskConical,
  Info,
  Leaf,
  Plus,
  PlusCircle,
  Shield,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { STANDARD_ALLERGENS } from '../data/products';
import { DietaryRules } from '../types';

interface OnboardingStep1Props {
  selectedAllergens: string[];
  onChangeAllergens: (allergens: string[]) => void;
  rules: DietaryRules;
  onChangeRules: (rules: DietaryRules) => void;
  onNext: () => void;
}

export function OnboardingStep1({
  selectedAllergens,
  onChangeAllergens,
  rules,
  onChangeRules,
  onNext,
}: OnboardingStep1Props) {
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [customValue, setCustomValue] = useState('');

  const customAllergens = selectedAllergens.filter(
    (id) => !STANDARD_ALLERGENS.some((s) => s.id === id)
  );

  const toggleAllergen = (id: string) => {
    if (selectedAllergens.includes(id)) {
      onChangeAllergens(selectedAllergens.filter((item) => item !== id));
    } else {
      onChangeAllergens([...selectedAllergens, id]);
    }
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customValue.trim();
    if (!trimmed) return;
    if (!selectedAllergens.includes(trimmed)) {
      onChangeAllergens([...selectedAllergens, trimmed]);
    }
    setCustomValue('');
    setCustomModalOpen(false);
  };

  const countLabel =
    selectedAllergens.length === 1
      ? '1 выбран'
      : selectedAllergens.length >= 2 && selectedAllergens.length <= 4
      ? `${selectedAllergens.length} выбрано`
      : `${selectedAllergens.length} выбрано`;

  return (
    <div className="flex flex-col gap-6 max-w-3xl mx-auto">
      {/* Progress Indicator */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="flex items-center gap-1.5 text-primary">
            <Shield className="w-4 h-4" />
            Шаг 1 из 2: Защита рациона
          </span>
          <span className="text-outline tabular-nums">50%</span>
        </div>
        <div className="w-full h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
          <div className="h-full bg-primary rounded-full w-1/2 transition-all duration-300" />
        </div>
      </div>

      {/* Intro Card */}
      <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm">
        <h2 className="text-xl font-bold text-on-surface tracking-tight">Настройте ваш профиль</h2>
        <p className="text-sm text-on-surface-variant mt-1.5 leading-relaxed">
          Отметьте аллергены и ограничения, чтобы приложение мгновенно предупреждало об опасных ингредиентах при сканировании.
        </p>
      </div>

      {/* Allergen Selection */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-primary" />
            <h3 className="text-base font-bold text-on-surface">Аллергены и непереносимости</h3>
          </div>
          <span className="text-xs font-semibold text-primary tabular-nums">{countLabel}</span>
        </div>
        <p className="text-xs text-on-surface-variant">
          Нажмите на карточку, чтобы добавить аллерген в персональный фильтр
        </p>

        <div className="flex flex-wrap gap-2.5">
          {STANDARD_ALLERGENS.map((item) => {
            const active = selectedAllergens.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleAllergen(item.id)}
                className={`h-11 px-4 rounded-full flex items-center gap-1.5 text-sm font-semibold shadow-sm transition-all active:scale-95 cursor-pointer ${
                  active
                    ? 'bg-primary-fixed text-on-primary-fixed'
                    : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low'
                }`}
              >
                {active ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{item.label}</span>
              </button>
            );
          })}

          {customAllergens.map((custom) => (
            <button
              key={custom}
              type="button"
              onClick={() => toggleAllergen(custom)}
              className="h-11 px-4 rounded-full flex items-center gap-1.5 text-sm font-semibold shadow-sm bg-primary-fixed text-on-primary-fixed transition-all active:scale-95 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{custom}</span>
            </button>
          ))}

          <button
            type="button"
            onClick={() => setCustomModalOpen(true)}
            className="h-11 px-4 rounded-full flex items-center gap-1.5 text-sm font-semibold bg-surface-container text-primary hover:bg-surface-container-high active:scale-95 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Другой аллерген</span>
          </button>
        </div>
      </section>

      {/* Personal Dietary Switches */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-5 h-5 text-primary" />
          <h3 className="text-base font-bold text-on-surface">Персональные ограничения</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-3">
          {/* Sugar */}
          <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-full bg-tertiary-fixed flex items-center justify-center text-on-tertiary-fixed shrink-0">
                <Cookie className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-on-surface">Предупреждать об избытке сахара</h4>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  Выделит продукты с высоким содержанием добавленного сахара (&gt;15 г на 100 г).
                </p>
              </div>
            </div>
            <SwitchControl
              checked={rules.warnExcessSugar}
              onChange={(val) => onChangeRules({ ...rules, warnExcessSugar: val })}
              label="Предупреждать об избытке сахара"
            />
          </div>

          {/* Palm Oil */}
          <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-primary shrink-0">
                <Leaf className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-on-surface">Исключать пальмовое масло</h4>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  Отметит фракции пальмового масла и гидрогенизированные растительные жиры.
                </p>
              </div>
            </div>
            <SwitchControl
              checked={rules.excludePalmOil}
              onChange={(val) => onChangeRules({ ...rules, excludePalmOil: val })}
              label="Исключать пальмовое масло"
            />
          </div>

          {/* Critical E-Additives */}
          <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant shrink-0">
                <FlaskConical className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-on-surface">Критические Е-добавки</h4>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  Сигнализировать о синтетических красителях и небезопасных консервантах.
                </p>
              </div>
            </div>
            <SwitchControl
              checked={rules.flagCriticalEAdditives}
              onChange={(val) => onChangeRules({ ...rules, flagCriticalEAdditives: val })}
              label="Критические Е-добавки"
            />
          </div>
        </div>
      </section>

      {/* Info Banner */}
      <div className="bg-surface-container-low rounded-2xl p-4 flex items-center gap-3.5">
        <div className="w-9 h-9 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed shrink-0">
          <Info className="w-5 h-5" />
        </div>
        <p className="text-xs text-on-surface-variant">
          Вы всегда сможете изменить список аллергенов и пороговые значения в любое время в разделе{' '}
          <span className="font-semibold text-on-surface">«Профиль»</span>.
        </p>
      </div>

      {/* Primary Action */}
      <div className="pt-2">
        <button
          type="button"
          onClick={onNext}
          className="w-full h-12 rounded-full bg-primary hover:bg-primary-container text-on-primary flex items-center justify-center gap-2 shadow-md active:scale-[0.99] transition-all text-sm font-semibold cursor-pointer"
        >
          <span>Далее: Личные данные (Шаг 2)</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>

      {/* Custom Allergen Modal */}
      {customModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          onClick={() => setCustomModalOpen(false)}
        >
          <form
            onSubmit={handleAddCustom}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-surface-container-lowest rounded-3xl p-6 shadow-2xl flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-on-surface">Добавить свой аллерген</h3>
              <button
                type="button"
                onClick={() => setCustomModalOpen(false)}
                className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              type="text"
              autoFocus
              maxLength={60}
              value={customValue}
              onChange={(e) => setCustomValue(e.target.value)}
              placeholder="Например, Кунжут, Мёд или Цикорий"
              className="w-full h-12 px-4 rounded-2xl bg-surface-container-low text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCustomModalOpen(false)}
                className="flex-1 h-11 rounded-full bg-surface-container text-on-surface font-semibold text-sm cursor-pointer"
              >
                Отмена
              </button>
              <button
                type="submit"
                className="flex-1 h-11 rounded-full bg-primary-container text-on-primary font-semibold text-sm cursor-pointer"
              >
                Добавить
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function SwitchControl({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (val: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-8 w-13 shrink-0 cursor-pointer rounded-full p-1 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
        checked ? 'bg-primary-container' : 'bg-surface-container-highest'
      }`}
    >
      <span
        className={`pointer-events-none h-6 w-6 rounded-full bg-surface-container-lowest shadow-md transition-transform duration-200 flex items-center justify-center ${
          checked ? 'translate-x-5 text-primary' : 'translate-x-0 text-transparent'
        }`}
      >
        <Check className="w-3.5 h-3.5 stroke-[3]" />
      </span>
    </button>
  );
}
