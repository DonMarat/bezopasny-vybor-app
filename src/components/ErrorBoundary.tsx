import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Произошла непредвиденная ошибка при работе с данными.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application ErrorBoundary:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      let friendlyText =
        'Не удалось выполнить операцию с базой данных. Проверьте подключение или попробуйте обновить страницу.';
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string };
        if (parsed.error?.includes('Quota exceeded')) {
          friendlyText =
            'Превышен дневной лимит запросов к базе данных. Лимит обновится завтра в 00:00 по тихоокеанскому времени.';
        } else if (parsed.error?.toLowerCase().includes('permission')) {
          friendlyText =
            'Доступ к запрошенной операции ограничен правилами безопасности. Выполните вход с подтверждённым аккаунтом Google.';
        }
      } catch {
        // Use generic friendly text if error isn't serialized JSON
      }

      return (
        <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-surface-container-lowest rounded-3xl p-6 shadow-xl flex flex-col items-center text-center gap-4">
            <div className="w-14 h-14 rounded-full bg-error-container text-error flex items-center justify-center">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-bold text-on-surface">Ошибка синхронизации</h1>
            <p className="text-sm text-on-surface-variant leading-relaxed">{friendlyText}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full h-11 rounded-full bg-primary-container hover:bg-primary text-on-primary font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Обновить страницу</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
