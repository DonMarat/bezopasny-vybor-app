import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'full';
}

export function PWAInstallButton({ variant = 'compact' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          variant === 'full'
            ? 'w-full h-11 rounded-full bg-primary-fixed/60 hover:bg-primary-fixed text-on-primary-fixed font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer'
            : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-fixed/60 hover:bg-primary-fixed text-on-primary-fixed text-xs font-semibold transition-colors cursor-pointer shrink-0'
        }
      >
        <Download className="w-3.5 h-3.5" />
        <span>Установить на телефон</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            variant === 'full'
              ? 'w-full h-11 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer'
              : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-semibold transition-colors cursor-pointer shrink-0'
          }
        >
          <Smartphone className="w-3.5 h-3.5 text-primary" />
          <span>На экран «Домой»</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm bg-surface-container-lowest rounded-3xl p-6 shadow-2xl flex flex-col gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-on-surface">Установка на iPhone / iPad</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Закрыть"
                  className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="text-sm text-on-surface-variant flex flex-col gap-2.5 leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-primary">1.</span>
                  <span>
                    Нажмите кнопку <strong className="inline-flex items-center gap-1 text-on-surface">Поделиться <Share className="w-3.5 h-3.5 inline" /></strong> на панели Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-primary">2.</span>
                  <span>
                    Пролистайте вниз и выберите <strong className="text-on-surface">«На экран Домой»</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-primary">3.</span>
                  <span>После этого приложение будет открываться и работать даже без интернета.</span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full h-11 rounded-full bg-primary-container text-on-primary font-semibold text-sm cursor-pointer"
              >
                Понятно
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
