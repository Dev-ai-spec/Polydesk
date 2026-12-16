import { Check, Download, ExternalLink, Loader2, Share, Smartphone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { use25DTilt, useSheetDragDismiss } from '../hooks/useInteractiveGestures.ts';
import { usePWAInstall } from '../hooks/usePWAInstall.ts';
import { getTranslations } from '../i18n/translations.ts';
import type { LocaleCode } from '../types/workspace.ts';

interface PWAInstallButtonProps {
  locale: LocaleCode;
  variant?: 'sidebar' | 'cta' | 'compact';
}

export function PWAInstallButton({ locale, variant = 'sidebar' }: PWAInstallButtonProps) {
  const t = getTranslations(locale);
  const { isInstallable, isInstalled, justInstalled, isInstalling, isIOS, isInIframe, install } =
    usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [clickBurstKey, setClickBurstKey] = useState(0);
  const [guideStep, setGuideStep] = useState(0);

  const iconTilt = use25DTilt(12);
  const { dragY, dragOpacity, isDragging, dragHandlers } = useSheetDragDismiss(showGuide, () =>
    setShowGuide(false),
  );

  useEffect(() => {
    if (!showGuide) {
      setGuideStep(0);
      return;
    }
    const t1 = window.setTimeout(() => setGuideStep(1), 240);
    const t2 = window.setTimeout(() => setGuideStep(2), 560);

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowGuide(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [showGuide]);

  // Brief completion state before disappearing in standalone mode
  if (isInstalled && !justInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstalled || isInstalling) return;
    setClickBurstKey((k) => k + 1);
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'unavailable') {
        setShowGuide(true);
      }
      return;
    }
    setShowGuide(true);
  };

  const label = justInstalled
    ? t.appInstalledLabel
    : isInstalling
      ? t.installingApp
      : t.installApp;

  const buttonClass =
    variant === 'cta'
      ? 'relative overflow-hidden h-11 px-4 inline-flex items-center gap-2 text-sm font-semibold rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-white dark:bg-[#17191E] text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-[#1F2229] whitespace-nowrap shrink-0 disabled:opacity-60 surface-25d-btn'
      : variant === 'compact'
        ? 'relative overflow-hidden h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-white dark:bg-[#17191E] text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#1F2229] whitespace-nowrap shrink-0 disabled:opacity-60 surface-25d-btn'
        : 'relative overflow-hidden w-full h-9 px-3 inline-flex items-center justify-between text-xs font-medium rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-white whitespace-nowrap shrink-0 disabled:opacity-60 surface-25d-btn';

  const setupSteps = [t.installStepShell, t.installStepCache, t.installStepReady];

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        disabled={isInstalling || justInstalled}
        aria-label={label}
        className={buttonClass}
      >
        {clickBurstKey > 0 && (
          <span
            key={clickBurstKey}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-lg bg-current animate-click-ripple"
          />
        )}
        <span className="relative z-10 inline-flex items-center gap-2 truncate">
          {justInstalled ? (
            <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 animate-check-pop" />
          ) : isInstalling ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
          ) : (
            <Download className="w-3.5 h-3.5 shrink-0 transition-transform duration-150" />
          )}
          <span className="truncate">{label}</span>
        </span>
        {variant === 'sidebar' && !justInstalled && (
          <span className="relative z-10 text-[10px] font-mono opacity-75 shrink-0">PWA</span>
        )}
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-[2px] p-0 sm:p-4 animate-modal-backdrop"
          style={{ opacity: dragOpacity }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowGuide(false);
            }
          }}
        >
          <div
            {...dragHandlers}
            style={{
              transform: dragY !== 0 ? `translateY(${dragY}px)` : undefined,
              transition: isDragging ? 'none' : 'transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            className="w-full sm:max-w-md bg-white dark:bg-[#17191E] border border-zinc-200 dark:border-[#2B2F39] rounded-t-2xl sm:rounded-xl p-6 surface-25d animate-panel-reveal space-y-5 touch-none select-none"
          >
            {/* Pull-down dismiss drag handle */}
            <div className="flex justify-center -mt-2 mb-1 cursor-grab active:cursor-grabbing">
              <div className="w-10 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700" />
            </div>

            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  {...iconTilt.handlers}
                  style={iconTilt.style}
                  className="relative w-12 h-12 shrink-0 flex items-center justify-center cursor-pointer"
                >
                  {guideStep < 2 && (
                    <span
                      aria-hidden="true"
                      className="absolute -inset-1 rounded-2xl border border-zinc-400/50 dark:border-zinc-500/50 border-t-zinc-900 dark:border-t-white animate-orbit-spin"
                    />
                  )}
                  <img
                    src="/src/assets/images/polydesk_3d_icon_1797414899471.jpg"
                    alt="PolyDesk app icon"
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-xl object-cover border border-zinc-200 dark:border-[#2B2F39] surface-25d-btn"
                  />
                </div>
                <div className="min-w-0">
                  <h2
                    id="pwa-install-guide-title"
                    className="text-base font-semibold font-display text-zinc-950 dark:text-white truncate"
                  >
                    {t.installGuideTitle}
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                    {t.brandName} · {t.tagline}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={t.shortcutCloseModalDesc}
                className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-[#22262E] transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Animated setup sequence */}
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121418] border border-zinc-200 dark:border-[#252832] space-y-2.5 surface-25d-well">
              {setupSteps.map((stepText, idx) => {
                const isComplete = guideStep > idx || (idx === 2 && guideStep === 2);
                const isActive = guideStep === idx && idx < 2;
                return (
                  <div
                    key={stepText}
                    className="flex items-center gap-2.5 text-xs transition-opacity duration-200"
                    style={{ opacity: guideStep >= idx ? 1 : 0.4 }}
                  >
                    <span className="w-4 h-4 flex items-center justify-center shrink-0">
                      {isComplete ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 animate-check-pop" />
                      ) : isActive ? (
                        <Loader2 className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200 animate-spin" />
                      ) : (
                        <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 dark:bg-zinc-600" />
                      )}
                    </span>
                    <span
                      className={
                        isComplete
                          ? 'text-zinc-900 dark:text-zinc-100 font-medium'
                          : 'text-zinc-600 dark:text-zinc-400'
                      }
                    >
                      {stepText}
                    </span>
                  </div>
                );
              })}
            </div>

            {isIOS ? (
              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#121418] border border-zinc-200 dark:border-[#252832] space-y-3 text-xs text-zinc-700 dark:text-zinc-300 surface-25d-well">
                <div className="flex items-start gap-2.5">
                  <Share className="w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0 mt-0.5" />
                  <span>{t.installGuideIosStep1}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Smartphone className="w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0 mt-0.5" />
                  <span>{t.installGuideIosStep2}</span>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#121418] border border-zinc-200 dark:border-[#252832] space-y-3 text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed surface-25d-well">
                <p>{isInIframe ? t.installGuideIframeHint : t.installGuideBrowserHint}</p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              {isInIframe && typeof window !== 'undefined' && (
                <a
                  href={window.location.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setShowGuide(false)}
                  className="h-9 px-4 inline-flex items-center gap-1.5 text-xs font-semibold rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 whitespace-nowrap shrink-0 surface-25d-btn"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{t.installGuideOpenTab}</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="h-9 px-4 text-xs font-medium rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-white dark:bg-[#17191E] text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#1F2229] transition-colors whitespace-nowrap shrink-0 surface-25d-btn"
              >
                {t.cancelButton}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
