import JSZip from 'jszip';
import * as mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import * as XLSX from 'xlsx';
import type {
  GlossaryMatch,
  GlossaryTerm,
  KeywordFrequency,
  ParsedDocumentResult,
  ParsedPdfPage,
  ParsedSlide,
  ParsedSpreadsheetSheet,
  SupportedDocType,
} from '../types/workspace.ts';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'have', 'were', 'been',
  'will', 'would', 'could', 'should', 'their', 'there', 'about', 'which', 'when',
  'where', 'what', 'your', 'they', 'them', 'into', 'than', 'then', 'also', 'more',
  'some', 'such', 'only', 'other', 'each', 'make', 'made', 'over', 'after', 'most',
  'para', 'como', 'pero', 'una', 'unos', 'unas', 'con', 'por', 'del', 'las', 'los',
  'dans', 'pour', 'avec', 'une', 'des', 'les', 'que', 'qui', 'est', 'sont',
  'und', 'der', 'die', 'das', 'mit', 'für', 'von', 'ein', 'eine', 'auf',
]);

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function computeTopKeywords(text: string, maxItems = 10): KeywordFrequency[] {
  const counts = new Map<string, number>();
  const tokens = text.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? [];
  for (const token of tokens) {
    if (STOP_WORDS.has(token) || /^\d+$/.test(token)) continue;
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxItems)
    .map(([term, count]) => ({ term, count }));
}

export function findGlossaryMatches(text: string, terms: GlossaryTerm[]): GlossaryMatch[] {
  if (!text.trim() || terms.length === 0) return [];
  const lowerText = text.toLowerCase();
  const matches: GlossaryMatch[] = [];

  for (const term of terms) {
    const needle = term.sourceTerm.trim().toLowerCase();
    if (!needle) continue;
    let count = 0;
    let idx = lowerText.indexOf(needle);
    while (idx !== -1) {
      count++;
      idx = lowerText.indexOf(needle, idx + needle.length);
    }
    if (count > 0) {
      matches.push({ term, occurrences: count });
    }
  }

  return matches.sort((a, b) => b.occurrences - a.occurrences);
}

function detectFileType(fileName: string): SupportedDocType {
  const ext = fileName.split('.').pop()?.toLowerCase() ?? '';
  if (ext === 'pdf') return 'pdf';
  if (ext === 'docx') return 'docx';
  if (ext === 'xlsx' || ext === 'xls') return 'xlsx';
  if (ext === 'pptx') return 'pptx';
  if (ext === 'csv') return 'csv';
  return 'txt';
}

async function parsePdf(buffer: ArrayBuffer): Promise<{ pages: ParsedPdfPage[]; fullText: string }> {
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;
  const pages: ParsedPdfPage[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .filter(Boolean);
    const pageText = strings.join(' ').replace(/\s+/g, ' ').trim();
    pages.push({
      pageNumber: i,
      text: pageText,
      wordCount: countWords(pageText),
    });
  }

  const fullText = pages.map((p) => p.text).filter(Boolean).join('\n\n');
  return { pages, fullText };
}

async function parseDocx(buffer: ArrayBuffer): Promise<{ paragraphs: string[]; fullText: string }> {
  const result = await mammoth.extractRawText({ arrayBuffer: buffer });
  const raw = result.value ?? '';
  const paragraphs = raw
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  return { paragraphs, fullText: paragraphs.join('\n\n') };
}

function parseSpreadsheet(buffer: ArrayBuffer): { sheets: ParsedSpreadsheetSheet[]; fullText: string } {
  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheets: ParsedSpreadsheetSheet[] = [];
  const textBlocks: string[] = [];

  for (const name of workbook.SheetNames) {
    const worksheet = workbook.Sheets[name];
    if (!worksheet) continue;
    const rawRows = XLSX.utils.sheet_to_json<unknown[]>(worksheet, { header: 1, defval: '' });
    const rows = rawRows.slice(0, 250).map((row) =>
      Array.isArray(row) ? row.slice(0, 30).map((cell) => String(cell ?? '')) : [],
    );
    const colCount = rows.reduce((max, r) => Math.max(max, r.length), 0);
    sheets.push({
      name,
      rowCount: rawRows.length,
      colCount,
      rows,
    });
    textBlocks.push(rows.map((r) => r.join(' ')).join('\n'));
  }

  return { sheets, fullText: textBlocks.join('\n\n') };
}

function extractXmlTextRuns(xmlString: string): string[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlString, 'application/xml');
  const paragraphs = Array.from(doc.getElementsByTagName('a:p'));
  const lines: string[] = [];
  for (const p of paragraphs) {
    const runs = Array.from(p.getElementsByTagName('a:t'));
    const text = runs.map((r) => r.textContent ?? '').join('').trim();
    if (text) lines.push(text);
  }
  if (lines.length === 0) {
    const fallbackRuns = Array.from(doc.getElementsByTagName('a:t'));
    const fallback = fallbackRuns.map((r) => r.textContent ?? '').join(' ').trim();
    if (fallback) lines.push(fallback);
  }
  return lines;
}

async function parsePptx(buffer: ArrayBuffer): Promise<{ slides: ParsedSlide[]; fullText: string }> {
  const zip = await JSZip.loadAsync(buffer);
  const slideFiles = Object.keys(zip.files)
    .filter((name) => /^ppt\/slides\/slide\d+\.xml$/.test(name))
    .sort((a, b) => {
      const numA = Number(a.match(/slide(\d+)\.xml$/)?.[1] ?? 0);
      const numB = Number(b.match(/slide(\d+)\.xml$/)?.[1] ?? 0);
      return numA - numB;
    });

  const slides: ParsedSlide[] = [];
  const textBlocks: string[] = [];

  for (const slidePath of slideFiles) {
    const slideNumber = Number(slidePath.match(/slide(\d+)\.xml$/)?.[1] ?? slides.length + 1);
    const xml = await zip.files[slidePath].async('string');
    const lines = extractXmlTextRuns(xml);
    const notesPath = `ppt/notesSlides/notesSlide${slideNumber}.xml`;
    let speakerNotes = '';
    if (zip.files[notesPath]) {
      const notesXml = await zip.files[notesPath].async('string');
      speakerNotes = extractXmlTextRuns(notesXml)
        .filter((l) => !/^\d+$/.test(l))
        .join(' ');
    }
    const title = lines[0] ?? `Slide ${slideNumber}`;
    const bodyLines = lines.slice(1);
    slides.push({ slideNumber, title, bodyLines, speakerNotes });
    textBlocks.push([title, ...bodyLines, speakerNotes].filter(Boolean).join('\n'));
  }

  return { slides, fullText: textBlocks.join('\n\n') };
}

export async function parseDocumentFile(file: File): Promise<ParsedDocumentResult> {
  const fileType = detectFileType(file.name);
  const buffer = await file.arrayBuffer();

  if (fileType === 'pdf') {
    const { pages, fullText } = await parsePdf(buffer);
    return {
      fileName: file.name,
      fileType,
      fileSizeBytes: file.size,
      sectionCount: pages.length,
      wordCount: countWords(fullText),
      characterCount: fullText.length,
      fullText,
      previewText: fullText.slice(0, 3800),
      pdfPages: pages,
      topKeywords: computeTopKeywords(fullText),
    };
  }

  if (fileType === 'docx') {
    const { paragraphs, fullText } = await parseDocx(buffer);
    return {
      fileName: file.name,
      fileType,
      fileSizeBytes: file.size,
      sectionCount: paragraphs.length,
      wordCount: countWords(fullText),
      characterCount: fullText.length,
      fullText,
      previewText: fullText.slice(0, 3800),
      docxParagraphs: paragraphs,
      topKeywords: computeTopKeywords(fullText),
    };
  }

  if (fileType === 'xlsx' || fileType === 'csv') {
    const { sheets, fullText } = parseSpreadsheet(buffer);
    return {
      fileName: file.name,
      fileType,
      fileSizeBytes: file.size,
      sectionCount: sheets.length,
      wordCount: countWords(fullText),
      characterCount: fullText.length,
      fullText,
      previewText: fullText.slice(0, 3800),
      sheets,
      topKeywords: computeTopKeywords(fullText),
    };
  }

  if (fileType === 'pptx') {
    const { slides, fullText } = await parsePptx(buffer);
    return {
      fileName: file.name,
      fileType,
      fileSizeBytes: file.size,
      sectionCount: slides.length,
      wordCount: countWords(fullText),
      characterCount: fullText.length,
      fullText,
      previewText: fullText.slice(0, 3800),
      slides,
      topKeywords: computeTopKeywords(fullText),
    };
  }

  const fullText = new TextDecoder('utf-8', { fatal: false }).decode(buffer);
  const textLines = fullText.split(/\r?\n/);
  return {
    fileName: file.name,
    fileType: 'txt',
    fileSizeBytes: file.size,
    sectionCount: textLines.length,
    wordCount: countWords(fullText),
    characterCount: fullText.length,
    fullText,
    previewText: fullText.slice(0, 3800),
    textLines,
    topKeywords: computeTopKeywords(fullText),
  };
}
