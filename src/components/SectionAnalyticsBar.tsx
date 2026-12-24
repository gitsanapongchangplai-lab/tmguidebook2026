import React from 'react';
import type { EnrichedPrecedent, FilterState, PetitionType } from '../types/precedent';
import { PETITIONS } from '../data/petitions';
import { computePrecedentStats } from '../utils/precedentUtils';

interface SectionAnalyticsBarProps {
  items: EnrichedPrecedent[];
  petitionType?: PetitionType;
  filters: FilterState;
  onChangeFilters: (next: Partial<FilterState>) => void;
}

export const SectionAnalyticsBar: React.FC<SectionAnalyticsBarProps> = ({
  items,
  petitionType,
  filters,
  onChangeFilters,
}) => {
  const stats = computePrecedentStats(items);
  const posTag = petitionType ? PETITIONS[petitionType].positiveTag : 'ฝั่งผ่าน';
  const negTag = petitionType ? PETITIONS[petitionType].negativeTag : 'ฝั่งไม่ผ่าน';

  const toggleOutcome = (target: 'positive' | 'negative') => {
    onChangeFilters({
      outcome: filters.outcome === target ? 'all' : target,
    });
  };

  const toggleSourceBody = (target: 'supreme_court' | 'dip_board') => {
    onChangeFilters({
      sourceBody: filters.sourceBody === target ? 'all' : target,
    });
  };

  return (
    <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-1.5">
        <span className="font-mono text-[10px] font-medium uppercase tracking-widest text-[var(--text-tertiary)] sm:text-[11px]">
          สัดส่วนผลคำวินิจฉัย
        </span>
        <span className="font-mono text-[11px] text-[var(--text-secondary)] tabular-nums sm:text-xs">
          รวม {stats.total} เรื่อง
          {stats.minYear && stats.maxYear ? ` · พ.ศ. ${stats.minYear}–${stats.maxYear}` : ''}
        </span>
      </div>

      {/* Interactive Proportion Bar */}
      <div className="mt-2 flex h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)] sm:mt-3 sm:h-2.5">
        {stats.total > 0 ? (
          <>
            <button
              type="button"
              onClick={() => toggleOutcome('positive')}
              style={{ width: `${stats.positivePct}%` }}
              title={`กรองเฉพาะ ${posTag}`}
              className={`h-full bg-[var(--status-positive)] transition-opacity ${
                filters.outcome === 'negative' ? 'opacity-25' : 'opacity-95 hover:opacity-100'
              }`}
            />
            <button
              type="button"
              onClick={() => toggleOutcome('negative')}
              style={{ width: `${stats.negativePct}%` }}
              title={`กรองเฉพาะ ${negTag}`}
              className={`h-full bg-[var(--status-negative)] transition-opacity ${
                filters.outcome === 'positive' ? 'opacity-25' : 'opacity-95 hover:opacity-100'
              }`}
            />
          </>
        ) : (
          <div className="h-full w-full bg-[var(--border-hairline)]" />
        )}
      </div>

      {/* Compact 4-Column Metric Strip (single clean row even on phones) */}
      <div className="mt-2.5 grid grid-cols-4 divide-x divide-[var(--border-hairline)] sm:mt-3.5">
        <button
          type="button"
          onClick={() => toggleOutcome('positive')}
          className={`px-1.5 py-1 text-left transition-colors sm:px-3 sm:py-0.5 ${
            filters.outcome === 'positive'
              ? 'bg-[var(--status-positive-bg)]'
              : 'hover:bg-[var(--bg-subtle)]/70'
          }`}
        >
          <div className="truncate text-[10px] font-medium text-[var(--status-positive)] sm:text-[11px]">
            {posTag}
          </div>
          <div className="mt-0.5 flex flex-wrap items-baseline gap-1 font-mono tabular-nums">
            <span className="text-sm font-semibold text-[var(--text-primary)] sm:text-lg">
              {stats.positive}
            </span>
            <span className="text-[10px] text-[var(--text-tertiary)] sm:text-xs">
              {stats.positivePct}%
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => toggleOutcome('negative')}
          className={`px-1.5 py-1 text-left transition-colors sm:px-3 sm:py-0.5 ${
            filters.outcome === 'negative'
              ? 'bg-[var(--status-negative-bg)]'
              : 'hover:bg-[var(--bg-subtle)]/70'
          }`}
        >
          <div className="truncate text-[10px] font-medium text-[var(--status-negative)] sm:text-[11px]">
            {negTag}
          </div>
          <div className="mt-0.5 flex flex-wrap items-baseline gap-1 font-mono tabular-nums">
            <span className="text-sm font-semibold text-[var(--text-primary)] sm:text-lg">
              {stats.negative}
            </span>
            <span className="text-[10px] text-[var(--text-tertiary)] sm:text-xs">
              {stats.negativePct}%
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => toggleSourceBody('supreme_court')}
          className={`px-1.5 py-1 text-left transition-colors sm:px-3 sm:py-0.5 ${
            filters.sourceBody === 'supreme_court'
              ? 'bg-[var(--bg-subtle)]'
              : 'hover:bg-[var(--bg-subtle)]/70'
          }`}
        >
          <div className="truncate text-[10px] text-[var(--text-secondary)] sm:text-[11px]">
            ศาลฎีกา
          </div>
          <div className="mt-0.5 flex items-baseline gap-1 font-mono tabular-nums">
            <span className="text-sm font-semibold text-[var(--text-primary)] sm:text-lg">
              {stats.supremeCourt}
            </span>
            <span className="hidden text-xs text-[var(--text-tertiary)] sm:inline">เรื่อง</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => toggleSourceBody('dip_board')}
          className={`px-1.5 py-1 text-left transition-colors sm:px-3 sm:py-0.5 ${
            filters.sourceBody === 'dip_board'
              ? 'bg-[var(--bg-subtle)]'
              : 'hover:bg-[var(--bg-subtle)]/70'
          }`}
        >
          <div className="truncate text-[10px] text-[var(--text-secondary)] sm:text-[11px]">
            คกก.ฯ
          </div>
          <div className="mt-0.5 flex items-baseline gap-1 font-mono tabular-nums">
            <span className="text-sm font-semibold text-[var(--text-primary)] sm:text-lg">
              {stats.dipBoard}
            </span>
            <span className="hidden text-xs text-[var(--text-tertiary)] sm:inline">เรื่อง</span>
          </div>
        </button>
      </div>
    </div>
  );
};
