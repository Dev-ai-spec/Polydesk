import { useMemo, useState } from 'react';
import type { GlossaryTerm } from '../types/workspace.ts';

interface HighlightedTextProps {
  text: string;
  terms: GlossaryTerm[];
  searchQuery?: string;
}

interface Segment {
  text: string;
  glossary?: GlossaryTerm;
  isSearchHit?: boolean;
}

export function HighlightedText({ text, terms, searchQuery }: HighlightedTextProps) {
  const [selectedTerm, setSelectedTerm] = useState<GlossaryTerm | null>(null);

  const segments = useMemo<Segment[]>(() => {
    if (!text) return [];
    const needles: Array<{ pattern: string; term?: GlossaryTerm; isSearch?: boolean }> = [];

    for (const term of terms) {
      const clean = term.sourceTerm.trim();
      if (clean.length >= 2) {
        needles.push({ pattern: clean, term });
      }
    }
    if (searchQuery && searchQuery.trim().length >= 2) {
      needles.push({ pattern: searchQuery.trim(), isSearch: true });
    }

    if (needles.length === 0) {
      return [{ text }];
    }

    const escaped = needles
      .sort((a, b) => b.pattern.length - a.pattern.length)
      .map((n) => n.pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

    const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
    const parts = text.split(regex);

    return parts
      .filter((part) => part.length > 0)
      .map((part) => {
        const lower = part.toLowerCase();
        const searchHit =
          Boolean(searchQuery?.trim()) && lower === searchQuery!.trim().toLowerCase();
        const matchedGlossary = terms.find(
          (t) => t.sourceTerm.trim().toLowerCase() === lower,
        );
        return {
          text: part,
          glossary: matchedGlossary,
          isSearchHit: searchHit,
        };
      });
  }, [text, terms, searchQuery]);

  return (
    <div className="relative">
      <div className="whitespace-pre-wrap break-words leading-relaxed">
        {segments.map((seg, idx) => {
          if (seg.glossary) {
            return (
              <button
                key={idx}
                type="button"
                onClick={() =>
                  setSelectedTerm((prev) =>
                    prev?.id === seg.glossary?.id ? null : seg.glossary ?? null,
                  )
                }
                title={`${seg.glossary.sourceTerm} → ${seg.glossary.targetTerm}`}
                className="underline decoration-blue-600/70 dark:decoration-blue-400/80 decoration-dotted underline-offset-4 bg-blue-50/70 dark:bg-blue-950/50 text-zinc-900 dark:text-zinc-100 px-0.5 rounded-xs hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors cursor-pointer"
              >
                {seg.text}
              </button>
            );
          }
          if (seg.isSearchHit) {
            return (
              <mark
                key={idx}
                className="bg-amber-200/80 dark:bg-amber-500/30 text-zinc-900 dark:text-amber-100 px-0.5 rounded-xs"
              >
                {seg.text}
              </mark>
            );
          }
          return <span key={idx}>{seg.text}</span>;
        })}
      </div>

      {selectedTerm && (
        <div className="mt-3 p-3 rounded-lg bg-zinc-50 dark:bg-[#17191E] border border-zinc-200 dark:border-[#2B2F39] flex items-start justify-between gap-4 text-xs surface-25d">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-medium text-zinc-900 dark:text-zinc-100">
              <span>{selectedTerm.sourceTerm}</span>
              <span aria-hidden="true">→</span>
              <span className="text-blue-600 dark:text-blue-400">{selectedTerm.targetTerm}</span>
              <span className="text-zinc-400" aria-hidden="true">·</span>
              <span className="font-mono text-zinc-500 dark:text-zinc-400">
                {selectedTerm.sourceLang}/{selectedTerm.targetLang}
              </span>
            </div>
            {selectedTerm.notes && (
              <p className="text-zinc-600 dark:text-zinc-400">{selectedTerm.notes}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setSelectedTerm(null)}
            className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 font-medium whitespace-nowrap"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}
