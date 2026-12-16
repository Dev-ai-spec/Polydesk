import { Download, Edit3, FileText, Globe, Plus, Search, Send, Trash2, X } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { getTranslations, LANGUAGE_OPTIONS } from '../i18n/translations.ts';
import type { EmailTemplate, GlossaryTerm, LocaleCode } from '../types/workspace.ts';
import { ConfirmModal } from './ConfirmModal.tsx';

interface GlossaryTemplatesViewProps {
  locale: LocaleCode;
  terms: GlossaryTerm[];
  templates: EmailTemplate[];
  onCreateTerm: (input: {
    sourceLang: string;
    targetLang: string;
    sourceTerm: string;
    targetTerm: string;
    category: string;
    notes: string;
  }) => Promise<void>;
  onUpdateTerm: (
    id: string,
    input: {
      sourceLang: string;
      targetLang: string;
      sourceTerm: string;
      targetTerm: string;
      category: string;
      notes: string;
    },
  ) => Promise<void>;
  onDeleteTerm: (id: string) => Promise<void>;
  onCreateTemplate: (input: {
    title: string;
    language: string;
    subject: string;
    body: string;
  }) => Promise<void>;
  onUpdateTemplate: (
    id: string,
    input: {
      title: string;
      language: string;
      subject: string;
      body: string;
    },
  ) => Promise<void>;
  onDeleteTemplate: (id: string) => Promise<void>;
  onUseTemplateInCompose: (template: EmailTemplate) => void;
}

export function GlossaryTemplatesView({
  locale,
  terms,
  templates,
  onCreateTerm,
  onUpdateTerm,
  onDeleteTerm,
  onCreateTemplate,
  onUpdateTemplate,
  onDeleteTemplate,
  onUseTemplateInCompose,
}: GlossaryTemplatesViewProps) {
  const t = getTranslations(locale);
  const [activeTab, setActiveTab] = useState<'glossary' | 'templates'>('glossary');
  const [termFilter, setTermFilter] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedPairs, setSelectedPairs] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  // Glossary form state
  const [editingTermId, setEditingTermId] = useState<string | null>(null);
  const [showTermForm, setShowTermForm] = useState(false);
  const [termForm, setTermForm] = useState({
    sourceLang: 'en',
    targetLang: 'es',
    sourceTerm: '',
    targetTerm: '',
    category: '',
    notes: '',
  });
  const [confirmDeleteTermTarget, setConfirmDeleteTermTarget] = useState<GlossaryTerm | null>(null);

  // Template form state
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [showTemplateForm, setShowTemplateForm] = useState(false);
  const [templateForm, setTemplateForm] = useState({
    title: '',
    language: 'en',
    subject: '',
    body: '',
  });
  const [confirmDeleteTplTarget, setConfirmDeleteTplTarget] = useState<EmailTemplate | null>(null);

  const availableCategories = useMemo(() => {
    const catMap = new Map<string, { key: string; label: string }>();
    let hasUncategorized = false;
    for (const item of terms) {
      const clean = item.category.trim();
      if (!clean) {
        hasUncategorized = true;
        continue;
      }
      const key = clean.toLowerCase();
      if (!catMap.has(key)) {
        catMap.set(key, { key, label: clean });
      }
    }
    const sorted = Array.from(catMap.values()).sort((a, b) => a.label.localeCompare(b.label));
    if (hasUncategorized && sorted.length > 0) {
      sorted.push({ key: '__uncategorized__', label: t.uncategorizedLabel });
    }
    return sorted;
  }, [terms, t.uncategorizedLabel]);

  const availablePairs = useMemo(() => {
    const pairMap = new Map<string, { key: string; label: string }>();
    for (const item of terms) {
      const key = `${item.sourceLang.toLowerCase()}->${item.targetLang.toLowerCase()}`;
      if (!pairMap.has(key)) {
        pairMap.set(key, { key, label: `${item.sourceLang} → ${item.targetLang}` });
      }
    }
    return Array.from(pairMap.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [terms]);

  const activeCategoryKeys = useMemo(
    () => selectedCategories.filter((k) => availableCategories.some((c) => c.key === k)),
    [selectedCategories, availableCategories],
  );

  const activePairKeys = useMemo(
    () => selectedPairs.filter((k) => availablePairs.some((p) => p.key === k)),
    [selectedPairs, availablePairs],
  );

  const hasGlossaryFilters =
    termFilter.trim().length > 0 || activeCategoryKeys.length > 0 || activePairKeys.length > 0;

  const toggleCategory = (catKey: string) => {
    setSelectedCategories((prev) =>
      prev.includes(catKey) ? prev.filter((k) => k !== catKey) : [...prev, catKey],
    );
  };

  const togglePair = (pairKey: string) => {
    setSelectedPairs((prev) =>
      prev.includes(pairKey) ? prev.filter((k) => k !== pairKey) : [...prev, pairKey],
    );
  };

  const clearGlossaryFilters = () => {
    setTermFilter('');
    setSelectedCategories([]);
    setSelectedPairs([]);
  };

  const filteredTerms = useMemo(() => {
    const q = termFilter.trim().toLowerCase();
    return terms.filter((item) => {
      const catKey = item.category.trim().toLowerCase() || '__uncategorized__';
      const matchesCategory =
        activeCategoryKeys.length === 0 || activeCategoryKeys.includes(catKey);
      if (!matchesCategory) return false;

      const pairKey = `${item.sourceLang.toLowerCase()}->${item.targetLang.toLowerCase()}`;
      const matchesPair = activePairKeys.length === 0 || activePairKeys.includes(pairKey);
      if (!matchesPair) return false;

      if (!q) return true;
      return (
        item.sourceTerm.toLowerCase().includes(q) ||
        item.targetTerm.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q) ||
        `${item.sourceLang} ${item.targetLang}`.toLowerCase().includes(q)
      );
    });
  }, [terms, termFilter, activeCategoryKeys, activePairKeys]);

  const handleTermSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!termForm.sourceTerm.trim() || !termForm.targetTerm.trim()) return;
    setIsBusy(true);
    setErrorMsg(null);
    try {
      if (editingTermId) {
        await onUpdateTerm(editingTermId, termForm);
      } else {
        await onCreateTerm(termForm);
      }
      setShowTermForm(false);
      setEditingTermId(null);
      setTermForm({
        sourceLang: 'en',
        targetLang: 'es',
        sourceTerm: '',
        targetTerm: '',
        category: '',
        notes: '',
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.errorGeneric);
    } finally {
      setIsBusy(false);
    }
  };

  const handleTemplateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!templateForm.title.trim() || !templateForm.body.trim()) return;
    setIsBusy(true);
    setErrorMsg(null);
    try {
      if (editingTemplateId) {
        await onUpdateTemplate(editingTemplateId, templateForm);
      } else {
        await onCreateTemplate(templateForm);
      }
      setShowTemplateForm(false);
      setEditingTemplateId(null);
      setTemplateForm({ title: '', language: 'en', subject: '', body: '' });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.errorGeneric);
    } finally {
      setIsBusy(false);
    }
  };

  const handleExportCsv = () => {
    const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const rows = [
      ['Source Language', 'Target Language', 'Source Term', 'Target Term', 'Category', 'Notes'],
      ...filteredTerms.map((item) => [
        item.sourceLang,
        item.targetLang,
        item.sourceTerm,
        item.targetTerm,
        item.category,
        item.notes,
      ]),
    ];
    const csv = rows.map((r) => r.map(escape).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'polydesk-glossary.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full flex flex-col bg-[#F8F9FA] dark:bg-[#0A0B0D] overflow-y-auto">
      {/* Sub-navigation bar */}
      <div className="px-6 py-4 border-b border-zinc-200 dark:border-[#23262E] bg-white dark:bg-[#111317] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-[#17191E] rounded-lg border border-zinc-200 dark:border-[#252832] surface-25d-well">
          <button
            type="button"
            onClick={() => setActiveTab('glossary')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'glossary'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 surface-25d-btn'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{t.glossaryTabTitle}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('templates')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'templates'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 surface-25d-btn'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{t.templatesTabTitle}</span>
          </button>
        </div>

        {activeTab === 'glossary' ? (
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={termFilter}
                onChange={(e) => setTermFilter(e.target.value)}
                placeholder={t.filterTermsPlaceholder}
                aria-label={t.filterTermsPlaceholder}
                className="h-9 pl-8 pr-7 w-60 text-xs rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-zinc-50 dark:bg-[#17191E] text-zinc-900 dark:text-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-500 surface-25d-well"
              />
              {termFilter && (
                <button
                  type="button"
                  onClick={() => setTermFilter('')}
                  aria-label={t.clearSearch}
                  className="p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 absolute right-1.5 top-1/2 -translate-y-1/2"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              disabled={filteredTerms.length === 0}
              onClick={handleExportCsv}
              className="h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-white dark:bg-[#17191E] text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#1F2229] whitespace-nowrap shrink-0 disabled:opacity-50 surface-25d-btn"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.exportCsv}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingTermId(null);
                setTermForm({
                  sourceLang: 'en',
                  targetLang: 'es',
                  sourceTerm: '',
                  targetTerm: '',
                  category: '',
                  notes: '',
                });
                setShowTermForm(true);
              }}
              className="h-9 px-4 inline-flex items-center gap-1.5 text-xs font-semibold rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 whitespace-nowrap shrink-0 surface-25d-btn"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.addTermButton}</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setEditingTemplateId(null);
              setTemplateForm({ title: '', language: locale, subject: '', body: '' });
              setShowTemplateForm(true);
            }}
            className="h-9 px-4 inline-flex items-center gap-1.5 text-xs font-semibold rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 whitespace-nowrap shrink-0 surface-25d-btn"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.addTemplateButton}</span>
          </button>
        )}
      </div>

      <div className="p-6 max-w-6xl w-full mx-auto space-y-6">
        {errorMsg && (
          <div className="p-3 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-300">
            {errorMsg}
          </div>
        )}

        {activeTab === 'glossary' ? (
          <>
            {showTermForm && (
              <form
                onSubmit={(e) => void handleTermSubmit(e)}
                className="p-5 rounded-xl border border-zinc-200 dark:border-[#252832] bg-white dark:bg-[#131519] space-y-4 surface-25d"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                      {t.sourceLangLabel}
                    </label>
                    <select
                      value={termForm.sourceLang}
                      onChange={(e) =>
                        setTermForm((prev) => ({ ...prev, sourceLang: e.target.value }))
                      }
                      className="w-full h-9 px-2.5 text-xs rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-zinc-50 dark:bg-[#17191E] text-zinc-900 dark:text-zinc-100 surface-25d-well"
                    >
                      {LANGUAGE_OPTIONS.map((opt) => (
                        <option key={opt.code} value={opt.code}>
                          {opt.nativeLabel} ({opt.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                      {t.targetLangLabel}
                    </label>
                    <select
                      value={termForm.targetLang}
                      onChange={(e) =>
                        setTermForm((prev) => ({ ...prev, targetLang: e.target.value }))
                      }
                      className="w-full h-9 px-2.5 text-xs rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-zinc-50 dark:bg-[#17191E] text-zinc-900 dark:text-zinc-100 surface-25d-well"
                    >
                      {LANGUAGE_OPTIONS.map((opt) => (
                        <option key={opt.code} value={opt.code}>
                          {opt.nativeLabel} ({opt.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                      {t.sourceTermLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={termForm.sourceTerm}
                      onChange={(e) =>
                        setTermForm((prev) => ({ ...prev, sourceTerm: e.target.value }))
                      }
                      className="w-full h-9 px-3 text-xs rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-zinc-50 dark:bg-[#17191E] text-zinc-900 dark:text-zinc-100 surface-25d-well"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                      {t.targetTermLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={termForm.targetTerm}
                      onChange={(e) =>
                        setTermForm((prev) => ({ ...prev, targetTerm: e.target.value }))
                      }
                      className="w-full h-9 px-3 text-xs rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-zinc-50 dark:bg-[#17191E] text-zinc-900 dark:text-zinc-100 surface-25d-well"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                      {t.categoryLabel}
                    </label>
                    <input
                      type="text"
                      value={termForm.category}
                      onChange={(e) =>
                        setTermForm((prev) => ({ ...prev, category: e.target.value }))
                      }
                      placeholder="Legal, Finance, Logistics"
                      className="w-full h-9 px-3 text-xs rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-zinc-50 dark:bg-[#17191E] text-zinc-900 dark:text-zinc-100 surface-25d-well"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                      {t.notesLabel}
                    </label>
                    <input
                      type="text"
                      value={termForm.notes}
                      onChange={(e) => setTermForm((prev) => ({ ...prev, notes: e.target.value }))}
                      className="w-full h-9 px-3 text-xs rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-zinc-50 dark:bg-[#17191E] text-zinc-900 dark:text-zinc-100 surface-25d-well"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowTermForm(false);
                      setEditingTermId(null);
                    }}
                    className="h-8 px-3 text-xs font-medium rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-white dark:bg-[#17191E] text-zinc-700 dark:text-zinc-200 surface-25d-btn"
                  >
                    {t.cancelButton}
                  </button>
                  <button
                    type="submit"
                    disabled={isBusy}
                    className="h-8 px-4 text-xs font-semibold rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 disabled:opacity-60 surface-25d-btn"
                  >
                    {t.saveButton}
                  </button>
                </div>
              </form>
            )}

            {terms.length > 0 && (
              <div className="p-4 rounded-xl border border-zinc-200 dark:border-[#252832] bg-white dark:bg-[#131519] space-y-3 surface-25d">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                    {filteredTerms.length} / {terms.length}
                  </span>
                  {hasGlossaryFilters && (
                    <button
                      type="button"
                      onClick={clearGlossaryFilters}
                      className="text-xs font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
                    >
                      {t.clearFiltersLabel}
                    </button>
                  )}
                </div>

                {availableCategories.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mr-1 whitespace-nowrap shrink-0">
                      {t.categoriesFilterLabel}
                    </span>
                    <div
                      role="group"
                      aria-label={t.categoriesFilterLabel}
                      className="flex flex-wrap items-center gap-1.5"
                    >
                      <button
                        type="button"
                        aria-pressed={activeCategoryKeys.length === 0}
                        onClick={() => setSelectedCategories([])}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                          activeCategoryKeys.length === 0
                            ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100 surface-25d-btn'
                            : 'bg-zinc-50 dark:bg-[#17191E] text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-[#2B2F39] hover:text-zinc-950 dark:hover:text-white surface-25d-well'
                        }`}
                      >
                        {t.filterAllLabel}
                      </button>
                      {availableCategories.map((cat) => {
                        const isSelected = activeCategoryKeys.includes(cat.key);
                        return (
                          <button
                            key={cat.key}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => toggleCategory(cat.key)}
                            className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                              isSelected
                                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100 surface-25d-btn'
                                : 'bg-zinc-50 dark:bg-[#17191E] text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-[#2B2F39] hover:text-zinc-950 dark:hover:text-white surface-25d-well'
                            }`}
                          >
                            {cat.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {availablePairs.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mr-1 whitespace-nowrap shrink-0">
                      {t.languagePairsFilterLabel}
                    </span>
                    <div
                      role="group"
                      aria-label={t.languagePairsFilterLabel}
                      className="flex flex-wrap items-center gap-1.5"
                    >
                      <button
                        type="button"
                        aria-pressed={activePairKeys.length === 0}
                        onClick={() => setSelectedPairs([])}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                          activePairKeys.length === 0
                            ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100 surface-25d-btn'
                            : 'bg-zinc-50 dark:bg-[#17191E] text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-[#2B2F39] hover:text-zinc-950 dark:hover:text-white surface-25d-well'
                        }`}
                      >
                        {t.filterAllLabel}
                      </button>
                      {availablePairs.map((pair) => {
                        const isSelected = activePairKeys.includes(pair.key);
                        return (
                          <button
                            key={pair.key}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => togglePair(pair.key)}
                            className={`px-2.5 py-1 text-xs font-mono tabular-nums font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                              isSelected
                                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100 surface-25d-btn'
                                : 'bg-zinc-50 dark:bg-[#17191E] text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-[#2B2F39] hover:text-zinc-950 dark:hover:text-white surface-25d-well'
                            }`}
                          >
                            {pair.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {terms.length === 0 ? (
              <div className="p-12 text-center border border-zinc-200 dark:border-[#252832] bg-white dark:bg-[#131519] rounded-xl surface-25d">
                <Globe className="w-7 h-7 text-zinc-400 mx-auto mb-2.5" />
                <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
                  {t.noTermsYet}
                </p>
              </div>
            ) : filteredTerms.length === 0 ? (
              <div className="p-10 text-center border border-zinc-200 dark:border-[#252832] bg-white dark:bg-[#131519] rounded-xl space-y-3 surface-25d">
                <Search className="w-6 h-6 text-zinc-400 mx-auto" />
                <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
                  {t.noMatchingTerms}
                </p>
                <button
                  type="button"
                  onClick={clearGlossaryFilters}
                  className="h-8 px-3.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-zinc-50 dark:bg-[#17191E] text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#1F2229] transition-colors whitespace-nowrap shrink-0 surface-25d-btn"
                >
                  {t.clearFiltersLabel}
                </button>
              </div>
            ) : (
              <div className="border border-zinc-200 dark:border-[#252832] bg-white dark:bg-[#131519] rounded-xl overflow-hidden surface-25d">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-zinc-50 dark:bg-[#17191E] border-b border-zinc-200 dark:border-[#23262E] text-zinc-500 dark:text-zinc-400 font-medium">
                      <th className="px-4 py-3">{t.sourceTermLabel}</th>
                      <th className="px-4 py-3">{t.targetTermLabel}</th>
                      <th className="px-4 py-3">Pair</th>
                      <th className="px-4 py-3">{t.categoryLabel}</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-[#23262E]">
                    {filteredTerms.map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-zinc-50/80 dark:hover:bg-[#17191E] transition-colors"
                      >
                        <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">
                          <div>{item.sourceTerm}</div>
                          {item.notes && (
                            <div className="text-[11px] font-normal text-zinc-500 dark:text-zinc-400 mt-0.5">
                              {item.notes}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 font-medium text-blue-600 dark:text-blue-400">
                          {item.targetTerm}
                        </td>
                        <td className="px-4 py-3 font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                          {item.sourceLang} → {item.targetLang}
                        </td>
                        <td className="px-4 py-3 text-zinc-600 dark:text-zinc-300">
                          {item.category || '—'}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTermId(item.id);
                                setTermForm({
                                  sourceLang: item.sourceLang,
                                  targetLang: item.targetLang,
                                  sourceTerm: item.sourceTerm,
                                  targetTerm: item.targetTerm,
                                  category: item.category,
                                  notes: item.notes,
                                });
                                setShowTermForm(true);
                              }}
                              aria-label={t.editButton}
                              className="p-1.5 rounded text-zinc-500 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#1F2229]"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteTermTarget(item)}
                              aria-label={t.deleteButton}
                              className="p-1.5 rounded text-zinc-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : (
          <>
            {showTemplateForm && (
              <form
                onSubmit={(e) => void handleTemplateSubmit(e)}
                className="p-5 rounded-xl border border-zinc-200 dark:border-[#252832] bg-white dark:bg-[#131519] space-y-4 surface-25d"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                      {t.templateTitleLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={templateForm.title}
                      onChange={(e) =>
                        setTemplateForm((prev) => ({ ...prev, title: e.target.value }))
                      }
                      className="w-full h-9 px-3 text-xs rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-zinc-50 dark:bg-[#17191E] text-zinc-900 dark:text-zinc-100 surface-25d-well"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                      {t.templateLanguageLabel}
                    </label>
                    <select
                      value={templateForm.language}
                      onChange={(e) =>
                        setTemplateForm((prev) => ({ ...prev, language: e.target.value }))
                      }
                      className="w-full h-9 px-2.5 text-xs rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-zinc-50 dark:bg-[#17191E] text-zinc-900 dark:text-zinc-100 surface-25d-well"
                    >
                      {LANGUAGE_OPTIONS.map((opt) => (
                        <option key={opt.code} value={opt.code}>
                          {opt.nativeLabel} ({opt.code})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                    {t.subjectLabel}
                  </label>
                  <input
                    type="text"
                    value={templateForm.subject}
                    onChange={(e) =>
                      setTemplateForm((prev) => ({ ...prev, subject: e.target.value }))
                    }
                    className="w-full h-9 px-3 text-xs rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-zinc-50 dark:bg-[#17191E] text-zinc-900 dark:text-zinc-100 surface-25d-well"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                    {t.bodyLabel}
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={templateForm.body}
                    onChange={(e) =>
                      setTemplateForm((prev) => ({ ...prev, body: e.target.value }))
                    }
                    className="w-full p-3 text-xs rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-zinc-50 dark:bg-[#17191E] text-zinc-900 dark:text-zinc-100 surface-25d-well"
                  />
                </div>

                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowTemplateForm(false);
                      setEditingTemplateId(null);
                    }}
                    className="h-8 px-3 text-xs font-medium rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-white dark:bg-[#17191E] text-zinc-700 dark:text-zinc-200 surface-25d-btn"
                  >
                    {t.cancelButton}
                  </button>
                  <button
                    type="submit"
                    disabled={isBusy}
                    className="h-8 px-4 text-xs font-semibold rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 disabled:opacity-60 surface-25d-btn"
                  >
                    {t.saveButton}
                  </button>
                </div>
              </form>
            )}

            {templates.length === 0 ? (
              <div className="p-12 text-center border border-zinc-200 dark:border-[#252832] bg-white dark:bg-[#131519] rounded-xl surface-25d">
                <FileText className="w-7 h-7 text-zinc-400 mx-auto mb-2.5" />
                <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
                  {t.noTemplatesYet}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {templates.map((tpl) => (
                  <article
                    key={tpl.id}
                    className="p-5 rounded-xl border border-zinc-200 dark:border-[#252832] bg-white dark:bg-[#131519] flex flex-col justify-between gap-4 surface-25d"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <h3 className="text-sm font-semibold font-display text-zinc-950 dark:text-white">
                          {tpl.title}
                        </h3>
                        <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                          {tpl.language}
                        </span>
                      </div>
                      {tpl.subject && (
                        <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                          {tpl.subject}
                        </p>
                      )}
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 whitespace-pre-wrap line-clamp-4 leading-relaxed">
                        {tpl.body}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-zinc-200 dark:border-[#23262E] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onUseTemplateInCompose(tpl)}
                        className="h-8 px-3 inline-flex items-center gap-1.5 text-xs font-medium rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 whitespace-nowrap shrink-0 surface-25d-btn"
                      >
                        <Send className="w-3 h-3" />
                        <span>{t.useInCompose}</span>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTemplateId(tpl.id);
                            setTemplateForm({
                              title: tpl.title,
                              language: tpl.language,
                              subject: tpl.subject,
                              body: tpl.body,
                            });
                            setShowTemplateForm(true);
                          }}
                          aria-label={t.editButton}
                          className="p-1.5 rounded text-zinc-500 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#1F2229]"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteTplTarget(tpl)}
                          aria-label={t.deleteButton}
                          className="p-1.5 rounded text-zinc-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(confirmDeleteTermTarget)}
        title={t.confirmDeleteTitle}
        description={t.confirmDeleteDesc}
        details={
          confirmDeleteTermTarget
            ? [`${confirmDeleteTermTarget.sourceTerm} → ${confirmDeleteTermTarget.targetTerm}`]
            : undefined
        }
        confirmLabel={t.deleteButton}
        cancelLabel={t.cancelButton}
        isDestructive
        isBusy={isBusy}
        onConfirm={async () => {
          if (!confirmDeleteTermTarget) return;
          setIsBusy(true);
          try {
            await onDeleteTerm(confirmDeleteTermTarget.id);
            setConfirmDeleteTermTarget(null);
          } finally {
            setIsBusy(false);
          }
        }}
        onCancel={() => setConfirmDeleteTermTarget(null)}
      />

      <ConfirmModal
        isOpen={Boolean(confirmDeleteTplTarget)}
        title={t.confirmDeleteTitle}
        description={t.confirmDeleteDesc}
        details={confirmDeleteTplTarget ? [confirmDeleteTplTarget.title] : undefined}
        confirmLabel={t.deleteButton}
        cancelLabel={t.cancelButton}
        isDestructive
        isBusy={isBusy}
        onConfirm={async () => {
          if (!confirmDeleteTplTarget) return;
          setIsBusy(true);
          try {
            await onDeleteTemplate(confirmDeleteTplTarget.id);
            setConfirmDeleteTplTarget(null);
          } finally {
            setIsBusy(false);
          }
        }}
        onCancel={() => setConfirmDeleteTplTarget(null)}
      />
    </div>
  );
}
