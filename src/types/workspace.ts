export type LocaleCode = 'en' | 'es' | 'fr' | 'de' | 'hi' | 'ja';
export type ThemeMode = 'light' | 'dark';
export type WorkspaceSection = 'mail' | 'documents' | 'glossary';
export type GmailFolder = 'INBOX' | 'STARRED' | 'SENT' | 'DRAFT';
export type SupportedDocType = 'pdf' | 'docx' | 'xlsx' | 'pptx' | 'txt' | 'csv';

export interface LanguageOption {
  code: LocaleCode;
  nativeLabel: string;
  englishName: string;
}

export interface UserPreference {
  uid: string;
  preferredLocale: LocaleCode;
  preferredTheme: ThemeMode;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GlossaryTerm {
  id: string;
  ownerId: string;
  sourceLang: string;
  targetLang: string;
  sourceTerm: string;
  targetTerm: string;
  category: string;
  notes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EmailTemplate {
  id: string;
  ownerId: string;
  title: string;
  language: string;
  subject: string;
  body: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface WorkspaceDocumentRecord {
  id: string;
  ownerId: string;
  fileName: string;
  fileType: SupportedDocType;
  fileSizeBytes: number;
  sectionCount: number;
  wordCount: number;
  previewText: string;
  userNotes: string;
  tags: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ParsedPdfPage {
  pageNumber: number;
  text: string;
  wordCount: number;
}

export interface ParsedSpreadsheetSheet {
  name: string;
  rowCount: number;
  colCount: number;
  rows: string[][];
}

export interface ParsedSlide {
  slideNumber: number;
  title: string;
  bodyLines: string[];
  speakerNotes: string;
}

export interface KeywordFrequency {
  term: string;
  count: number;
}

export interface GlossaryMatch {
  term: GlossaryTerm;
  occurrences: number;
}

export interface ParsedDocumentResult {
  fileName: string;
  fileType: SupportedDocType;
  fileSizeBytes: number;
  sectionCount: number;
  wordCount: number;
  characterCount: number;
  fullText: string;
  previewText: string;
  pdfPages?: ParsedPdfPage[];
  docxParagraphs?: string[];
  sheets?: ParsedSpreadsheetSheet[];
  slides?: ParsedSlide[];
  textLines?: string[];
  topKeywords: KeywordFrequency[];
}

export interface GmailAttachmentInfo {
  attachmentId: string;
  filename: string;
  mimeType: string;
  size: number;
}

export interface GmailMessageSummary {
  id: string;
  threadId: string;
  from: string;
  to: string;
  subject: string;
  snippet: string;
  date: string;
  timestampMs: number;
  isUnread: boolean;
  isStarred: boolean;
  labelIds: string[];
}

export interface GmailMessageDetail extends GmailMessageSummary {
  cc: string;
  messageIdHeader: string;
  plainBody: string;
  htmlBody: string;
  attachments: GmailAttachmentInfo[];
}
