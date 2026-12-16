import { WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getTranslations } from '../i18n/translations.ts';
import type { LocaleCode } from '../types/workspace.ts';

interface OfflineIndicatorProps {
  locale: LocaleCode;
}

export function OfflineIndicator({ locale }: OfflineIndicatorProps) {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  const t = getTranslations(locale);

  return (
    <div
      role="status"
      className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-lg border border-amber-300 dark:border-amber-800/70 bg-amber-50 dark:bg-[#1B160C] px-3.5 py-2 text-xs font-medium text-amber-900 dark:text-amber-200 surface-25d animate-panel-reveal"
    >
      <WifiOff className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
      <span>{t.offlineBanner}</span>
    </div>
  );
}
