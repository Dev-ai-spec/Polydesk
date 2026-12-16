import { FileText, Globe, Keyboard, Mail, Moon, Sun, X } from 'lucide-react';
import { useSheetDragDismiss } from '../hooks/useInteractiveGestures.ts';
import { getTranslations } from '../i18n/translations.ts';
import type { LocaleCode, ThemeMode, WorkspaceSection } from '../types/workspace.ts';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  locale: LocaleCode;
  theme: ThemeMode;
  currentSection: WorkspaceSection;
  onSelectSection: (section: WorkspaceSection) => void;
  onToggleTheme: () => void;
  onClose: () => void;
}

export function KeyboardShortcutsModal({
  isOpen,
  locale,
  theme,
  currentSection,
  onSelectSection,
  onToggleTheme,
  onClose,
}: KeyboardShortcutsModalProps) {
  const { dragY, dragOpacity, isDragging, dragHandlers } = useSheetDragDismiss(isOpen, onClose);

  if (!isOpen) return null;

  const t = getTranslations(locale);

  const navItems: Array<{
    section: WorkspaceSection;
    label: string;
    keys: string[];
    icon: typeof Mail;
  }> = [
    { section: 'mail', label: t.navMail, keys: ['1', 'M'], icon: Mail },
    { section: 'documents', label: t.navDocuments, keys: ['2', 'D'], icon: FileText },
    { section: 'glossary', label: t.navGlossary, keys: ['3', 'G'], icon: Globe },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-[2px] p-0 sm:p-4 animate-modal-backdrop"
      style={{ opacity: dragOpacity }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        {...dragHandlers}
        style={{
          transform: dragY !== 0 ? `translateY(${dragY}px)` : undefined,
          transition: isDragging ? 'none' : 'transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="w-full sm:max-w-lg bg-white dark:bg-[#17191E] border border-zinc-200 dark:border-[#2B2F39] rounded-t-2xl sm:rounded-xl p-6 surface-25d animate-panel-reveal space-y-5 touch-none select-none"
      >
        <div className="flex justify-center -mt-2 mb-1 cursor-grab active:cursor-grabbing">
          <div className="w-10 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700" />
        </div>

        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Keyboard className="w-4 h-4 text-zinc-700 dark:text-zinc-300 shrink-0" />
              <h2
                id="shortcuts-modal-title"
                className="text-base font-semibold font-display text-zinc-950 dark:text-white"
              >
                {t.shortcutsTitle}
              </h2>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              {t.shortcutsSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.shortcutCloseModalDesc}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-[#22262E] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Workspace Quick Navigation */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold font-display text-zinc-700 dark:text-zinc-300">
            {t.shortcutsNavHeading}
          </h3>
          <div className="border border-zinc-200 dark:border-[#252832] rounded-xl overflow-hidden divide-y divide-zinc-200 dark:divide-[#23262E] bg-zinc-50 dark:bg-[#121418] surface-25d-well">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isCurrent = currentSection === item.section;
              return (
                <button
                  key={item.section}
                  type="button"
                  onClick={() => {
                    onSelectSection(item.section);
                    onClose();
                  }}
                  className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-4 text-left transition-all active:scale-[0.99] ${
                    isCurrent
                      ? 'bg-white dark:bg-[#1D2028] text-zinc-950 dark:text-white'
                      : 'text-zinc-700 dark:text-zinc-300 hover:bg-white/80 dark:hover:bg-[#191C22]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 text-zinc-600 dark:text-zinc-300 shrink-0" />
                    <span className="text-sm font-medium truncate">{item.label}</span>
                    {isCurrent && (
                      <span className="text-xs text-zinc-500 dark:text-zinc-400 whitespace-nowrap shrink-0">
                        · {t.shortcutCurrentLabel}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.keys.map((keyLabel, idx) => (
                      <span key={keyLabel} className="inline-flex items-center gap-1.5">
                        {idx > 0 && (
                          <span className="text-[11px] text-zinc-400 dark:text-zinc-500">/</span>
                        )}
                        <kbd className="min-w-6 h-6 px-1.5 inline-flex items-center justify-center text-[11px] font-mono tabular-nums font-medium rounded border border-zinc-300 dark:border-[#343946] bg-white dark:bg-[#17191E] text-zinc-800 dark:text-zinc-200 surface-25d-btn">
                          {keyLabel}
                        </kbd>
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* General Workspace Shortcuts */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold font-display text-zinc-700 dark:text-zinc-300">
            {t.shortcutsGeneralHeading}
          </h3>
          <div className="border border-zinc-200 dark:border-[#252832] rounded-xl overflow-hidden divide-y divide-zinc-200 dark:divide-[#23262E] bg-zinc-50 dark:bg-[#121418] surface-25d-well">
            <button
              type="button"
              onClick={onToggleTheme}
              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-4 text-left text-zinc-700 dark:text-zinc-300 hover:bg-white/80 dark:hover:bg-[#191C22] transition-all active:scale-[0.99]"
            >
              <span className="flex items-center gap-2.5 text-xs font-medium min-w-0">
                {theme === 'light' ? (
                  <Moon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                ) : (
                  <Sun className="w-3.5 h-3.5 text-zinc-300 shrink-0" />
                )}
                <span className="truncate">{t.shortcutToggleThemeDesc}</span>
              </span>
              <kbd className="min-w-6 h-6 px-1.5 inline-flex items-center justify-center text-[11px] font-mono tabular-nums font-medium rounded border border-zinc-300 dark:border-[#343946] bg-white dark:bg-[#17191E] text-zinc-800 dark:text-zinc-200 surface-25d-btn shrink-0">
                T
              </kbd>
            </button>

            <div className="px-3.5 py-2.5 flex items-center justify-between gap-4 text-xs text-zinc-700 dark:text-zinc-300">
              <span>{t.shortcutOpenModalDesc}</span>
              <kbd className="min-w-6 h-6 px-1.5 inline-flex items-center justify-center text-[11px] font-mono tabular-nums font-medium rounded border border-zinc-300 dark:border-[#343946] bg-white dark:bg-[#17191E] text-zinc-800 dark:text-zinc-200 surface-25d-btn shrink-0">
                ?
              </kbd>
            </div>

            <div className="px-3.5 py-2.5 flex items-center justify-between gap-4 text-xs text-zinc-700 dark:text-zinc-300">
              <span>{t.shortcutCloseModalDesc}</span>
              <kbd className="min-w-6 h-6 px-2 inline-flex items-center justify-center text-[11px] font-mono tabular-nums font-medium rounded border border-zinc-300 dark:border-[#343946] bg-white dark:bg-[#17191E] text-zinc-800 dark:text-zinc-200 surface-25d-btn shrink-0">
                Esc
              </kbd>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
          <span>{t.shortcutPressHint}</span>
          <span className="sm:hidden">{t.swipeHintLabel}</span>
        </div>
      </div>
    </div>
  );
}
