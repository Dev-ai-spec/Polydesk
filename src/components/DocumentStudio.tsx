import {
  BookmarkCheck,
  BookmarkPlus,
  Download,
  FileSpreadsheet,
  FileText,
  Presentation,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useMemo, useRef, useState, type DragEvent } from 'react';
import { getTranslations } from '../i18n/translations.ts';
import {
  exportInspectedDocumentAsMarkdown,
  exportInspectedDocumentAsPdf,
} from '../lib/docExporters.ts';
import { findGlossaryMatches, parseDocumentFile } from '../lib/docParsers.ts';
import type {
  GlossaryTerm,
  LocaleCode,
  ParsedDocumentResult,
  WorkspaceDocumentRecord,
} from '../types/workspace.ts';
import { ConfirmModal } from './ConfirmModal.tsx';
import { HighlightedText } from './HighlightedText.tsx';

interface DocumentStudioProps {
  locale: LocaleCode;
  glossaryTerms: GlossaryTerm[];
  savedDocuments: WorkspaceDocumentRecord[];
  onSaveDocument: (input: {
    fileName: string;
    fileType: ParsedDocumentResult['fileType'];
    fileSizeBytes: number;
    sectionCount: number;
    wordCount: number;
    previewText: string;
    userNotes: string;
    tags: string[];
  }) => Promise<WorkspaceDocumentRecord>;
  onUpdateDocumentNotes: (docId: string, userNotes: string, tags: string[]) => Promise<void>;
  onDeleteDocument: (docId: string) => Promise<void>;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function DocumentStudio({
  locale,
  glossaryTerms,
  savedDocuments,
  onSaveDocument,
  onUpdateDocumentNotes,
  onDeleteDocument,
}: DocumentStudioProps) {
  const t = getTranslations(locale);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  const [parsedDoc, setParsedDoc] = useState<ParsedDocumentResult | null>(null);
  const [activeSavedId, setActiveSavedId] = useState<string | null>(null);
  const [activeSheetIdx, setActiveSheetIdx] = useState(0);
  const [docSearch, setDocSearch] = useState('');
  const [librarySearch, setLibrarySearch] = useState('');
  const [selectedDocTags, setSelectedDocTags] = useState<string[]>([]);

  const [notesInput, setNotesInput] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [confirmDeleteDoc, setConfirmDeleteDoc] = useState<WorkspaceDocumentRecord | null>(null);

  const activeSavedRecord = useMemo(
    () => savedDocuments.find((d) => d.id === activeSavedId) ?? null,
    [savedDocuments, activeSavedId],
  );

  const availableDocTags = useMemo(() => {
    const tagMap = new Map<string, { key: string; label: string; count: number }>();
    for (const docItem of savedDocuments) {
      const seenInDoc = new Set<string>();
      for (const rawTag of docItem.tags) {
        const clean = rawTag.trim();
        if (!clean) continue;
        const key = clean.toLowerCase();
        if (seenInDoc.has(key)) continue;
        seenInDoc.add(key);
        const existing = tagMap.get(key);
        if (existing) {
          existing.count += 1;
        } else {
          tagMap.set(key, { key, label: clean, count: 1 });
        }
      }
    }
    return Array.from(tagMap.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [savedDocuments]);

  const activeDocTagKeys = useMemo(
    () => selectedDocTags.filter((key) => availableDocTags.some((tag) => tag.key === key)),
    [selectedDocTags, availableDocTags],
  );

  const filteredSavedDocuments = useMemo(() => {
    const q = librarySearch.trim().toLowerCase();
    return savedDocuments.filter((docItem) => {
      const normalizedTags = docItem.tags.map((tag) => tag.trim().toLowerCase()).filter(Boolean);
      const matchesTags =
        activeDocTagKeys.length === 0 ||
        normalizedTags.some((tagKey) => activeDocTagKeys.includes(tagKey));
      if (!matchesTags) return false;
      if (!q) return true;
      return (
        docItem.fileName.toLowerCase().includes(q) ||
        docItem.fileType.toLowerCase().includes(q) ||
        docItem.userNotes.toLowerCase().includes(q) ||
        docItem.previewText.toLowerCase().includes(q) ||
        normalizedTags.some((tagKey) => tagKey.includes(q))
      );
    });
  }, [savedDocuments, librarySearch, activeDocTagKeys]);

  const hasLibraryFilters = librarySearch.trim().length > 0 || activeDocTagKeys.length > 0;

  const toggleDocTag = (tagKey: string) => {
    setSelectedDocTags((prev) =>
      prev.includes(tagKey) ? prev.filter((k) => k !== tagKey) : [...prev, tagKey],
    );
  };

  const clearLibraryFilters = () => {
    setLibrarySearch('');
    setSelectedDocTags([]);
  };

  const activeFullText = parsedDoc?.fullText ?? activeSavedRecord?.previewText ?? '';

  const glossaryMatches = useMemo(
    () => findGlossaryMatches(activeFullText, glossaryTerms),
    [activeFullText, glossaryTerms],
  );

  const handleFile = async (file: File) => {
    setIsParsing(true);
    setParseError(null);
    setSaveNotice(null);
    try {
      const result = await parseDocumentFile(file);
      setParsedDoc(result);
      setActiveSavedId(null);
      setActiveSheetIdx(0);
      setNotesInput('');
      setTagsInput('');
    } catch (err) {
      setParseError(err instanceof Error ? err.message : t.errorGeneric);
    } finally {
      setIsParsing(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  const handleSelectSaved = (rec: WorkspaceDocumentRecord) => {
    setParsedDoc(null);
    setActiveSavedId(rec.id);
    setNotesInput(rec.userNotes);
    setTagsInput(rec.tags.join(', '));
    setSaveNotice(null);
    setParseError(null);
  };

  const handleSaveNewToLibrary = async () => {
    if (!parsedDoc) return;
    setIsSaving(true);
    setSaveNotice(null);
    try {
      const tags = tagsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const created = await onSaveDocument({
        fileName: parsedDoc.fileName,
        fileType: parsedDoc.fileType,
        fileSizeBytes: parsedDoc.fileSizeBytes,
        sectionCount: parsedDoc.sectionCount,
        wordCount: parsedDoc.wordCount,
        previewText: parsedDoc.previewText,
        userNotes: notesInput,
        tags,
      });
      setActiveSavedId(created.id);
      setSaveNotice(t.notesSavedNotice);
    } catch (err) {
      setParseError(err instanceof Error ? err.message : t.errorGeneric);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveExistingNotes = async () => {
    if (!activeSavedRecord) return;
    setIsSaving(true);
    setSaveNotice(null);
    try {
      const tags = tagsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      await onUpdateDocumentNotes(activeSavedRecord.id, notesInput, tags);
      setSaveNotice(t.notesSavedNotice);
    } catch (err) {
      setParseError(err instanceof Error ? err.message : t.errorGeneric);
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteDoc) return;
    setIsSaving(true);
    try {
      await onDeleteDocument(confirmDeleteDoc.id);
      if (activeSavedId === confirmDeleteDoc.id) {
        setActiveSavedId(null);
      }
      setConfirmDeleteDoc(null);
    } catch (err) {
      setParseError(err instanceof Error ? err.message : t.errorGeneric);
    } finally {
      setIsSaving(false);
    }
  };

  const renderDocIcon = (type: string) => {
    if (type === 'xlsx' || type === 'csv') return FileSpreadsheet;
    if (type === 'pptx') return Presentation;
    return FileText;
  };

  const canExport = Boolean(parsedDoc || activeSavedRecord);

  const buildExportPayload = () => ({
    parsedDoc,
    savedRecord: activeSavedRecord,
    glossaryMatches,
    notes: notesInput,
    tags: tagsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  });

  const handleExportMarkdown = () => {
    if (!canExport) return;
    exportInspectedDocumentAsMarkdown(buildExportPayload());
  };

  const handleExportPdf = () => {
    if (!canExport) return;
    exportInspectedDocumentAsPdf(buildExportPayload());
  };

  const filteredSearch = docSearch.trim().toLowerCase();

  return (
    <div className="h-full flex flex-col bg-[#F8F9FA] dark:bg-[#0A0B0D] overflow-hidden">
      {/* Header strip */}
      <div className="px-6 py-4 border-b border-zinc-200 dark:border-[#23262E] bg-white dark:bg-[#111317] flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold font-display text-zinc-950 dark:text-white">
            {t.docsTitle}
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.docsSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportMarkdown}
            disabled={!canExport}
            className="h-9 px-3.5 inline-flex items-center gap-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-white dark:bg-[#17191E] text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#1F2229] transition-colors whitespace-nowrap shrink-0 disabled:opacity-45 disabled:pointer-events-none surface-25d-btn"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.exportMarkdown}</span>
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            disabled={!canExport}
            className="h-9 px-3.5 inline-flex items-center gap-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-white dark:bg-[#17191E] text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#1F2229] transition-colors whitespace-nowrap shrink-0 disabled:opacity-45 disabled:pointer-events-none surface-25d-btn"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{t.exportPdf}</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.xlsx,.xls,.pptx,.csv,.txt"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFile(file);
              e.target.value = '';
            }}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isParsing}
            className="h-9 px-4 inline-flex items-center gap-1.5 text-xs font-semibold rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 surface-25d-btn"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{isParsing ? t.parsingFile : t.chooseFile}</span>
          </button>
        </div>
      </div>

      {/* Main 3-column workspace */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
        {/* Left Library + Dropzone */}
        <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-[#23262E] p-4 overflow-y-auto bg-[#F4F4F5] dark:bg-[#0D0E11] space-y-6">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`p-5 rounded-xl border border-dashed text-center cursor-pointer transition-colors ${
              isDragging
                ? 'border-zinc-900 dark:border-zinc-200 bg-zinc-200/70 dark:bg-[#191C22]'
                : 'border-zinc-300 dark:border-[#2E323D] hover:border-zinc-400 dark:hover:border-[#3F4452] bg-white dark:bg-[#14161B] surface-25d'
            }`}
          >
            <Upload className="w-5 h-5 text-zinc-700 dark:text-zinc-300 mx-auto mb-2" />
            <p className="text-xs font-semibold font-display text-zinc-900 dark:text-zinc-100 mb-1">
              {t.uploadDropTitle}
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
              {t.uploadDropHint}
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold font-display text-zinc-700 dark:text-zinc-300">
                {t.savedDocumentsTitle}
              </h2>
              {savedDocuments.length > 0 && (
                <span className="text-[11px] font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                  {filteredSavedDocuments.length}/{savedDocuments.length}
                </span>
              )}
            </div>

            {savedDocuments.length > 0 && (
              <div className="space-y-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={librarySearch}
                    onChange={(e) => setLibrarySearch(e.target.value)}
                    placeholder={t.librarySearchPlaceholder}
                    aria-label={t.librarySearchPlaceholder}
                    className="w-full h-8 pl-8 pr-7 text-xs rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-white dark:bg-[#17191E] text-zinc-900 dark:text-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-500 surface-25d-well"
                  />
                  {librarySearch && (
                    <button
                      type="button"
                      onClick={() => setLibrarySearch('')}
                      aria-label={t.clearSearch}
                      className="p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 absolute right-1.5 top-1/2 -translate-y-1/2"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {availableDocTags.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                        {t.tagsFilterLabel}
                      </span>
                      {hasLibraryFilters && (
                        <button
                          type="button"
                          onClick={clearLibraryFilters}
                          className="text-[11px] font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
                        >
                          {t.clearFiltersLabel}
                        </button>
                      )}
                    </div>
                    <div
                      role="group"
                      aria-label={t.tagsFilterLabel}
                      className="flex flex-wrap items-center gap-1.5"
                    >
                      <button
                        type="button"
                        aria-pressed={activeDocTagKeys.length === 0}
                        onClick={() => setSelectedDocTags([])}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                          activeDocTagKeys.length === 0
                            ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100 surface-25d-btn'
                            : 'bg-white dark:bg-[#17191E] text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-[#2B2F39] hover:text-zinc-950 dark:hover:text-white surface-25d-well'
                        }`}
                      >
                        {t.filterAllLabel}
                      </button>
                      {availableDocTags.map((tag) => {
                        const isSelected = activeDocTagKeys.includes(tag.key);
                        return (
                          <button
                            key={tag.key}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => toggleDocTag(tag.key)}
                            className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                              isSelected
                                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100 surface-25d-btn'
                                : 'bg-white dark:bg-[#17191E] text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-[#2B2F39] hover:text-zinc-950 dark:hover:text-white surface-25d-well'
                            }`}
                          >
                            {tag.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {availableDocTags.length === 0 && hasLibraryFilters && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={clearLibraryFilters}
                      className="text-[11px] font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
                    >
                      {t.clearFiltersLabel}
                    </button>
                  </div>
                )}
              </div>
            )}

            {savedDocuments.length === 0 ? (
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {t.noSavedDocs}
              </p>
            ) : filteredSavedDocuments.length === 0 ? (
              <div className="p-4 rounded-xl border border-zinc-200 dark:border-[#252832] bg-white dark:bg-[#131519] text-center space-y-2.5 surface-25d">
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  {t.noMatchingDocs}
                </p>
                <button
                  type="button"
                  onClick={clearLibraryFilters}
                  className="h-7 px-3 text-[11px] font-medium rounded-md border border-zinc-200 dark:border-[#2B2F39] bg-zinc-50 dark:bg-[#17191E] text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#1F2229] transition-colors whitespace-nowrap shrink-0 surface-25d-btn"
                >
                  {t.clearFiltersLabel}
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-zinc-200 dark:divide-[#23262E] border border-zinc-200 dark:border-[#252832] rounded-xl bg-white dark:bg-[#131519] overflow-hidden surface-25d">
                {filteredSavedDocuments.map((docItem) => {
                  const Icon = renderDocIcon(docItem.fileType);
                  const active = activeSavedId === docItem.id && !parsedDoc;
                  const cleanTags = docItem.tags.map((tag) => tag.trim()).filter(Boolean);
                  return (
                    <li key={docItem.id}>
                      <div
                        onClick={() => handleSelectSaved(docItem)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleSelectSaved(docItem);
                          }
                        }}
                        className={`px-3.5 py-2.5 flex items-start justify-between gap-2 cursor-pointer transition-colors ${
                          active
                            ? 'bg-zinc-100 dark:bg-[#1A1D24]'
                            : 'hover:bg-zinc-50 dark:hover:bg-[#17191E]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <Icon className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 shrink-0" />
                            <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
                              {docItem.fileName}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[11px] font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                            {docItem.fileType.toUpperCase()} · {docItem.wordCount} w · {formatBytes(docItem.fileSizeBytes)}
                          </div>
                          {cleanTags.length > 0 && (
                            <div className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                              {cleanTags.join(' · ')}
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmDeleteDoc(docItem);
                          }}
                          aria-label={t.deleteDocument}
                          className="p-1 text-zinc-400 hover:text-red-600 dark:hover:text-red-400 shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>

        {/* Center Extracted Content Viewport */}
        <div className="lg:col-span-6 border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-[#23262E] bg-white dark:bg-[#121418] overflow-y-auto p-6">
          {parseError && (
            <div className="mb-4 p-3 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-300">
              {parseError}
            </div>
          )}

          {!parsedDoc && !activeSavedRecord ? (
            <div className="h-full min-h-[320px] flex flex-col items-center justify-center text-center p-8">
              <FileText className="w-8 h-8 text-zinc-300 dark:text-zinc-700 mb-3" />
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                {t.uploadDropTitle}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm">
                {t.uploadDropHint}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Document Header & Stats */}
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-zinc-200 dark:border-[#23262E]">
                <div className="min-w-0">
                  <h2 className="text-base font-bold font-display text-zinc-950 dark:text-white truncate">
                    {parsedDoc?.fileName ?? activeSavedRecord?.fileName}
                  </h2>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400 font-mono tabular-nums">
                    <span>
                      {t.docStatsSize}:{' '}
                      {formatBytes(parsedDoc?.fileSizeBytes ?? activeSavedRecord?.fileSizeBytes ?? 0)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {t.docStatsWords}:{' '}
                      {(parsedDoc?.wordCount ?? activeSavedRecord?.wordCount ?? 0).toLocaleString()}
                    </span>
                    {parsedDoc && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {t.docStatsChars}: {parsedDoc.characterCount.toLocaleString()}
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>
                      {t.docStatsSections}:{' '}
                      {parsedDoc?.sectionCount ?? activeSavedRecord?.sectionCount ?? 0}
                    </span>
                  </div>
                </div>

                {parsedDoc && (
                  <button
                    type="button"
                    disabled={isSaving || Boolean(activeSavedId)}
                    onClick={() => void handleSaveNewToLibrary()}
                    className="h-8 px-3.5 inline-flex items-center gap-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-white dark:bg-[#17191E] text-zinc-800 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-[#1F2229] transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 surface-25d-btn"
                  >
                    {activeSavedId ? (
                      <>
                        <BookmarkCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>{t.savedBadge}</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="w-3.5 h-3.5" />
                        <span>{t.saveToLibrary}</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Filter inside document */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={docSearch}
                  onChange={(e) => setDocSearch(e.target.value)}
                  placeholder={t.docSearchPlaceholder}
                  className="w-full h-9 pl-8 pr-3 text-xs rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-zinc-50 dark:bg-[#17191E] text-zinc-900 dark:text-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-500 surface-25d-well"
                />
              </div>

              {/* Format-specific deterministic views */}
              {parsedDoc?.pdfPages && (
                <div className="space-y-4">
                  {parsedDoc.pdfPages
                    .filter((p) => !filteredSearch || p.text.toLowerCase().includes(filteredSearch))
                    .map((page) => (
                      <section
                        key={page.pageNumber}
                        className="p-4 rounded-xl border border-zinc-200 dark:border-[#252832] bg-zinc-50/70 dark:bg-[#16181D] surface-25d"
                      >
                        <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 font-mono tabular-nums mb-2">
                          <span>
                            {t.pageLabel} {page.pageNumber}
                          </span>
                          <span>{page.wordCount} w</span>
                        </div>
                        <div className="text-sm text-zinc-800 dark:text-zinc-200">
                          <HighlightedText
                            text={page.text || '(No selectable text on this page)'}
                            terms={glossaryTerms}
                            searchQuery={docSearch}
                          />
                        </div>
                      </section>
                    ))}
                </div>
              )}

              {parsedDoc?.docxParagraphs && (
                <div className="space-y-3 text-sm text-zinc-800 dark:text-zinc-200">
                  {parsedDoc.docxParagraphs
                    .filter((p) => !filteredSearch || p.toLowerCase().includes(filteredSearch))
                    .map((para, idx) => (
                      <div key={idx} className="pb-2 border-b border-zinc-100 dark:border-[#1E2128]">
                        <HighlightedText
                          text={para}
                          terms={glossaryTerms}
                          searchQuery={docSearch}
                        />
                      </div>
                    ))}
                </div>
              )}

              {parsedDoc?.sheets && parsedDoc.sheets.length > 0 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-1 p-1 bg-zinc-100 dark:bg-[#17191E] border border-zinc-200 dark:border-[#252832] rounded-lg w-fit surface-25d-well">
                    {parsedDoc.sheets.map((sheet, idx) => (
                      <button
                        key={sheet.name}
                        type="button"
                        onClick={() => setActiveSheetIdx(idx)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                          activeSheetIdx === idx
                            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 surface-25d-btn'
                            : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
                        }`}
                      >
                        {sheet.name} ({sheet.rowCount})
                      </button>
                    ))}
                  </div>

                  {(() => {
                    const activeSheet = parsedDoc.sheets[activeSheetIdx];
                    if (!activeSheet) return null;
                    const visibleRows = activeSheet.rows.filter(
                      (row) =>
                        !filteredSearch ||
                        row.some((cell) => cell.toLowerCase().includes(filteredSearch)),
                    );
                    return (
                      <div className="border border-zinc-200 dark:border-[#252832] rounded-xl overflow-auto max-h-[460px] surface-25d">
                        <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
                          <tbody>
                            {visibleRows.map((row, rIdx) => (
                              <tr
                                key={rIdx}
                                className={`border-b border-zinc-200 dark:border-[#23262E] ${
                                  rIdx === 0
                                    ? 'bg-zinc-100 dark:bg-[#17191E] font-semibold text-zinc-900 dark:text-zinc-100'
                                    : 'hover:bg-zinc-50 dark:hover:bg-[#16181D] text-zinc-700 dark:text-zinc-300'
                                }`}
                              >
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className="px-3 py-2 border-r border-zinc-200/70 dark:border-[#23262E] last:border-r-0 max-w-[240px] truncate"
                                    title={cell}
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    );
                  })()}
                </div>
              )}

              {parsedDoc?.slides && (
                <div className="space-y-4">
                  {parsedDoc.slides
                    .filter(
                      (s) =>
                        !filteredSearch ||
                        [s.title, ...s.bodyLines, s.speakerNotes]
                          .join(' ')
                          .toLowerCase()
                          .includes(filteredSearch),
                    )
                    .map((slide) => (
                      <section
                        key={slide.slideNumber}
                        className="p-5 rounded-xl border border-zinc-200 dark:border-[#252832] bg-zinc-50/70 dark:bg-[#16181D] space-y-2.5 surface-25d"
                      >
                        <div className="text-xs font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                          {t.slideLabel} {slide.slideNumber}
                        </div>
                        <h3 className="text-sm font-semibold font-display text-zinc-950 dark:text-white">
                          <HighlightedText
                            text={slide.title}
                            terms={glossaryTerms}
                            searchQuery={docSearch}
                          />
                        </h3>
                        {slide.bodyLines.length > 0 && (
                          <div className="text-xs text-zinc-700 dark:text-zinc-300 space-y-1">
                            <HighlightedText
                              text={slide.bodyLines.join('\n')}
                              terms={glossaryTerms}
                              searchQuery={docSearch}
                            />
                          </div>
                        )}
                        {slide.speakerNotes && (
                          <div className="pt-2 border-t border-zinc-200 dark:border-[#23262E] text-xs text-zinc-500 dark:text-zinc-400">
                            <span className="font-semibold">{t.speakerNotesLabel}: </span>
                            <HighlightedText
                              text={slide.speakerNotes}
                              terms={glossaryTerms}
                              searchQuery={docSearch}
                            />
                          </div>
                        )}
                      </section>
                    ))}
                </div>
              )}

              {parsedDoc?.textLines && (
                <div className="p-4 rounded-xl border border-zinc-200 dark:border-[#252832] bg-zinc-50 dark:bg-[#16181D] text-sm text-zinc-800 dark:text-zinc-200 surface-25d">
                  <HighlightedText
                    text={parsedDoc.textLines
                      .filter((l) => !filteredSearch || l.toLowerCase().includes(filteredSearch))
                      .join('\n')}
                    terms={glossaryTerms}
                    searchQuery={docSearch}
                  />
                </div>
              )}

              {!parsedDoc && activeSavedRecord && (
                <div className="p-4 rounded-xl border border-zinc-200 dark:border-[#252832] bg-zinc-50 dark:bg-[#16181D] text-sm text-zinc-800 dark:text-zinc-200 surface-25d">
                  <HighlightedText
                    text={activeSavedRecord.previewText}
                    terms={glossaryTerms}
                    searchQuery={docSearch}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Inspector Rail: Keywords, Glossary Cross-Refs & Notes */}
        <aside className="lg:col-span-3 p-5 overflow-y-auto space-y-6 bg-[#F4F4F5] dark:bg-[#0D0E11]">
          {parsedDoc && parsedDoc.topKeywords.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold font-display text-zinc-700 dark:text-zinc-300 mb-2.5">
                {t.docTopKeywords}
              </h3>
              <div className="border border-zinc-200 dark:border-[#252832] rounded-xl divide-y divide-zinc-200 dark:divide-[#23262E] bg-white dark:bg-[#131519] overflow-hidden surface-25d">
                {parsedDoc.topKeywords.slice(0, 8).map((kw) => (
                  <div
                    key={kw.term}
                    className="px-3 py-1.5 flex items-center justify-between text-xs"
                  >
                    <span className="text-zinc-800 dark:text-zinc-200 truncate">{kw.term}</span>
                    <span className="font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                      {kw.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="text-xs font-semibold font-display text-zinc-700 dark:text-zinc-300 mb-2.5">
              {t.glossaryMatchesLabel}
            </h3>
            {glossaryMatches.length === 0 ? (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.noGlossaryMatches}</p>
            ) : (
              <div className="border border-zinc-200 dark:border-[#252832] rounded-xl divide-y divide-zinc-200 dark:divide-[#23262E] bg-white dark:bg-[#131519] overflow-hidden surface-25d">
                {glossaryMatches.map((m) => (
                  <div key={m.term.id} className="px-3 py-2 text-xs space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-zinc-900 dark:text-zinc-100">
                        {m.term.sourceTerm}
                      </span>
                      <span className="font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                        {m.occurrences}×
                      </span>
                    </div>
                    <div className="text-blue-600 dark:text-blue-400">{m.term.targetTerm}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {(parsedDoc || activeSavedRecord) && (
            <div className="space-y-3 pt-4 border-t border-zinc-200 dark:border-[#23262E]">
              <div>
                <label className="block text-xs font-semibold font-display text-zinc-700 dark:text-zinc-300 mb-1.5">
                  {t.docNotesLabel}
                </label>
                <textarea
                  rows={4}
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  placeholder={t.docNotesPlaceholder}
                  className="w-full p-2.5 text-xs rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-white dark:bg-[#17191E] text-zinc-900 dark:text-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-500 surface-25d-well"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  {t.docTagsLabel}
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder={t.docTagsPlaceholder}
                  className="w-full h-8 px-2.5 text-xs rounded-lg border border-zinc-200 dark:border-[#2B2F39] bg-white dark:bg-[#17191E] text-zinc-900 dark:text-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-500 surface-25d-well"
                />
              </div>

              {activeSavedRecord ? (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => void handleSaveExistingNotes()}
                  className="w-full h-8 px-3 text-xs font-semibold rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 transition-colors disabled:opacity-60 surface-25d-btn"
                >
                  {t.saveNotesButton}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => void handleSaveNewToLibrary()}
                  className="w-full h-8 px-3 text-xs font-semibold rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 transition-colors disabled:opacity-60 surface-25d-btn"
                >
                  {t.saveToLibrary}
                </button>
              )}

              {saveNotice && (
                <p className="text-xs text-emerald-600 dark:text-emerald-400">{saveNotice}</p>
              )}
            </div>
          )}
        </aside>
      </div>

      <ConfirmModal
        isOpen={Boolean(confirmDeleteDoc)}
        title={t.confirmDeleteTitle}
        description={t.confirmDeleteDesc}
        details={confirmDeleteDoc ? [confirmDeleteDoc.fileName] : undefined}
        confirmLabel={t.deleteButton}
        cancelLabel={t.cancelButton}
        isDestructive
        isBusy={isSaving}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setConfirmDeleteDoc(null)}
      />
    </div>
  );
}
