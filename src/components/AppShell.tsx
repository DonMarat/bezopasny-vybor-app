import React from 'react';
import {
  ArrowLeft,
  Bookmark,
  History,
  QrCode,
  User,
  Users,
} from 'lucide-react';
import { FamilyProfile, ScreenId } from '../types';
import { BrandEmblem } from './BrandEmblem';
import { PWAInstallButton } from './PWAInstallButton';

interface AppShellProps {
  currentScreen: ScreenId;
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  onNavigate: (screen: ScreenId) => void;
  rightAction?: React.ReactNode;
  activeProfile: FamilyProfile;
  profiles: FamilyProfile[];
  onSwitchProfile: (id: string) => void;
  hideBottomNav?: boolean;
  children: React.ReactNode;
}

const TAB_ITEMS: { id: ScreenId; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'scanner', label: 'Сканер', icon: QrCode },
  { id: 'history', label: 'История', icon: History },
  { id: 'favorites', label: 'Избранное', icon: Bookmark },
  { id: 'profile', label: 'Профиль', icon: User },
];

export function AppShell({
  currentScreen,
  title,
  subtitle,
  showBack = false,
  onBack,
  onNavigate,
  rightAction,
  activeProfile,
  profiles,
  onSwitchProfile,
  hideBottomNav = false,
  children,
}: AppShellProps) {
  const activeTab: ScreenId =
    currentScreen === 'history'
      ? 'history'
      : currentScreen === 'favorites'
      ? 'favorites'
      : currentScreen === 'profile' || currentScreen === 'child_profile'
      ? 'profile'
      : 'scanner';

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col lg:flex-row">
      {/* Desktop Sidebar Rail */}
      {!hideBottomNav && (
        <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:shrink-0 bg-surface-container-lowest border-r border-outline-variant/40 sticky top-0 h-screen p-5 justify-between z-30">
          <div className="flex flex-col gap-6">
            <button
              type="button"
              onClick={() => onNavigate('scanner')}
              className="flex items-center gap-3 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-2xl p-1"
            >
              <BrandEmblem size="sm" />
              <div className="min-w-0">
                <div className="text-base font-bold tracking-tight text-on-surface group-hover:text-primary transition-colors truncate">
                  Безопасный Выбор
                </div>
                <div className="text-xs text-on-surface-variant truncate">Контроль состава</div>
              </div>
            </button>

            <nav className="flex flex-col gap-1.5" aria-label="Основная навигация">
              {TAB_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-primary-container text-on-primary shadow-sm'
                        : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Quick Family Profile Switcher in Desktop Sidebar */}
            <div className="pt-4 border-t border-outline-variant/30 flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-on-surface-variant px-1">
                <span className="flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-primary" />
                  Активный профиль
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('profile')}
                  className="text-primary hover:underline cursor-pointer"
                >
                  Изменить
                </button>
              </div>
              <div className="flex flex-col gap-1.5">
                {profiles.map((p) => {
                  const selected = p.id === activeProfile.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onSwitchProfile(p.id)}
                      className={`w-full flex items-center gap-2.5 p-2.5 rounded-2xl text-left transition-all cursor-pointer ${
                        selected
                          ? 'bg-primary-fixed/50 text-on-primary-fixed border border-primary/20'
                          : 'bg-surface-container-low/70 text-on-surface-variant hover:bg-surface-container'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          selected
                            ? 'bg-primary text-on-primary'
                            : p.isChild
                            ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                            : 'bg-surface-container-highest text-on-surface'
                        }`}
                      >
                        {p.initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold truncate">{p.name}</div>
                        <div className="text-[11px] opacity-80 truncate">
                          {p.allergens.length} аллерген(ов)
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <PWAInstallButton variant="full" />
            <div className="bg-surface-container-low rounded-2xl p-3 text-xs text-on-surface-variant leading-relaxed">
              Фильтры применяются мгновенно и работают даже без интернета.
            </div>
          </div>
        </aside>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Sticky Compact Top App Bar */}
        <header className="sticky top-0 z-30 bg-surface/90 backdrop-blur-xl border-b border-outline-variant/25 pt-safe">
          <div className="max-w-5xl mx-auto h-14 lg:h-16 px-4 lg:px-8 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {showBack && onBack ? (
                <button
                  type="button"
                  onClick={onBack}
                  aria-label="Назад"
                  className="w-11 h-11 -ml-2 flex items-center justify-center rounded-full hover:bg-surface-container-high active:scale-95 transition-all text-on-surface cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              ) : (
                <div className="lg:hidden">
                  <BrandEmblem size="sm" />
                </div>
              )}
              <div className="min-w-0">
                {subtitle && (
                  <span className="block text-[11px] font-semibold text-primary tracking-wide truncate">
                    {subtitle}
                  </span>
                )}
                <h1 className="text-base lg:text-lg font-bold text-on-surface truncate leading-tight">
                  {title}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <div className="lg:hidden">
                <PWAInstallButton variant="compact" />
              </div>
              {rightAction}
              {!hideBottomNav && (
                <button
                  type="button"
                  onClick={() => onNavigate('profile')}
                  aria-label="Открыть профиль"
                  className="lg:hidden w-10 h-10 rounded-full bg-primary-fixed text-on-primary-fixed font-bold text-xs flex items-center justify-center shadow-sm active:scale-95 transition-transform cursor-pointer"
                >
                  {activeProfile.initials}
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Page Content */}
        <main className={`flex-1 w-full max-w-5xl mx-auto px-4 lg:px-8 py-4 lg:py-6 ${hideBottomNav ? 'pb-8' : 'pb-24 lg:pb-10'}`}>
          {children}
        </main>

        {/* Mobile Bottom Tab Bar (<= 15% mobile viewport cap: h-16 = 64px) */}
        {!hideBottomNav && (
          <nav
            aria-label="Нижняя навигация"
            className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-container-lowest/95 backdrop-blur-xl border-t border-outline-variant/30 pb-safe shadow-[0_-2px_12px_rgba(0,0,0,0.05)]"
          >
            <div className="grid grid-cols-4 h-16 px-2 items-center">
              {TAB_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className={`flex flex-col items-center justify-center min-h-[44px] gap-0.5 transition-colors cursor-pointer ${
                      isActive ? 'text-primary' : 'text-on-surface-variant'
                    }`}
                  >
                    <div
                      className={`w-14 h-7 rounded-full flex items-center justify-center transition-colors ${
                        isActive ? 'bg-primary/15 text-primary' : ''
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className={`text-[11px] leading-none ${isActive ? 'font-bold' : 'font-medium'}`}>
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
}
