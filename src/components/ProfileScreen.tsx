import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertCircle,
  AlertTriangle,
  BarChart3,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronRight,
  Cloud,
  CloudOff,
  Edit3,
  Info,
  Leaf,
  LogIn,
  LogOut,
  MessageSquareWarning,
  Shield,
  SlidersHorizontal,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { STANDARD_ALLERGENS } from '../data/products';
import { FamilyProfile, ScreenId } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileScreenProps {
  profiles: FamilyProfile[];
  activeProfile: FamilyProfile;
  onSwitchProfile: (id: string) => void;
  onAddChildProfile: () => void;
  onEditFilters: () => void;
  onNavigate: (screen: ScreenId) => void;
  historyCount: number;
  favoritesCount: number;
  firebaseUser: User | null;
  authBusy?: boolean;
  onSignInGoogle: () => void;
  onSignOut: () => void;
}

export function ProfileScreen({
  profiles,
  activeProfile,
  onSwitchProfile,
  onAddChildProfile,
  onEditFilters,
  onNavigate,
  historyCount,
  favoritesCount,
  firebaseUser,
  authBusy = false,
  onSignInGoogle,
  onSignOut,
}: ProfileScreenProps) {
  const [infoModal, setInfoModal] = useState<'privacy' | 'disclaimer' | null>(null);

  const activeCriteriaCount =
    activeProfile.allergens.length +
    (activeProfile.rules.warnExcessSugar ? 1 : 0) +
    (activeProfile.rules.excludePalmOil ? 1 : 0);

  const getAllergenLabel = (id: string) => {
    return STANDARD_ALLERGENS.find((a) => a.id === id)?.label || id;
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Summary + Cloud Sync + Family Switcher */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Active Profile Card */}
          <section className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                <div className="w-16 h-16 rounded-full bg-primary-fixed text-on-primary-fixed font-bold text-lg flex items-center justify-center shadow-sm">
                  {activeProfile.initials}
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shadow-sm">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg font-bold text-on-surface truncate">{activeProfile.name}</h2>
                  <span className="text-xs font-semibold text-secondary">
                    {activeProfile.isChild ? `Детский · ${activeProfile.ageLabel}` : 'Базовый профиль'}
                  </span>
                </div>
                <div className="text-xs text-on-surface-variant mt-1 flex items-center gap-2 flex-wrap tabular-nums">
                  <button
                    type="button"
                    onClick={() => onNavigate('history')}
                    className="inline-flex items-center gap-1 hover:text-primary cursor-pointer"
                  >
                    <BarChart3 className="w-3.5 h-3.5 text-primary" />
                    <span>{historyCount} проверок</span>
                  </button>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('favorites')}
                    className="inline-flex items-center gap-1 hover:text-primary cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5 text-tertiary" />
                    <span className="underline decoration-dotted">{favoritesCount} в избранном</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-surface-container-low px-4 py-2.5 rounded-2xl flex items-center justify-between">
              <span className="text-xs font-semibold text-on-surface flex items-center gap-2">
                <Shield className="w-4 h-4 text-primary" />
                Защита фильтров
              </span>
              <span className="text-xs font-bold text-primary tabular-nums">
                {activeCriteriaCount} критерия активны
              </span>
            </div>
          </section>

          {/* Cloud Sync Card */}
          <section className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    firebaseUser
                      ? 'bg-secondary-container text-on-secondary-container'
                      : 'bg-surface-container text-on-surface-variant'
                  }`}
                >
                  {firebaseUser ? <Cloud className="w-5 h-5" /> : <CloudOff className="w-5 h-5" />}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-on-surface truncate">
                    {firebaseUser ? 'Облачная синхронизация активна' : 'Локальный режим'}
                  </div>
                  <div className="text-xs text-on-surface-variant truncate">
                    {firebaseUser
                      ? firebaseUser.email || firebaseUser.displayName || 'Аккаунт Google подключён'
                      : 'Войдите, чтобы сохранять профили на всех устройствах'}
                  </div>
                </div>
              </div>
            </div>

            {firebaseUser ? (
              <button
                type="button"
                onClick={onSignOut}
                className="w-full h-10 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Выйти из аккаунта Google</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={onSignInGoogle}
                className="w-full h-10 rounded-full bg-primary-container hover:bg-primary disabled:opacity-60 text-on-primary font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{authBusy ? 'Подключение...' : 'Войти через Google'}</span>
              </button>
            )}

            <PWAInstallButton variant="full" />
          </section>

          {/* Family Profiles Switcher */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-on-surface flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                Профили семьи
              </h3>
              <span className="text-xs text-on-surface-variant">Быстрое переключение</span>
            </div>

            <div className="flex items-stretch gap-2.5 overflow-x-auto pb-1 no-scrollbar">
              {profiles.map((p) => {
                const isSelected = p.id === activeProfile.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSwitchProfile(p.id)}
                    className={`shrink-0 flex items-center gap-2.5 px-4 py-2.5 rounded-full shadow-sm text-left transition-all active:scale-95 cursor-pointer ${
                      isSelected
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
                    }`}
                  >
                    {isSelected ? (
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center text-xs font-bold shrink-0">
                        {p.initials}
                      </div>
                    )}
                    <div className="flex flex-col pr-1">
                      <span className="text-sm font-semibold leading-tight whitespace-nowrap">
                        {p.isChild ? `${p.name} (${p.ageLabel})` : 'Мой профиль'}
                      </span>
                      <span
                        className={`text-[11px] leading-tight whitespace-nowrap ${
                          isSelected ? 'text-primary-fixed' : 'text-on-surface-variant'
                        }`}
                      >
                        {p.subtitle}
                      </span>
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={onAddChildProfile}
                className="shrink-0 flex items-center gap-1.5 bg-surface-container-low hover:bg-surface-container text-primary px-4 py-2.5 rounded-full shadow-sm text-sm font-semibold transition-colors active:scale-95 cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>Добавить</span>
              </button>
            </div>
          </section>
        </div>

        {/* Right Column: Active Risk Filters + Service & Legal */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Active Risk Filters */}
          <section className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-on-surface flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-primary" />
                Действующие фильтры риска
              </h3>
              <span className="text-xs font-semibold text-on-surface-variant">
                Для: {activeProfile.name}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {activeProfile.allergens.map((allergenId) => (
                <div
                  key={allergenId}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-error-container text-on-error-container text-xs font-semibold"
                >
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{getAllergenLabel(allergenId)}</span>
                </div>
              ))}

              {activeProfile.rules.warnExcessSugar && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed-variant text-xs font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>
                    Без избытка сахара ({activeProfile.isChild && activeProfile.rules.strictChildSugar ? '>5г' : '>15г'})
                  </span>
                </div>
              )}

              {activeProfile.rules.excludePalmOil && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-high text-on-surface text-xs font-semibold">
                  <Leaf className="w-3.5 h-3.5 text-primary" />
                  <span>Без пальмового масла</span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onEditFilters}
              className="w-full h-11 rounded-full bg-primary-fixed/45 hover:bg-primary-fixed/70 text-primary font-semibold text-sm flex items-center justify-between px-4 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Edit3 className="w-4 h-4" />
                Изменить аллергены и диеты
              </span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </section>

          {/* Service & Legal Section */}
          <section className="flex flex-col gap-2.5">
            <h3 className="text-sm font-semibold text-on-surface-variant px-1">О сервисе и безопасность</h3>
            <div className="bg-surface-container-lowest rounded-2xl shadow-sm overflow-hidden divide-y divide-surface-container-high">
              <button
                type="button"
                onClick={() => setInfoModal('privacy')}
                className="w-full flex items-center justify-between p-4 text-left hover:bg-surface-container-low transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-surface-container text-primary flex items-center justify-center shrink-0">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-on-surface truncate">
                      Политика конфиденциальности и 152-ФЗ
                    </div>
                    <div className="text-xs text-on-surface-variant">Хранение медданных на территории РФ</div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-on-surface-variant shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => setInfoModal('disclaimer')}
                className="w-full flex items-center justify-between p-4 text-left hover:bg-surface-container-low transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-surface-container text-tertiary flex items-center justify-center shrink-0">
                    <Info className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-on-surface truncate">Медицинский дисклеймер сервиса</div>
                    <div className="text-xs text-on-surface-variant">Сервис не заменяет консультацию врача</div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-on-surface-variant shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('report_error')}
                className="w-full flex items-center justify-between p-4 text-left hover:bg-surface-container-low transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-surface-container text-primary flex items-center justify-center shrink-0">
                    <MessageSquareWarning className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-on-surface truncate">Сообщить о неточности в базе</div>
                    <div className="text-xs text-on-surface-variant">Помогите сделать сканер точнее</div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-on-surface-variant shrink-0" />
              </button>
            </div>
          </section>

          <div className="text-center text-xs text-outline py-2">
            Безопасный Выбор · Релиз 1.0 · База проверена сегодня
          </div>
        </div>
      </div>

      {/* Info Modal */}
      {infoModal && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          onClick={() => setInfoModal(null)}
        >
          <div
            className="w-full max-w-md bg-surface-container-lowest rounded-3xl p-6 shadow-2xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-on-surface">
                {infoModal === 'privacy'
                  ? 'Политика конфиденциальности (152-ФЗ)'
                  : 'Медицинский дисклеймер'}
              </h3>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              {infoModal === 'privacy'
                ? 'Данные о ваших пищевых предпочтениях и аллергенах обрабатываются локально на вашем устройстве. Вы можете удалить историю проверок и сбросить профиль в любой момент.'
                : 'Оценка состава, светофорный индикатор и расшифровка Е-добавок носят исключительно ознакомительный характер. Производители могут изменять рецептуру — всегда сверяйте маркировку на упаковке.'}
            </p>
            <button
              type="button"
              onClick={() => setInfoModal(null)}
              className="w-full h-11 rounded-full bg-primary-container text-on-primary font-semibold text-sm cursor-pointer"
            >
              Закрыть
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
