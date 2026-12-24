import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, CornerDownLeft, Search, X } from 'lucide-react';
import type { EnrichedPrecedent, FlatSubsection, PetitionType } from '../types/precedent';
import { ALL_SUBSECTIONS } from '../data/petitions';
import { getOutcomeDisplayTag } from '../utils/precedentUtils';

interface CommandPaletteProps {
  open: boolean;
  precedents: EnrichedPrecedent[];
  onClose: () => void;
  onSelectSection: (petitionType: PetitionType, sectionId: string) => void;
  onSelectPrecedent: (item: EnrichedPrecedent) => void;
  onSubmitFullSearch: (query: string) => void;
}

type PaletteEntry =
  | { kind: 'section'; sub: FlatSubsection }
  | { kind: 'precedent'; item: EnrichedPrecedent };

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  precedents,
  onClose,
  onSelectSection,
  onSelectPrecedent,
  onSubmitFullSearch,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const { matchedSections, matchedPrecedents, flatEntries } = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^#/, '');
    const sections = q
      ? ALL_SUBSECTIONS.filter(
          (s) =>
            s.label.toLowerCase().includes(q) ||
            s.statRef.toLowerCase().includes(q) ||
            s.desc.toLowerCase().includes(q) ||
            s.petitionTitle.toLowerCase().includes(q)
        ).slice(0, 5)
      : ALL_SUBSECTIONS.slice(0, 5);

    const cases = q
      ? precedents
          .filter((p) => {
            const hay = [
              p.markName,
              p.caseNumber,
              p.year,
              p.issueSummary,
              p.goldenQuote,
              ...p.keywords,
              ...p.extractedNiceClasses.map((c) => `จำพวก ${c}`),
            ]
              .join(' ')
              .toLowerCase();
            return hay.includes(q);
          })
          .slice(0, 7)
      : precedents.slice(0, 5);

    const entries: PaletteEntry[] = [
      ...sections.map((sub) => ({ kind: 'section' as const, sub })),
      ...cases.map((item) => ({ kind: 'precedent' as const, item })),
    ];

    return { matchedSections: sections, matchedPrecedents: cases, flatEntries: entries };
  }, [query, precedents]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const handleActivate = (entry: PaletteEntry) => {
    onClose();
    if (entry.kind === 'section') {
      onSelectSection(entry.sub.petitionType, entry.sub.id);
    } else {
      onSelectPrecedent(entry.item);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (flatEntries.length > 0) {
        setActiveIndex((prev) => (prev + 1) % flatEntries.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (flatEntries.length > 0) {
        setActiveIndex((prev) => (prev - 1 + flatEntries.length) % flatEntries.length);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (query.trim() && (e.metaKey || e.ctrlKey || flatEntries.length === 0)) {
        onClose();
        onSubmitFullSearch(query.trim());
      } else if (flatEntries[activeIndex]) {
        handleActivate(flatEntries[activeIndex]);
      } else if (query.trim()) {
        onClose();
        onSubmitFullSearch(query.trim());
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-3 pt-3 backdrop-blur-[2px] sm:px-4 sm:pt-[10vh]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="ค้นหาด่วนทั่วคลัง"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-2.5 border-b border-[var(--border-hairline)] px-3.5 py-3 sm:gap-3 sm:px-4 sm:py-3.5">
          <Search className="h-5 w-5 shrink-0 text-[var(--brand-primary)]" />
          <input
            ref={inputRef}
            type="search"
            enterKeyHint="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="พิมพ์ชื่อเครื่องหมาย เลขฎีกา มาตรา หรือคำสำคัญ..."
            className="min-h-[36px] w-full min-w-0 bg-transparent text-base text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="ล้างคำค้น"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded text-[var(--text-tertiary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-md px-2 py-1 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] sm:hidden"
          >
            ปิด
          </button>
          <kbd className="hidden rounded border border-[var(--border-hairline)] bg-[var(--bg-page)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-tertiary)] sm:inline">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="thin-scroll max-h-[70dvh] overflow-y-auto p-2 sm:max-h-[60vh]">
          {query.trim() && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onSubmitFullSearch(query.trim());
              }}
              className="mb-2 flex w-full items-center justify-between rounded-md border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-2.5 text-left text-sm transition-colors hover:border-[var(--brand-primary)]"
            >
              <span className="flex items-center gap-2 text-[var(--text-primary)]">
                <Search className="h-4 w-4 text-[var(--brand-primary)]" />
                <span>
                  ค้นหาคำว่า <strong className="font-semibold">“{query.trim()}”</strong> ในหน้าค้นหาเต็มรูปแบบพร้อมตัวกรอง
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
            </button>
          )}

          {matchedSections.length > 0 && (
            <div className="mb-2">
              <div className="px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-widest text-[var(--text-tertiary)]">
                มาตราที่เกี่ยวข้อง
              </div>
              {matchedSections.map((sub, idx) => {
                const isSelected = activeIndex === idx;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => handleActivate({ kind: 'section', sub })}
                    className={`flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors ${
                      isSelected ? 'bg-[var(--bg-subtle)]' : 'hover:bg-[var(--bg-subtle)]/60'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <BookOpen className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
                      <div className="min-w-0">
                        <div className="truncate font-medium text-[var(--text-primary)]">
                          {sub.label}
                        </div>
                        <div className="truncate text-xs text-[var(--text-tertiary)]">
                          {sub.petitionTitle} · {sub.statRef}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-xs text-[var(--text-tertiary)] tabular-nums">
                      {sub.code}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {matchedPrecedents.length > 0 && (
            <div>
              <div className="px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-widest text-[var(--text-tertiary)]">
                คำวินิจฉัยที่ตรงกัน
              </div>
              {matchedPrecedents.map((item, idx) => {
                const flatIdx = matchedSections.length + idx;
                const isSelected = activeIndex === flatIdx;
                const isPos = item.outcome === 'positive';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(flatIdx)}
                    onClick={() => handleActivate({ kind: 'precedent', item })}
                    className={`flex w-full items-start justify-between gap-3 rounded-md px-3 py-2.5 text-left transition-colors ${
                      isSelected ? 'bg-[var(--bg-subtle)]' : 'hover:bg-[var(--bg-subtle)]/60'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs">
                        <span
                          className={`font-semibold ${
                            isPos
                              ? 'text-[var(--status-positive)]'
                              : 'text-[var(--status-negative)]'
                          }`}
                        >
                          {getOutcomeDisplayTag(item)}
                        </span>
                        <span className="truncate font-mono text-[var(--text-tertiary)] tabular-nums">
                          {item.caseNumber}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-sm font-medium text-[var(--text-primary)]">
                        {item.markName}
                      </div>
                      <div className="mt-0.5 line-clamp-1 text-xs text-[var(--text-secondary)]">
                        {item.issueSummary}
                      </div>
                    </div>
                    {item.year && (
                      <span className="shrink-0 font-mono text-xs text-[var(--text-tertiary)] tabular-nums">
                        {item.year}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {flatEntries.length === 0 && (
            <div className="py-10 text-center text-sm text-[var(--text-tertiary)]">
              ไม่พบมาตราหรือคำวินิจฉัยที่ตรงกับ “{query}”
            </div>
          )}
        </div>

        {/* Footer Hints (Desktop only) */}
        <div className="hidden items-center justify-between border-t border-[var(--border-hairline)] bg-[var(--bg-page)] px-4 py-2 text-[11px] text-[var(--text-tertiary)] sm:flex">
          <div className="flex items-center gap-3">
            <span>↑↓ เลือกรายการ</span>
            <span className="inline-flex items-center gap-1">
              <CornerDownLeft className="h-3 w-3" /> เปิดดู
            </span>
          </div>
          <span>กด / หรือ ⌘K ได้จากทุกหน้า</span>
        </div>
      </div>
    </div>
  );
};
