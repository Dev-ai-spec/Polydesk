import { Check, ExternalLink, FileText, Globe, Loader2, Mail, Moon, ShieldCheck, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { use25DTilt } from '../hooks/useInteractiveGestures.ts';
import { LANGUAGE_OPTIONS, getTranslations } from '../i18n/translations.ts';
import type { LocaleCode, ThemeMode } from '../types/workspace.ts';
import { PWAInstallButton } from './PWAInstallButton.tsx';

export type LoginSetupStage = 'idle' | 'authenticating' | 'syncing' | 'ready';

interface SignedOutLandingProps {
  locale: LocaleCode;
  theme: ThemeMode;
  isSigningIn: boolean;
  loginStage: LoginSetupStage;
  notice: string | null;
  onChangeLocale: (locale: LocaleCode) => void;
  onToggleTheme: () => void;
  onSignIn: () => void;
}

export function SignedOutLanding({
  locale,
  theme,
  isSigningIn,
  loginStage,
  notice,
  onChangeLocale,
  onToggleTheme,
  onSignIn,
}: SignedOutLandingProps) {
  const t = getTranslations(locale);
  const [imgFailed, setImgFailed] = useState(false);
  const [signInBurstKey, setSignInBurstKey] = useState(0);
  const [isInIframe, setIsInIframe] = useState(false);
  const heroTilt = use25DTilt(4);
  const brandTilt = use25DTilt(10);

  useEffect(() => {
    try {
      setIsInIframe(window.self !== window.top);
    } catch {
      setIsInIframe(true);
    }
  }, []);

  const setupIndex =
    loginStage === 'authenticating' ? 0 : loginStage === 'syncing' ? 1 : loginStage === 'ready' ? 2 : -1;

  const loginSteps = [t.loginStepAuth, t.loginStepSync, t.loginStepReady];

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#0A0B0D] text-zinc-900 dark:text-zinc-100 flex flex-col animate-workspace-enter">
      {/* Top Bar Contract: 3 zones */}
      <header className="w-full border-b border-zinc-200 dark:border-[#23262E] bg-white dark:bg-[#111317]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <div className="flex items-center gap-2.5 shrink-0">
            <div {...brandTilt.handlers} style={brandTilt.style} className="shrink-0">
              <img
                src="/src/assets/images/polydesk_3d_icon_1797414899471.jpg"
                alt="PolyDesk app icon"
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-lg object-cover border border-zinc-200 dark:border-[#2B2F39] shrink-0 surface-25d-btn"
              />
            </div>
            <span className="text-lg font-bold font-display tracking-tight text-zinc-900 dark:text-white whitespace-nowrap shrink-0">
              {t.brandName}
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600 dark:text-zinc-400">
            <a href="#mail-capability" className="hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              {t.navMail}
            </a>
            <a href="#docs-capability" className="hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              {t.navDocuments}
            </a>
            <a href="#glossary-capability" className="hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              {t.navGlossary}
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <label className="sr-only" htmlFor="landing-locale-select">
              {t.languageLabel}
            </label>
            <select
              id="landing-locale-select"
              value={locale}
              onChange={(e) => onChangeLocale(e.target.value as LocaleCode)}
              className="h-9 px-2.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-zinc-50 dark:bg-[#17191E] text-zinc-800 dark:text-zinc-200 focus-visible:outline-2 focus-visible:outline-blue-500"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeLabel}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'light' ? t.switchToDark : t.switchToLight}
              className="h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-white dark:bg-[#17191E] text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#1F2229] transition-colors whitespace-nowrap shrink-0 surface-25d-btn"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              <span>{theme === 'light' ? t.themeDark : t.themeLight}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center">
        <div className="max-w-7xl mx-auto w-full px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left primary column */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 tracking-wide mb-3">
                {t.tagline}
              </p>
              <h1
                className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display tracking-tight text-zinc-950 dark:text-white leading-[1.12] mb-5"
                style={{ textWrap: 'balance' }}
              >
                {t.landingHeadline}
              </h1>
              <p className="text-base text-zinc-600 dark:text-zinc-300 leading-relaxed mb-8 max-w-xl">
                {t.landingSubhead}
              </p>

              {notice && (
                <div
                  role="alert"
                  className="mb-5 p-3.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-sm text-red-700 dark:text-red-300 animate-panel-reveal space-y-2.5"
                >
                  <p>{notice}</p>
                  {isInIframe && typeof window !== 'undefined' && (
                    <a
                      href={window.location.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold underline underline-offset-2 text-red-800 dark:text-red-200 hover:opacity-80"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{t.installGuideOpenTab}</span>
                    </a>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4 mb-6">
                <button
                  type="button"
                  disabled={isSigningIn}
                  onClick={() => {
                    setSignInBurstKey((k) => k + 1);
                    onSignIn();
                  }}
                  className="gsi-material-button surface-25d-btn"
                >
                  {signInBurstKey > 0 && (
                    <span
                      key={signInBurstKey}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-lg bg-zinc-400/30 animate-click-ripple"
                    />
                  )}
                  <div className="gsi-material-button-state" />
                  <div className="gsi-material-button-content-wrapper">
                    <div className="gsi-material-button-icon">
                      {isSigningIn ? (
                        <Loader2 className="w-5 h-5 animate-spin text-zinc-600 dark:text-zinc-300" />
                      ) : (
                        <svg
                          version="1.1"
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 48 48"
                          style={{ display: 'block' }}
                        >
                          <path
                            fill="#EA4335"
                            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                          />
                          <path
                            fill="#4285F4"
                            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                          />
                          <path
                            fill="#34A853"
                            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                          />
                          <path fill="none" d="M0 0h48v48H0z" />
                        </svg>
                      )}
                    </div>
                    <span className="gsi-material-button-contents">
                      {isSigningIn ? t.signingIn : t.signInGoogle}
                    </span>
                  </div>
                </button>

                <PWAInstallButton locale={locale} variant="cta" />
              </div>

              {loginStage !== 'idle' && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mb-6 p-4 rounded-xl bg-white dark:bg-[#14161B] border border-zinc-200 dark:border-[#262A34] surface-25d animate-panel-reveal space-y-3 max-w-md"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative w-8 h-8 shrink-0 flex items-center justify-center">
                      {loginStage !== 'ready' && (
                        <span
                          aria-hidden="true"
                          className="absolute -inset-0.5 rounded-xl border border-zinc-400/50 dark:border-zinc-500/40 border-t-zinc-900 dark:border-t-white animate-orbit-spin"
                        />
                      )}
                      <img
                        src="/src/assets/images/polydesk_3d_icon_1797414899471.jpg"
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="w-7 h-7 rounded-lg object-cover border border-zinc-200 dark:border-[#2B2F39]"
                      />
                    </div>
                    <span className="text-xs font-semibold font-display text-zinc-900 dark:text-zinc-100">
                      {t.loginSetupTitle}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {loginSteps.map((stepLabel, idx) => {
                      const isDone = setupIndex > idx || (loginStage === 'ready' && idx === 2);
                      const isCurrent = setupIndex === idx && loginStage !== 'ready';
                      return (
                        <div
                          key={stepLabel}
                          className="flex items-center gap-2.5 text-xs transition-opacity duration-200"
                          style={{ opacity: setupIndex >= idx ? 1 : 0.42 }}
                        >
                          <span className="w-4 h-4 flex items-center justify-center shrink-0">
                            {isDone ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 animate-check-pop" />
                            ) : isCurrent ? (
                              <Loader2 className="w-3.5 h-3.5 text-zinc-800 dark:text-zinc-200 animate-spin" />
                            ) : (
                              <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 dark:bg-zinc-600" />
                            )}
                          </span>
                          <span
                            className={
                              isDone
                                ? 'text-zinc-900 dark:text-zinc-100 font-medium'
                                : 'text-zinc-600 dark:text-zinc-400'
                            }
                          >
                            {stepLabel}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <p className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{t.landingZeroKeyNote}</span>
                </p>
                <p>{t.landingPrivacyNote}</p>
              </div>
            </div>

            {/* Right 2.5D elevated visual frame with interactive pointer tilt */}
            <div className="lg:col-span-6 flex">
              <div
                {...heroTilt.handlers}
                style={heroTilt.style}
                className="w-full rounded-2xl overflow-hidden border border-zinc-200 dark:border-[#2B2F39] bg-zinc-100 dark:bg-[#17191E] flex flex-col surface-25d"
              >
                <div className="relative flex-1 min-h-[280px] lg:min-h-[380px] bg-zinc-200 dark:bg-[#14161B]">
                  {!imgFailed ? (
                    <img
                      src="/src/assets/images/workspace_daylight_desk_1797413097220.jpg"
                      alt="Architectural workspace desk"
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-[#17191E] dark:to-[#0D0E11]">
                      <Globe className="w-10 h-10 text-zinc-700 dark:text-zinc-300 mb-3" />
                      <p className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
                        {t.brandName}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 3-column structured capabilities row */}
          <div className="mt-12 pt-10 border-t border-zinc-200 dark:border-[#23262E] grid grid-cols-1 md:grid-cols-3 gap-8">
            <section
              id="mail-capability"
              className="space-y-2 p-5 rounded-xl bg-white dark:bg-[#131519] border border-zinc-200 dark:border-[#252832] surface-25d surface-25d-interactive"
            >
              <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-100 font-semibold font-display text-sm">
                <Mail className="w-4 h-4 text-zinc-700 dark:text-zinc-300 shrink-0" />
                <h2>{t.landingFeatureMailTitle}</h2>
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {t.landingFeatureMailDesc}
              </p>
            </section>

            <section
              id="docs-capability"
              className="space-y-2 p-5 rounded-xl bg-white dark:bg-[#131519] border border-zinc-200 dark:border-[#252832] surface-25d surface-25d-interactive"
            >
              <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-100 font-semibold font-display text-sm">
                <FileText className="w-4 h-4 text-zinc-700 dark:text-zinc-300 shrink-0" />
                <h2>{t.landingFeatureDocsTitle}</h2>
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {t.landingFeatureDocsDesc}
              </p>
            </section>

            <section
              id="glossary-capability"
              className="space-y-2 p-5 rounded-xl bg-white dark:bg-[#131519] border border-zinc-200 dark:border-[#252832] surface-25d surface-25d-interactive"
            >
              <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-100 font-semibold font-display text-sm">
                <Globe className="w-4 h-4 text-zinc-700 dark:text-zinc-300 shrink-0" />
                <h2>{t.landingFeatureGlossaryTitle}</h2>
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {t.landingFeatureGlossaryDesc}
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
