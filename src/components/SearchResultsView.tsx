import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, RotateCcw, Search, X } from 'lucide-react';
import type {
  EnrichedPrecedent,
  FilterState,
  PetitionType,
  ViewMode,
} from '../types/precedent';
import { ALL_SUBSECTIONS, PETITION_LIST } from '../data/petitions';
import { filterAndSortPrecedents } from '../utils/precedentUtils';
import { SectionAnalyticsBar } from './SectionAnalyticsBar';
import { FilterToolbar } from './FilterToolbar';
import { PrecedentCard } from './PrecedentCard';
import { SplitCompareView } from './SplitCompareView';

interface SearchResultsViewProps {
  query: string;
  allPrecedents: EnrichedPrecedent[];
  filters: FilterState;
  viewMode: ViewMode;
  starredSet: Set<string>;
  basketSet: Set<string>;
  highlightedId: string | null;
  onChangeQuery: (q: string) => void;
  onChangeFilters: (next: Partial<FilterState>) => void;
  onResetFilters: () => void;
  onChangeViewMode: (mode: ViewMode) => void;
  onToggleStar: (id: string) => void;
  onToggleBasket: (id: string) => void;
  onCopyQuote: (item: EnrichedPrecedent) => void;
  onJumpSection: (petitionType: PetitionType, sectionId: string) => void;
  onSearchTag: (tag: string) => void;
  onAddTag: (id: string, tag: string) => void;
  onRemoveTag: (id: string, tag: string) => void;
  onEditCase: (item: EnrichedPrecedent) => void;
  onDeleteCase: (item: EnrichedPrecedent) => void;
}

const PAGE_SIZE = 40;

export const SearchResultsView: React.FC<SearchResultsViewProps> = ({
  query,
  allPrecedents,
  filters,
  viewMode,
  starredSet,
  basketSet,
  highlightedId,
  onChangeQuery,
  onChangeFilters,
  onResetFilters,
  onChangeViewMode,
  onToggleStar,
  onToggleBasket,
  onCopyQuote,
  onJumpSection,
  onSearchTag,
  onAddTag,
  onRemoveTag,
  onEditCase,
  onDeleteCase,
}) => {
  const [petitionFilter, setPetitionFilter] = useState<'all' | PetitionType>('all');
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisibleLimit(PAGE_SIZE);
  }, [query, petitionFilter, filters, viewMode]);

  const matchedSections = useMemo(() => {
    const clean = query.trim().toLowerCase().replace(/^#/, '');
    if (!clean) return [];
    return ALL_SUBSECTIONS.filter(
      (s) =>
        s.label.toLowerCase().includes(clean) ||
        s.statRef.toLowerCase().includes(clean) ||
        s.desc.toLowerCase().includes(clean)
    ).slice(0, 6);
  }, [query]);

  const scopedByPetition = useMemo(() => {
    if (petitionFilter === 'all') return allPrecedents;
    return allPrecedents.filter((p) => p.petitionType === petitionFilter);
  }, [allPrecedents, petitionFilter]);

  const queryMatchedBase = useMemo(() => {
    const emptyFilter: FilterState = {
      keyword: '',
      outcome: 'all',
      sourceBody: 'all',
      starredOnly: false,
      sortBy: filters.sortBy,
    };
    return filterAndSortPrecedents(scopedByPetition, emptyFilter, starredSet, query);
  }, [scopedByPetition, filters.sortBy, starredSet, query]);

  const filteredItems = useMemo(
    () => filterAndSortPrecedents(scopedByPetition, filters, starredSet, query),
    [scopedByPetition, filters, starredSet, query]
  );

  const displayedListItems = filteredItems.slice(0, visibleLimit);

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-3 py-4 sm:space-y-5 sm:px-6 sm:py-6 lg:px-8">
      {/* Search Bar & Petition Scope */}
      <section className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5">
        <div className="font-mono text-[11px] uppercase tracking-widest text-[var(--text-tertiary)]">
          Global Search · ค้นหาทั่วคลังบรรทัดฐาน
        </div>
        <div className="mt-2.5 flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-2 focus-within:border-[var(--brand-primary)]">
          <Search className="h-4.5 w-4.5 shrink-0 text-[var(--text-tertiary)]" />
          <input
            type="search"
            enterKeyHint="search"
            value={query}
            onChange={(e) => onChangeQuery(e.target.value)}
            placeholder="พิมพ์คำค้น ชื่อเครื่องหมาย เลขฎีกา หรือ #แท็ก..."
            className="w-full min-w-0 bg-transparent text-base text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => onChangeQuery('')}
              aria-label="ล้างคำค้น"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded text-[var(--text-tertiary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Petition Scope Tabs */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setPetitionFilter('all')}
            className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
              petitionFilter === 'all'
                ? 'bg-[var(--brand-primary)] text-white dark:text-[#0E1116]'
                : 'border border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            ทุกหมวดคำขอ
          </button>
          {PETITION_LIST.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPetitionFilter(p.id)}
              className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                petitionFilter === p.id
                  ? 'bg-[var(--brand-primary)] text-white dark:text-[#0E1116]'
                  : 'border border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {p.code} {p.title}
            </button>
          ))}
        </div>

        {/* Matched Statutory Subsections Quick Jump */}
        {matchedSections.length > 0 && (
          <div className="mt-4 border-t border-[var(--border-hairline)] pt-3.5">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
              <BookOpen className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
              <span>มาตราที่ตรงกับคำค้น ({matchedSections.length})</span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {matchedSections.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => onJumpSection(sub.petitionType, sub.id)}
                  className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-2 text-left text-xs transition-colors hover:border-[var(--brand-primary)]"
                >
                  <div className="font-semibold text-[var(--brand-primary)]">{sub.statRef}</div>
                  <div className="mt-0.5 truncate text-[var(--text-secondary)]">{sub.label}</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <SectionAnalyticsBar
        items={queryMatchedBase}
        petitionType={petitionFilter === 'all' ? undefined : petitionFilter}
        filters={filters}
        onChangeFilters={onChangeFilters}
      />

      <FilterToolbar
        filters={filters}
        viewMode={viewMode}
        petitionType={petitionFilter === 'all' ? undefined : petitionFilter}
        hideKeywordInput
        resultCount={filteredItems.length}
        totalCount={queryMatchedBase.length}
        onChangeFilters={onChangeFilters}
        onResetFilters={onResetFilters}
        onChangeViewMode={onChangeViewMode}
      />

      {filteredItems.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-12 text-center">
          <p className="font-editorial text-lg font-medium text-[var(--text-primary)]">
            ไม่พบคำวินิจฉัยที่ตรงกับเงื่อนไขการค้นหา
          </p>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            ลองเปลี่ยนคำค้นให้กว้างขึ้น หรือล้างตัวกรองเพื่อดูรายการทั้งหมด
          </p>
          <button
            type="button"
            onClick={() => {
              setPetitionFilter('all');
              onResetFilters();
            }}
            className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>ล้างตัวกรองทั้งหมด</span>
          </button>
        </div>
      ) : viewMode === 'compare' ? (
        <SplitCompareView
          items={filteredItems}
          petitionType={petitionFilter === 'all' ? undefined : petitionFilter}
          searchQuery={query}
          starredSet={starredSet}
          basketSet={basketSet}
          highlightedId={highlightedId}
          onToggleStar={onToggleStar}
          onToggleBasket={onToggleBasket}
          onCopyQuote={onCopyQuote}
          onJumpSection={onJumpSection}
          onSearchTag={onSearchTag}
          onAddTag={onAddTag}
          onRemoveTag={onRemoveTag}
          onEditCase={onEditCase}
          onDeleteCase={onDeleteCase}
        />
      ) : (
        <div className="space-y-4">
          {displayedListItems.map((item) => (
            <PrecedentCard
              key={item.id}
              item={item}
              searchQuery={query}
              isStarred={starredSet.has(item.id)}
              isInBasket={basketSet.has(item.id)}
              isHighlighted={highlightedId === item.id}
              onToggleStar={onToggleStar}
              onToggleBasket={onToggleBasket}
              onCopyQuote={onCopyQuote}
              onJumpSection={onJumpSection}
              onSearchTag={onSearchTag}
              onAddTag={onAddTag}
              onRemoveTag={onRemoveTag}
              onEditCase={onEditCase}
              onDeleteCase={onDeleteCase}
            />
          ))}

          {filteredItems.length > visibleLimit && (
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
                className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-medium text-[var(--brand-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
              >
                แสดงเพิ่มเติมอีก {Math.min(PAGE_SIZE, filteredItems.length - visibleLimit)} เรื่อง (เหลืออีก{' '}
                {filteredItems.length - visibleLimit} เรื่อง)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
