import React, { useState } from 'react';
import {
  AlertTriangle,
  Baby,
  Cake,
  CheckCircle2,
  Cookie,
  Leaf,
  Palette,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { DietaryRules, FamilyProfile } from '../types';
import { SwitchControl } from './OnboardingStep1';

interface ChildProfileScreenProps {
  existingChild?: FamilyProfile;
  onSaveChild: (profile: FamilyProfile) => void;
}

const AGE_GROUPS: { id: 'under3' | '4to7' | '8to14'; label: string; sub: string; ageText: string }[] = [
  { id: 'under3', label: 'До 3 лет', sub: 'Ясли', ageText: '2 года' },
  { id: '4to7', label: '4–7 лет', sub: 'Дошкольник', ageText: '4 года' },
  { id: '8to14', label: '8–14 лет', sub: 'Школьник', ageText: '10 лет' },
];

export function ChildProfileScreen({ existingChild, onSaveChild }: ChildProfileScreenProps) {
  const [name, setName] = useState(existingChild?.name || 'Артём');
  const [ageGroup, setAgeGroup] = useState<'under3' | '4to7' | '8to14'>(existingChild?.ageGroup || '4to7');
  const [rules, setRules] = useState<DietaryRules>(
    existingChild?.rules || {
      warnExcessSugar: true,
      excludePalmOil: true,
      flagCriticalEAdditives: true,
      strictChildColorants: true,
      strictChildSugar: true,
      hideTraces: true,
    }
  );
  const [savedNotice, setSavedNotice] = useState(false);

  const activeFiltersCount = [
    rules.strictChildColorants,
    rules.strictChildSugar,
    rules.excludePalmOil,
    rules.hideTraces,
  ].filter(Boolean).length;

  const handleSave = () => {
    const cleanName = name.trim() || 'Ребёнок';
    const selectedAge = AGE_GROUPS.find((a) => a.id === ageGroup)!;
    const childProfile: FamilyProfile = {
      id: existingChild?.id || `child-${Date.now()}`,
      name: cleanName,
      initials: cleanName[0]?.toUpperCase() || 'Р',
      isChild: true,
      ageGroup,
      ageLabel: selectedAge.ageText,
      subtitle: 'Без сахара и аллергенов',
      allergens: existingChild?.allergens || ['lactose', 'nuts', 'gluten'],
      rules,
    };
    setSavedNotice(true);
    setTimeout(() => {
      onSaveChild(childProfile);
    }, 350);
  };

  return (
    <div className="flex flex-col gap-5 max-w-3xl mx-auto">
      {/* Info Banner */}
      <div className="bg-surface-container-low rounded-2xl p-4 shadow-sm flex items-start gap-3.5">
        <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <Baby className="w-7 h-7" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-on-surface">Ограничения рациона</h2>
            <span className="text-xs font-semibold text-secondary">Безопасность</span>
          </div>
          <p className="text-sm text-on-surface-variant mt-1 leading-relaxed">
            Настройте персональные ограничения. Сканер автоматически отметит подходящие детские продукты.
          </p>
        </div>
      </div>

      {/* Child Name Input */}
      <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex flex-col gap-2">
        <label htmlFor="child-name-input" className="text-xs font-semibold text-primary flex items-center gap-1.5">
          <UserCheck className="w-4 h-4" />
          Имя ребёнка
        </label>
        <input
          id="child-name-input"
          type="text"
          maxLength={60}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Например, София или Артём"
          className="w-full h-12 px-4 bg-surface-container-low text-on-surface text-base font-semibold rounded-2xl focus:outline-none focus:bg-surface-container transition-colors"
        />
        <span className="text-xs text-outline">Метка профиля будет отображаться при анализе состава</span>
      </div>

      {/* Age Segmented Selector */}
      <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-base font-bold text-on-surface flex items-center gap-1.5">
            <Cake className="w-4 h-4 text-primary" />
            Возрастная категория
          </span>
          <span className="text-xs font-semibold text-primary">Стандарты РФ и ВОЗ</span>
        </div>

        <div className="grid grid-cols-3 gap-1.5 p-1 bg-surface-container-low rounded-2xl" role="radiogroup">
          {AGE_GROUPS.map((group) => {
            const active = ageGroup === group.id;
            return (
              <button
                key={group.id}
                type="button"
                onClick={() => setAgeGroup(group.id)}
                className={`py-2.5 px-2 rounded-xl text-center transition-all flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                  active
                    ? 'bg-primary-container text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                <span className="text-sm font-semibold">{group.label}</span>
                <span className={`text-[11px] ${active ? 'text-primary-fixed' : 'text-outline'}`}>
                  {group.sub}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Special Child Filters */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-base font-bold text-on-surface flex items-center gap-1.5">
            <ShieldCheck className="w-5 h-5 text-primary" />
            Специальные детские фильтры
          </h3>
          <span className="text-xs font-semibold text-on-surface-variant tabular-nums">
            {activeFiltersCount} активно
          </span>
        </div>

        <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-error-container/50 text-error flex items-center justify-center shrink-0">
              <Palette className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-on-surface">Строгий запрет красителей</div>
              <div className="text-xs font-semibold text-error mt-0.5">Е102, Е110, Е120, Е122</div>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Красители, влияющие на внимание и активность детей
              </p>
            </div>
          </div>
          <SwitchControl
            checked={rules.strictChildColorants}
            onChange={(val) => setRules({ ...rules, strictChildColorants: val })}
            label="Строгий запрет красителей"
          />
        </div>

        <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-tertiary-fixed/70 text-tertiary flex items-center justify-center shrink-0">
              <Cookie className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-on-surface">Контроль добавленного сахара</div>
              <div className="text-xs font-semibold text-tertiary mt-0.5">Не более 5 г на 100 г</div>
              <p className="text-xs text-on-surface-variant mt-0.5">По нормам ВОЗ и детских диетологов</p>
            </div>
          </div>
          <SwitchControl
            checked={rules.strictChildSugar}
            onChange={(val) => setRules({ ...rules, strictChildSugar: val })}
            label="Контроль добавленного сахара"
          />
        </div>

        <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-secondary-container/50 text-secondary flex items-center justify-center shrink-0">
              <Leaf className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-on-surface">Без ЗМЖ и пальмового масла</div>
              <div className="text-xs font-semibold text-secondary mt-0.5">Только натуральное молоко</div>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Исключить трансжиры и технические заменители
              </p>
            </div>
          </div>
          <SwitchControl
            checked={rules.excludePalmOil}
            onChange={(val) => setRules({ ...rules, excludePalmOil: val })}
            label="Без ЗМЖ и пальмового масла"
          />
        </div>

        <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-primary-fixed/60 text-primary flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-on-surface">Скрытые следы орехов и глютена</div>
              <div className="text-xs font-semibold text-primary mt-0.5">Маркировка «Может содержать»</div>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Контроль перекрёстного загрязнения на линиях фабрик
              </p>
            </div>
          </div>
          <SwitchControl
            checked={rules.hideTraces}
            onChange={(val) => setRules({ ...rules, hideTraces: val })}
            label="Скрытые следы орехов и глютена"
          />
        </div>
      </div>

      {/* Offline Privacy Reassurance */}
      <div className="flex items-center gap-2.5 px-2">
        <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
        <p className="text-xs text-outline">
          Настройки профиля сохраняются на устройстве или в вашем защищённом аккаунте при входе.
        </p>
      </div>

      {/* Save CTA */}
      <button
        type="button"
        onClick={handleSave}
        className={`w-full h-12 rounded-full font-semibold text-sm shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer ${
          savedNotice ? 'bg-secondary text-on-secondary' : 'bg-primary-container hover:bg-primary text-on-primary'
        }`}
      >
        <CheckCircle2 className="w-5 h-5" />
        <span>{savedNotice ? 'Готово! Профиль сохранён' : 'Сохранить профиль ребёнка'}</span>
      </button>
    </div>
  );
}
