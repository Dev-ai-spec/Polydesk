import { jsPDF } from 'jspdf';
import type {
  GlossaryMatch,
  ParsedDocumentResult,
  WorkspaceDocumentRecord,
} from '../types/workspace.ts';

export interface DocExportInput {
  parsedDoc: ParsedDocumentResult | null;
  savedRecord: WorkspaceDocumentRecord | null;
  glossaryMatches: GlossaryMatch[];
  notes: string;
  tags: string[];
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getBaseFilename(rawName: string): string {
  const withoutExt = rawName.replace(/\.[^/.]+$/, '').trim();
  const safe = withoutExt.replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
  return safe || 'polydesk-document';
}

function escapeMarkdownCell(cell: string): string {
  return cell.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
}

export function buildDocumentMarkdown(input: DocExportInput): string {
  const { parsedDoc, savedRecord, glossaryMatches, notes, tags } = input;
  const fileName = parsedDoc?.fileName ?? savedRecord?.fileName ?? 'Document';
  const fileType = (parsedDoc?.fileType ?? savedRecord?.fileType ?? 'txt').toUpperCase();
  const fileSize = parsedDoc?.fileSizeBytes ?? savedRecord?.fileSizeBytes ?? 0;
  const wordCount = parsedDoc?.wordCount ?? savedRecord?.wordCount ?? 0;
  const sectionCount = parsedDoc?.sectionCount ?? savedRecord?.sectionCount ?? 0;

  const lines: string[] = [
    `# ${fileName}`,
    '',
    `- **Format:** ${fileType}`,
    `- **File size:** ${formatBytes(fileSize)}`,
    `- **Words:** ${wordCount.toLocaleString()}`,
    `- **Sections:** ${sectionCount}`,
  ];

  if (tags.length > 0) {
    lines.push(`- **Tags:** ${tags.join(', ')}`);
  }

  lines.push('');

  if (notes.trim()) {
    lines.push('## Notes', '', notes.trim(), '');
  }

  if (parsedDoc?.pdfPages && parsedDoc.pdfPages.length > 0) {
    for (const page of parsedDoc.pdfPages) {
      lines.push(`## Page ${page.pageNumber}`, '');
      lines.push(page.text.trim() || '*(No selectable text on this page)*', '');
    }
  } else if (parsedDoc?.docxParagraphs && parsedDoc.docxParagraphs.length > 0) {
    lines.push('## Document Content', '');
    for (const para of parsedDoc.docxParagraphs) {
      lines.push(para, '');
    }
  } else if (parsedDoc?.sheets && parsedDoc.sheets.length > 0) {
    for (const sheet of parsedDoc.sheets) {
      lines.push(`## Sheet: ${sheet.name}`, '');
      if (sheet.rows.length > 0) {
        const header = sheet.rows[0].map(escapeMarkdownCell);
        const colCount = Math.max(1, header.length);
        lines.push(`| ${header.join(' | ')} |`);
        lines.push(`| ${Array.from({ length: colCount }, () => '---').join(' | ')} |`);
        for (const row of sheet.rows.slice(1)) {
          const padded = Array.from({ length: colCount }, (_, i) =>
            escapeMarkdownCell(row[i] ?? ''),
          );
          lines.push(`| ${padded.join(' | ')} |`);
        }
        lines.push('');
      }
    }
  } else if (parsedDoc?.slides && parsedDoc.slides.length > 0) {
    for (const slide of parsedDoc.slides) {
      lines.push(`## Slide ${slide.slideNumber}: ${slide.title}`, '');
      for (const bodyLine of slide.bodyLines) {
        if (bodyLine.trim()) {
          lines.push(`- ${bodyLine.trim()}`);
        }
      }
      if (slide.bodyLines.length > 0) {
        lines.push('');
      }
      if (slide.speakerNotes.trim()) {
        lines.push(`> **Speaker notes:** ${slide.speakerNotes.trim()}`, '');
      }
    }
  } else if (parsedDoc?.textLines && parsedDoc.textLines.length > 0) {
    lines.push('## Document Content', '');
    lines.push(parsedDoc.textLines.join('\n'), '');
  } else if (savedRecord?.previewText) {
    lines.push('## Saved Excerpt', '', savedRecord.previewText, '');
  }

  if (glossaryMatches.length > 0) {
    lines.push('## Glossary Matches', '');
    for (const match of glossaryMatches) {
      lines.push(
        `- **${match.term.sourceTerm}** → ${match.term.targetTerm} (${match.occurrences}× · ${match.term.sourceLang}/${match.term.targetLang})`,
      );
    }
    lines.push('');
  }

  return lines.join('\n');
}

export function exportInspectedDocumentAsMarkdown(input: DocExportInput): void {
  const fileName = input.parsedDoc?.fileName ?? input.savedRecord?.fileName ?? 'document';
  const markdown = buildDocumentMarkdown(input);
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${getBaseFilename(fileName)}.md`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportInspectedDocumentAsPdf(input: DocExportInput): void {
  const { parsedDoc, savedRecord, glossaryMatches, notes, tags } = input;
  const fileName = parsedDoc?.fileName ?? savedRecord?.fileName ?? 'Document';
  const fileType = (parsedDoc?.fileType ?? savedRecord?.fileType ?? 'txt').toUpperCase();
  const fileSize = parsedDoc?.fileSizeBytes ?? savedRecord?.fileSizeBytes ?? 0;
  const wordCount = parsedDoc?.wordCount ?? savedRecord?.wordCount ?? 0;
  const sectionCount = parsedDoc?.sectionCount ?? savedRecord?.sectionCount ?? 0;

  const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const marginX = 48;
  const marginTop = 52;
  const marginBottom = 52;
  const maxWidth = pageWidth - marginX * 2;
  let y = marginTop;

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - marginBottom) {
      pdf.addPage();
      y = marginTop;
    }
  };

  const writeWrapped = (
    text: string,
    fontSize: number,
    fontStyle: 'normal' | 'bold' | 'italic',
    colorRgb: [number, number, number],
    lineGap = 4,
  ) => {
    if (!text.trim()) return;
    pdf.setFont('helvetica', fontStyle);
    pdf.setFontSize(fontSize);
    pdf.setTextColor(colorRgb[0], colorRgb[1], colorRgb[2]);
    const lineHeight = fontSize + lineGap;
    const paragraphs = text.split(/\r?\n/);

    for (const para of paragraphs) {
      const wrapped: string[] = pdf.splitTextToSize(para || ' ', maxWidth);
      for (const line of wrapped) {
        ensureSpace(lineHeight);
        pdf.text(line, marginX, y);
        y += lineHeight;
      }
      y += lineGap;
    }
  };

  // Document Title
  writeWrapped(fileName, 16, 'bold', [24, 24, 27], 5);

  // Metadata summary
  const metaParts = [
    `Format: ${fileType}`,
    `Size: ${formatBytes(fileSize)}`,
    `Words: ${wordCount.toLocaleString()}`,
    `Sections: ${sectionCount}`,
  ];
  if (tags.length > 0) {
    metaParts.push(`Tags: ${tags.join(', ')}`);
  }
  writeWrapped(metaParts.join('  |  '), 9.5, 'normal', [113, 113, 122], 4);

  ensureSpace(16);
  pdf.setDrawColor(212, 212, 216);
  pdf.line(marginX, y, pageWidth - marginX, y);
  y += 16;

  if (notes.trim()) {
    writeWrapped('Notes', 11.5, 'bold', [24, 24, 27], 4);
    writeWrapped(notes.trim(), 10, 'normal', [63, 63, 70], 4);
    y += 6;
  }

  if (parsedDoc?.pdfPages && parsedDoc.pdfPages.length > 0) {
    for (const page of parsedDoc.pdfPages) {
      writeWrapped(`Page ${page.pageNumber}`, 11.5, 'bold', [24, 24, 27], 4);
      writeWrapped(
        page.text.trim() || '(No selectable text on this page)',
        10,
        'normal',
        [39, 39, 42],
        4,
      );
      y += 6;
    }
  } else if (parsedDoc?.docxParagraphs && parsedDoc.docxParagraphs.length > 0) {
    writeWrapped('Document Content', 11.5, 'bold', [24, 24, 27], 4);
    for (const para of parsedDoc.docxParagraphs) {
      writeWrapped(para, 10, 'normal', [39, 39, 42], 4);
    }
  } else if (parsedDoc?.sheets && parsedDoc.sheets.length > 0) {
    for (const sheet of parsedDoc.sheets) {
      writeWrapped(`Sheet: ${sheet.name} (${sheet.rowCount} rows)`, 11.5, 'bold', [24, 24, 27], 4);
      for (const row of sheet.rows) {
        const line = row.map((cell) => cell.trim()).join('  |  ');
        writeWrapped(line, 9, 'normal', [39, 39, 42], 3.5);
      }
      y += 6;
    }
  } else if (parsedDoc?.slides && parsedDoc.slides.length > 0) {
    for (const slide of parsedDoc.slides) {
      writeWrapped(`Slide ${slide.slideNumber}: ${slide.title}`, 11.5, 'bold', [24, 24, 27], 4);
      for (const bodyLine of slide.bodyLines) {
        if (bodyLine.trim()) {
          writeWrapped(`• ${bodyLine.trim()}`, 10, 'normal', [39, 39, 42], 4);
        }
      }
      if (slide.speakerNotes.trim()) {
        writeWrapped(`Speaker notes: ${slide.speakerNotes.trim()}`, 9.5, 'italic', [82, 82, 91], 4);
      }
      y += 6;
    }
  } else if (parsedDoc?.textLines && parsedDoc.textLines.length > 0) {
    writeWrapped('Document Content', 11.5, 'bold', [24, 24, 27], 4);
    writeWrapped(parsedDoc.textLines.join('\n'), 10, 'normal', [39, 39, 42], 4);
  } else if (savedRecord?.previewText) {
    writeWrapped('Saved Excerpt', 11.5, 'bold', [24, 24, 27], 4);
    writeWrapped(savedRecord.previewText, 10, 'normal', [39, 39, 42], 4);
  }

  if (glossaryMatches.length > 0) {
    y += 8;
    writeWrapped('Glossary Matches', 11.5, 'bold', [24, 24, 27], 4);
    for (const match of glossaryMatches) {
      writeWrapped(
        `${match.term.sourceTerm} -> ${match.term.targetTerm} (${match.occurrences}x, ${match.term.sourceLang}/${match.term.targetLang})`,
        9.5,
        'normal',
        [63, 63, 70],
        4,
      );
    }
  }

  // Page footer numbering
  const totalPages = pdf.getNumberOfPages();
  for (let i = 1; i <= totalPages; i += 1) {
    pdf.setPage(i);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.5);
    pdf.setTextColor(161, 161, 170);
    pdf.text(`PolyDesk Export  ·  Page ${i} of ${totalPages}`, marginX, pageHeight - 24);
  }

  pdf.save(`${getBaseFilename(fileName)}.pdf`);
}
