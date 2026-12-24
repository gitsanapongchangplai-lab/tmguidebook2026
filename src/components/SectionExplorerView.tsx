import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Clock,
  Layers,
  ListTree,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import type {
  EnrichedPrecedent,
  FilterState,
  PetitionType,
  ViewMode,
} from '../types/precedent';
import { PETITIONS, SUBSECTION_MAP } from '../data/petitions';
import { filterAndSortPrecedents } from '../utils/precedentUtils';
import { SectionAnalyticsBar } from './SectionAnalyticsBar';
import { FilterToolbar } from './FilterToolbar';
import { PrecedentCard } from './PrecedentCard';
import { SplitCompareView } from './SplitCompareView';

interface SectionExplorerViewProps {
  petitionType: PetitionType;
  activeSectionId: string; // 'all' or specific subsection id
  allPrecedents: EnrichedPrecedent[];
  filters: FilterState;
  viewMode: ViewMode;
  starredSet: Set<string>;
  basketSet: Set<string>;
  highlightedId: string | null;
  onSelectSection: (sectionId: string) => void;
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
  onOpenAddCaseForSection: (petitionType: PetitionType, sectionId: string) => void;
}

const PAGE_SIZE = 40;

export const SectionExplorerView: React.FC<SectionExplorerViewProps> = ({
  petitionType,
  activeSectionId,
  allPrecedents,
  filters,
  viewMode,
  starredSet,
  basketSet,
  highlightedId,
  onSelectSection,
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
  onOpenAddCaseForSection,
}) => {
  const petition = PETITIONS[petitionType];
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [statuteExpanded, setStatuteExpanded] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisibleLimit(PAGE_SIZE);
    setStatuteExpanded(false);
  }, [petitionType, activeSectionId, filters, viewMode]);

  const petitionPrecedents = useMemo(
    () => allPrecedents.filter((p) => p.petitionType === petitionType),
    [allPrecedents, petitionType]
  );

  const sectionCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of petitionPrecedents) {
      for (const sid of p.sectionIds) {
        map[sid] = (map[sid] || 0) + 1;
      }
    }
    return map;
  }, [petitionPrecedents]);

  const baseSectionItems = useMemo(() => {
    if (activeSectionId === 'all') return petitionPrecedents;
    return petitionPrecedents.filter((p) => p.sectionIds.includes(activeSectionId));
  }, [petitionPrecedents, activeSectionId]);

  const filteredItems = useMemo(
    () => filterAndSortPrecedents(baseSectionItems, filters, starredSet),
    [baseSectionItems, filters, starredSet]
  );

  // If a highlighted item is beyond visibleLimit, expand automatically so scroll-into-view works
  useEffect(() => {
    if (!highlightedId) return;
    const idx = filteredItems.findIndex((p) => p.id === highlightedId);
    if (idx >= visibleLimit) {
      setVisibleLimit(idx + 20);
    }
  }, [highlightedId, filteredItems, visibleLimit]);

  const activeSub = activeSectionId !== 'all' ? SUBSECTION_MAP[activeSectionId] : null;
  const displayedListItems = filteredItems.slice(0, visibleLimit);

  const toggleGroup = (groupId: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const renderSectionTree = (onAfterPick?: () => void) => (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => {
          onSelectSection('all');
          onAfterPick?.();
        }}
        className={`flex min-h-[44px] w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm font-medium transition-colors lg:min-h-0 lg:text-xs ${
          activeSectionId === 'all'
            ? 'bg-[var(--brand-primary)] text-white dark:text-[#0E1116]'
            : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
        }`}
      >
        <span className="flex items-center gap-2">
          <Layers className="h-4 w-4 shrink-0 lg:h-3.5 lg:w-3.5" />
          <span>ทุกมาตราในหมวด{petition.title}</span>
        </span>
        <span className="font-mono tabular-nums opacity-85">{petitionPrecedents.length}</span>
      </button>

      {petition.groups.map((group) => {
        const isCollapsed = Boolean(collapsedGroups[group.id]);
        return (
          <div key={group.id} className="border-t border-[var(--border-hairline)] pt-3">
            <button
              type="button"
              onClick={() => toggleGroup(group.id)}
              className="flex min-h-[40px] w-full items-center justify-between gap-2 px-1 text-left lg:min-h-0 lg:items-start"
            >
              <span className="text-sm font-semibold text-[var(--text-primary)] lg:text-xs">
                <span className="mr-1.5 font-mono text-[var(--text-tertiary)]">{group.code}</span>
                {group.title}
              </span>
              {isCollapsed ? (
                <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-tertiary)] lg:mt-0.5 lg:h-3.5 lg:w-3.5" />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0 text-[var(--text-tertiary)] lg:mt-0.5 lg:h-3.5 lg:w-3.5" />
              )}
            </button>

            {!isCollapsed && (
              <ul className="mt-1.5 space-y-0.5">
                {group.subsections.map((sub) => {
                  const isActive = activeSectionId === sub.id;
                  const count = sectionCounts[sub.id] || 0;
                  return (
                    <li key={sub.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectSection(sub.id);
                          onAfterPick?.();
                        }}
                        className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors lg:min-h-0 lg:px-2.5 lg:py-1.5 lg:text-xs ${
                          isActive
                            ? 'bg-[var(--bg-subtle)] font-semibold text-[var(--brand-primary)]'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]/60 hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <span className="truncate">{sub.label}</span>
                        <span
                          className={`shrink-0 font-mono text-xs tabular-nums lg:text-[11px] ${
                            count > 0 ? 'text-[var(--text-tertiary)]' : 'opacity-40'
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-3 py-3 sm:px-6 sm:py-6 lg:px-8">
      {/* Mobile Section Trigger Button (Slim & spacious) */}
      <div className="mb-2.5 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex min-h-[40px] w-full items-center justify-between gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-left text-xs font-medium text-[var(--text-primary)] active:scale-[0.99]"
        >
          <span className="flex min-w-0 items-center gap-2">
            <ListTree className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" />
            <span className="truncate">
              {activeSub ? `${activeSub.statRef} — ${activeSub.label}` : `ทุกมาตราในหมวด${petition.title}`}
            </span>
          </span>
          <span className="shrink-0 text-[11px] font-semibold text-[var(--brand-primary)]">
            เปลี่ยนมาตรา
          </span>
        </button>
      </div>

      {/* One-Handed Floating Section Picker Button (Compact Mobile Thumb Zone) */}
      <button
        type="button"
        onClick={() => setMobileMenuOpen(true)}
        className="fixed right-3 bottom-[calc(4.35rem+env(safe-area-inset-bottom,0px))] z-30 flex h-9.5 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]/95 px-3.5 text-xs font-semibold text-[var(--brand-primary)] shadow-md backdrop-blur-md active:scale-95 lg:hidden"
      >
        <ListTree className="h-3.5 w-3.5 shrink-0" />
        <span>สารบัญมาตรา</span>
      </button>

      {/* Mobile Bottom Sheet Section Picker */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/50 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="เลือกมาตรา"
            onClick={(e) => e.stopPropagation()}
            className="pb-safe flex max-h-[82dvh] w-full flex-col rounded-t-2xl border-t border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
          >
            <div className="flex flex-col items-center pt-2.5 pb-1">
              <span className="h-1 w-10 rounded-full bg-[var(--border-strong)]" />
            </div>
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-4 py-3">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-[var(--text-tertiary)]">
                  หมวด {petition.code} · สารบัญมาตรา
                </div>
                <h2 className="font-editorial text-base font-semibold text-[var(--text-primary)]">
                  {petition.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="ปิด"
                className="flex h-10 w-10 items-center justify-center rounded-md text-[var(--text-tertiary)] hover:bg-[var(--bg-subtle)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="thin-scroll flex-1 overflow-y-auto p-4">
              {renderSectionTree(() => setMobileMenuOpen(false))}
            </div>
          </div>
        </div>
      )}

      <div className="flex items-start gap-7">
        {/* Desktop Sticky Section Sidebar */}
        <aside className="thin-scroll sticky top-22 hidden max-h-[calc(100vh-6.5rem)] w-72 shrink-0 overflow-y-auto pr-2 lg:block">
          <div className="mb-3">
            <span className="font-mono text-[11px] uppercase tracking-widest text-[var(--text-tertiary)]">
              หมวด {petition.code} · สารบัญมาตรา
            </span>
            <h2 className="font-editorial mt-0.5 text-lg font-semibold text-[var(--text-primary)]">
              {petition.title}
            </h2>
          </div>
          {renderSectionTree()}
        </aside>

        {/* Main Reading & Comparison Column */}
        <main className="min-w-0 flex-1 space-y-3 sm:space-y-5">
          {/* Statutory Provision Header Card */}
          <section className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="font-mono text-[10px] uppercase tracking-widest text-[var(--brand-primary)] sm:text-xs">
                  หมวด {petition.code} {petition.title}
                  {activeSub ? ` · ${activeSub.code}` : ' · ภาพรวมทุกมาตรา'}
                </div>
                <h1 className="font-editorial mt-0.5 text-lg font-semibold text-[var(--text-primary)] sm:mt-1 sm:text-[26px]">
                  {activeSub ? activeSub.statRef : `แนวบรรทัดฐานคำขอ${petition.title}`}
                </h1>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenAddCaseForSection(
                    petitionType,
                    activeSub ? activeSub.id : petition.groups[0].subsections[0].id
                  )
                }
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-page)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] sm:px-3 sm:py-1.5 sm:text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>เพิ่มฎีกา</span>
              </button>
            </div>

            <p
              className={`mt-2 max-w-3xl text-xs leading-relaxed text-[var(--text-secondary)] sm:mt-3 sm:text-sm ${
                statuteExpanded ? '' : 'line-clamp-2 sm:line-clamp-none'
              }`}
            >
              {activeSub ? activeSub.desc : petition.shortDesc}
            </p>
            <button
              type="button"
              onClick={() => setStatuteExpanded((v) => !v)}
              className="mt-1 text-[11px] font-medium text-[var(--brand-primary)] sm:hidden"
            >
              {statuteExpanded ? 'ย่อตัวบท' : 'อ่านตัวบทเต็ม'}
            </button>

            <div className="mt-2.5 flex items-start gap-1.5 border-t border-[var(--border-hairline)] pt-2.5 text-[11px] text-[var(--text-tertiary)] sm:mt-4 sm:items-center sm:pt-3 sm:text-xs">
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-gold)] sm:mt-0" />
              <span>{petition.timeframe}</span>
            </div>
          </section>

          {/* Section Outcome Analytics */}
          <SectionAnalyticsBar
            items={baseSectionItems}
            petitionType={petitionType}
            filters={filters}
            onChangeFilters={onChangeFilters}
          />

          {/* Multi-Facet Filter Toolbar */}
          <FilterToolbar
            filters={filters}
            viewMode={viewMode}
            petitionType={petitionType}
            resultCount={filteredItems.length}
            totalCount={baseSectionItems.length}
            onChangeFilters={onChangeFilters}
            onResetFilters={onResetFilters}
            onChangeViewMode={onChangeViewMode}
          />

          {/* Precedents List OR Split Comparison */}
          {filteredItems.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-12 text-center">
              <p className="font-editorial text-lg font-medium text-[var(--text-primary)]">
                ไม่พบคำวินิจฉัยตามเงื่อนไขที่เลือก
              </p>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                ลองเปลี่ยนคำค้นคีย์เวิร์ดหรือล้างตัวกรองเพื่อดูรายการทั้งหมดในมาตรานี้
              </p>
              <button
                type="button"
                onClick={onResetFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>ล้างตัวกรองทั้งหมด</span>
              </button>
            </div>
          ) : viewMode === 'compare' ? (
            <SplitCompareView
              items={filteredItems}
              petitionType={petitionType}
              searchQuery={filters.keyword}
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
                  searchQuery={filters.keyword}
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
        </main>
      </div>
    </div>
  );
};
