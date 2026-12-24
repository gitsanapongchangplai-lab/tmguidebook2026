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
  const posTag = petitionType ? PETITIONS[petitionType].positiveTag : 'ฝั่งผ่าน / ฟังขึ้น';
  const negTag = petitionType ? PETITIONS[petitionType].negativeTag : 'ฝั่งไม่ผ่าน / ยกคำร้อง';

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
    <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-mono text-[11px] font-medium uppercase tracking-widest text-[var(--text-tertiary)]">
          Outcome Distribution · สรุปสัดส่วนผลคำวินิจฉัย
        </span>
        <span className="font-mono text-xs text-[var(--text-secondary)] tabular-nums">
          ทั้งหมด {stats.total} เรื่อง
          {stats.minYear && stats.maxYear ? ` · พ.ศ. ${stats.minYear}–${stats.maxYear}` : ''}
        </span>
      </div>

      {/* Interactive Proportion Bar */}
      <div className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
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

      {/* Clickable Metric Strip */}
      <div className="mt-3.5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:divide-x sm:divide-[var(--border-hairline)]">
        <button
          type="button"
          onClick={() => toggleOutcome('positive')}
          className={`rounded-md px-2.5 py-1.5 text-left transition-colors sm:rounded-none sm:px-3 sm:py-0.5 ${
            filters.outcome === 'positive'
              ? 'bg-[var(--status-positive-bg)]'
              : 'hover:bg-[var(--bg-subtle)]/70'
          }`}
        >
          <div className="text-[11px] font-medium text-[var(--status-positive)]">{posTag}</div>
          <div className="mt-0.5 flex items-baseline gap-1.5 font-mono tabular-nums">
            <span className="text-lg font-semibold text-[var(--text-primary)]">
              {stats.positive}
            </span>
            <span className="text-xs text-[var(--text-tertiary)]">({stats.positivePct}%)</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => toggleOutcome('negative')}
          className={`rounded-md px-2.5 py-1.5 text-left transition-colors sm:rounded-none sm:px-3 sm:py-0.5 ${
            filters.outcome === 'negative'
              ? 'bg-[var(--status-negative-bg)]'
              : 'hover:bg-[var(--bg-subtle)]/70'
          }`}
        >
          <div className="text-[11px] font-medium text-[var(--status-negative)]">{negTag}</div>
          <div className="mt-0.5 flex items-baseline gap-1.5 font-mono tabular-nums">
            <span className="text-lg font-semibold text-[var(--text-primary)]">
              {stats.negative}
            </span>
            <span className="text-xs text-[var(--text-tertiary)]">({stats.negativePct}%)</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => toggleSourceBody('supreme_court')}
          className={`rounded-md px-2.5 py-1.5 text-left transition-colors sm:rounded-none sm:px-3 sm:py-0.5 ${
            filters.sourceBody === 'supreme_court'
              ? 'bg-[var(--bg-subtle)]'
              : 'hover:bg-[var(--bg-subtle)]/70'
          }`}
        >
          <div className="text-[11px] text-[var(--text-secondary)]">ศาลฎีกา</div>
          <div className="mt-0.5 flex items-baseline gap-1.5 font-mono tabular-nums">
            <span className="text-lg font-semibold text-[var(--text-primary)]">
              {stats.supremeCourt}
            </span>
            <span className="text-xs text-[var(--text-tertiary)]">เรื่อง</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => toggleSourceBody('dip_board')}
          className={`rounded-md px-2.5 py-1.5 text-left transition-colors sm:rounded-none sm:px-3 sm:py-0.5 ${
            filters.sourceBody === 'dip_board'
              ? 'bg-[var(--bg-subtle)]'
              : 'hover:bg-[var(--bg-subtle)]/70'
          }`}
        >
          <div className="text-[11px] text-[var(--text-secondary)]">คณะกรรมการฯ</div>
          <div className="mt-0.5 flex items-baseline gap-1.5 font-mono tabular-nums">
            <span className="text-lg font-semibold text-[var(--text-primary)]">
              {stats.dipBoard}
            </span>
            <span className="text-xs text-[var(--text-tertiary)]">เรื่อง</span>
          </div>
        </button>
      </div>
    </div>
  );
};
