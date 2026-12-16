import type { User } from 'firebase/auth';
import { FileText, Globe, LogOut, Mail, Moon, Sun } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { DocumentStudio } from './components/DocumentStudio.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { GlossaryTemplatesView } from './components/GlossaryTemplatesView.tsx';
import { MailWorkspace, type ComposeDraft } from './components/MailWorkspace.tsx';
import { SignedOutLanding } from './components/SignedOutLanding.tsx';
import { getTranslations, LANGUAGE_OPTIONS } from './i18n/translations.ts';
import {
  clearAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from './lib/firebase.ts';
import {
  createEmailTemplate,
  createGlossaryTerm,
  deleteEmailTemplate,
  deleteGlossaryTerm,
  deleteWorkspaceDocument,
  getOrInitUserPreferences,
  listEmailTemplates,
  listGlossaryTerms,
  listWorkspaceDocuments,
  saveWorkspaceDocument,
  updateEmailTemplate,
  updateGlossaryTerm,
  updateUserPreferences,
  updateWorkspaceDocumentNotes,
} from './lib/firestoreWorkspace.ts';
import type {
  EmailTemplate,
  GlossaryTerm,
  LocaleCode,
  ThemeMode,
  WorkspaceDocumentRecord,
  WorkspaceSection,
} from './types/workspace.ts';

function readInitialLocale(): LocaleCode {
  try {
    const saved = localStorage.getItem('polydesk_locale');
    if (saved && ['en', 'es', 'fr', 'de', 'hi', 'ja'].includes(saved)) {
      return saved as LocaleCode;
    }
  } catch {
    // ignore storage access issues
  }
  return 'en';
}

function readInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem('polydesk_theme');
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
  } catch {
    // ignore storage access issues
  }
  return 'dark';
}

function WorkspaceShell() {
  const [locale, setLocale] = useState<LocaleCode>(readInitialLocale);
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);
  const [section, setSection] = useState<WorkspaceSection>('mail');

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [glossaryTerms, setGlossaryTerms] = useState<GlossaryTerm[]>([]);
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [savedDocuments, setSavedDocuments] = useState<WorkspaceDocumentRecord[]>([]);
  const [externalComposeDraft, setExternalComposeDraft] = useState<ComposeDraft | null>(null);

  const t = getTranslations(locale);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('polydesk_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem('polydesk_locale', locale);
    } catch {
      // ignore storage errors
    }
  }, [locale]);

  const hydrateUserWorkspace = useCallback(
    async (uid: string) => {
      const [prefs, loadedTerms, loadedTemplates, loadedDocs] = await Promise.all([
        getOrInitUserPreferences(uid, locale, theme),
        listGlossaryTerms(uid),
        listEmailTemplates(uid),
        listWorkspaceDocuments(uid),
      ]);
      setLocale(prefs.preferredLocale);
      setTheme(prefs.preferredTheme);
      setGlossaryTerms(loadedTerms);
      setTemplates(loadedTemplates);
      setSavedDocuments(loadedDocs);
    },
    [locale, theme],
  );

  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
        void hydrateUserWorkspace(signedInUser.uid);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      },
    );
    return unsubscribe;
  }, [hydrateUserWorkspace]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setAuthNotice(null);
    try {
      const result = await googleSignIn();
      setUser(result.user);
      setToken(result.accessToken);
      setNeedsAuth(false);
      await hydrateUserWorkspace(result.user.uid);
    } catch (err) {
      console.error('Sign-in failed:', err);
      setAuthNotice('Sign-in was cancelled or blocked. Please allow pop-ups and try again.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleReauth = async () => {
    try {
      const result = await googleSignIn();
      setUser(result.user);
      setToken(result.accessToken);
    } catch (err) {
      console.error('Re-authentication failed:', err);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setToken(null);
    setNeedsAuth(true);
    setGlossaryTerms([]);
    setTemplates([]);
    setSavedDocuments([]);
  };

  const handleChangeLocale = (nextLocale: LocaleCode) => {
    setLocale(nextLocale);
    if (user) {
      void updateUserPreferences(user.uid, nextLocale, theme);
    }
  };

  const handleToggleTheme = () => {
    const nextTheme: ThemeMode = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    if (user) {
      void updateUserPreferences(user.uid, locale, nextTheme);
    }
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA] dark:bg-[#0A0B0D] text-zinc-600 dark:text-zinc-300">
        <div className="flex flex-col items-center gap-3">
          <div className="w-6 h-6 rounded-full border-2 border-zinc-900 dark:border-zinc-100 border-t-transparent animate-spin" />
          <p className="text-sm font-medium">{t.checkingSession}</p>
        </div>
      </div>
    );
  }

  if (needsAuth || !user) {
    return (
      <SignedOutLanding
        locale={locale}
        theme={theme}
        isSigningIn={isLoggingIn}
        notice={authNotice}
        onChangeLocale={handleChangeLocale}
        onToggleTheme={handleToggleTheme}
        onSignIn={() => void handleLogin()}
      />
    );
  }

  const sectionLabel =
    section === 'mail'
      ? t.navMail
      : section === 'documents'
        ? t.navDocuments
        : t.navGlossary;

  return (
    <div className="h-screen flex flex-col lg:flex-row bg-[#F8F9FA] dark:bg-[#0A0B0D] text-zinc-900 dark:text-zinc-100 overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className="lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-[#23262E] bg-[#F4F4F5] dark:bg-[#0D0E11] flex flex-col justify-between">
        <div>
          <div className="h-16 px-5 border-b border-zinc-200 dark:border-[#23262E] flex items-center justify-between">
            <span className="text-lg font-bold font-display tracking-tight text-zinc-950 dark:text-white whitespace-nowrap">
              {t.brandName}
            </span>
          </div>

          <nav className="p-3 flex lg:flex-col gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => setSection('mail')}
              className={`px-3.5 py-2.5 rounded-lg text-sm font-medium inline-flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0 ${
                section === 'mail'
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 surface-25d-btn'
                  : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-[#191C22]'
              }`}
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span>{t.navMail}</span>
            </button>

            <button
              type="button"
              onClick={() => setSection('documents')}
              className={`px-3.5 py-2.5 rounded-lg text-sm font-medium inline-flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0 ${
                section === 'documents'
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 surface-25d-btn'
                  : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-[#191C22]'
              }`}
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>{t.navDocuments}</span>
            </button>

            <button
              type="button"
              onClick={() => setSection('glossary')}
              className={`px-3.5 py-2.5 rounded-lg text-sm font-medium inline-flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0 ${
                section === 'glossary'
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 surface-25d-btn'
                  : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-[#191C22]'
              }`}
            >
              <Globe className="w-4 h-4 shrink-0" />
              <span>{t.navGlossary}</span>
            </button>
          </nav>
        </div>

        {/* Workspace Controls & User Profile */}
        <div className="hidden lg:block p-4 border-t border-zinc-200 dark:border-[#23262E] space-y-3">
          <div className="space-y-1.5">
            <label
              htmlFor="sidebar-locale-select"
              className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400"
            >
              {t.languageLabel}
            </label>
            <select
              id="sidebar-locale-select"
              value={locale}
              onChange={(e) => handleChangeLocale(e.target.value as LocaleCode)}
              className="w-full h-9 px-2.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-white dark:bg-[#17191E] text-zinc-800 dark:text-zinc-200 focus-visible:outline-2 focus-visible:outline-blue-500 surface-25d-well"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeLabel}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleToggleTheme}
            className="w-full h-9 px-3 inline-flex items-center justify-between text-xs font-medium rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-white dark:bg-[#17191E] text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#1F2229] transition-colors surface-25d-btn"
          >
            <span>{theme === 'light' ? t.themeLight : t.themeDark}</span>
            {theme === 'light' ? (
              <Moon className="w-3.5 h-3.5 text-zinc-500" />
            ) : (
              <Sun className="w-3.5 h-3.5 text-zinc-300" />
            )}
          </button>

          <div className="pt-2 border-t border-zinc-200 dark:border-[#23262E] flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                {user.displayName || user.email}
              </p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                {user.email}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleLogout()}
              aria-label={t.signOut}
              title={t.signOut}
              className="p-2 rounded-lg text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-200/70 dark:hover:bg-[#191C22] shrink-0 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        {/* Top Header Contract */}
        <header className="h-16 px-6 border-b border-zinc-200 dark:border-[#23262E] bg-white dark:bg-[#111317] flex items-center justify-between gap-8 shrink-0">
          <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400 whitespace-nowrap shrink-0">
            <span className="font-semibold font-display text-zinc-950 dark:text-zinc-100">
              {t.brandName}
            </span>
            <span aria-hidden="true">/</span>
            <span className="text-zinc-700 dark:text-zinc-200 font-medium">{sectionLabel}</span>
          </div>

          <div className="hidden sm:flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400 font-mono tabular-nums whitespace-nowrap">
            <span>
              {glossaryTerms.length} {t.navGlossary.toLowerCase()}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {savedDocuments.length} {t.navDocuments.toLowerCase()}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={theme === 'light' ? t.switchToDark : t.switchToLight}
              className="lg:hidden h-9 px-2.5 inline-flex items-center justify-center rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-white dark:bg-[#17191E] text-zinc-700 dark:text-zinc-200 surface-25d-btn"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => void handleLogout()}
              className="h-9 px-3.5 inline-flex items-center gap-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-white dark:bg-[#17191E] text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#1F2229] transition-colors whitespace-nowrap shrink-0 surface-25d-btn"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.signOut}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 min-h-0 overflow-hidden">
          {section === 'mail' && (
            <MailWorkspace
              locale={locale}
              accessToken={token}
              glossaryTerms={glossaryTerms}
              templates={templates}
              externalDraft={externalComposeDraft}
              onClearExternalDraft={() => setExternalComposeDraft(null)}
              onAuthExpired={() => {
                clearAccessToken();
                setToken(null);
              }}
              onReauthClick={() => void handleReauth()}
            />
          )}

          {section === 'documents' && (
            <DocumentStudio
              locale={locale}
              glossaryTerms={glossaryTerms}
              savedDocuments={savedDocuments}
              onSaveDocument={async (input) => {
                const created = await saveWorkspaceDocument(user.uid, input);
                setSavedDocuments((prev) => [created, ...prev]);
                return created;
              }}
              onUpdateDocumentNotes={async (docId, userNotes, tags) => {
                await updateWorkspaceDocumentNotes(user.uid, docId, userNotes, tags);
                setSavedDocuments((prev) =>
                  prev.map((d) => (d.id === docId ? { ...d, userNotes, tags } : d)),
                );
              }}
              onDeleteDocument={async (docId) => {
                await deleteWorkspaceDocument(user.uid, docId);
                setSavedDocuments((prev) => prev.filter((d) => d.id !== docId));
              }}
            />
          )}

          {section === 'glossary' && (
            <GlossaryTemplatesView
              locale={locale}
              terms={glossaryTerms}
              templates={templates}
              onCreateTerm={async (input) => {
                const created = await createGlossaryTerm(user.uid, input);
                setGlossaryTerms((prev) => [created, ...prev]);
              }}
              onUpdateTerm={async (id, input) => {
                await updateGlossaryTerm(user.uid, id, input);
                setGlossaryTerms((prev) =>
                  prev.map((item) => (item.id === id ? { ...item, ...input } : item)),
                );
              }}
              onDeleteTerm={async (id) => {
                await deleteGlossaryTerm(user.uid, id);
                setGlossaryTerms((prev) => prev.filter((item) => item.id !== id));
              }}
              onCreateTemplate={async (input) => {
                const created = await createEmailTemplate(user.uid, input);
                setTemplates((prev) => [created, ...prev]);
              }}
              onUpdateTemplate={async (id, input) => {
                await updateEmailTemplate(user.uid, id, input);
                setTemplates((prev) =>
                  prev.map((item) => (item.id === id ? { ...item, ...input } : item)),
                );
              }}
              onDeleteTemplate={async (id) => {
                await deleteEmailTemplate(user.uid, id);
                setTemplates((prev) => prev.filter((item) => item.id !== id));
              }}
              onUseTemplateInCompose={(tpl) => {
                setExternalComposeDraft({
                  to: '',
                  cc: '',
                  subject: tpl.subject,
                  body: tpl.body,
                });
                setSection('mail');
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <WorkspaceShell />
    </ErrorBoundary>
  );
}
