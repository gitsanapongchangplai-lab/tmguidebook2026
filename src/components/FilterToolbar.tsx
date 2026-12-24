import React from 'react';
import {
  ArrowUpDown,
  Columns2,
  List,
  RotateCcw,
  Search,
  Star,
  X,
} from 'lucide-react';
import type { FilterState, PetitionType, SortOption, ViewMode } from '../types/precedent';
import { PETITIONS } from '../data/petitions';
import { countActiveFilters } from '../utils/precedentUtils';

interface FilterToolbarProps {
  filters: FilterState;
  viewMode: ViewMode;
  petitionType?: PetitionType;
  hideKeywordInput?: boolean;
  resultCount: number;
  totalCount: number;
  onChangeFilters: (next: Partial<FilterState>) => void;
  onResetFilters: () => void;
  onChangeViewMode: (mode: ViewMode) => void;
}

export const FilterToolbar: React.FC<FilterToolbarProps> = ({
  filters,
  viewMode,
  petitionType,
  hideKeywordInput = false,
  resultCount,
  totalCount,
  onChangeFilters,
  onResetFilters,
  onChangeViewMode,
}) => {
  const activeFilterCount = countActiveFilters(filters);
  const posTag = petitionType ? PETITIONS[petitionType].positiveTag : 'ฝั่งผ่าน';
  const negTag = petitionType ? PETITIONS[petitionType].negativeTag : 'ฝั่งไม่ผ่าน';

  return (
    <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 sm:p-4">
      {/* Row 1: Primary Segmented Filters + View Switch */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {/* Outcome Filter */}
          <div className="inline-flex rounded-md border border-[var(--border-hairline)] bg-[var(--bg-page)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => onChangeFilters({ outcome: 'all' })}
              className={`rounded px-2.5 py-1 font-medium transition-colors ${
                filters.outcome === 'all'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              ทุกผล
            </button>
            <button
              type="button"
              onClick={() => onChangeFilters({ outcome: 'positive' })}
              className={`rounded px-2.5 py-1 font-medium transition-colors ${
                filters.outcome === 'positive'
                  ? 'bg-[var(--status-positive-bg)] text-[var(--status-positive)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--status-positive)]'
              }`}
            >
              {posTag}
            </button>
            <button
              type="button"
              onClick={() => onChangeFilters({ outcome: 'negative' })}
              className={`rounded px-2.5 py-1 font-medium transition-colors ${
                filters.outcome === 'negative'
                  ? 'bg-[var(--status-negative-bg)] text-[var(--status-negative)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--status-negative)]'
              }`}
            >
              {negTag}
            </button>
          </div>

          {/* Source Body Filter */}
          <div className="inline-flex rounded-md border border-[var(--border-hairline)] bg-[var(--bg-page)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => onChangeFilters({ sourceBody: 'all' })}
              className={`rounded px-2.5 py-1 font-medium transition-colors ${
                filters.sourceBody === 'all'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              ทุกแหล่ง
            </button>
            <button
              type="button"
              onClick={() => onChangeFilters({ sourceBody: 'supreme_court' })}
              className={`rounded px-2.5 py-1 font-medium transition-colors ${
                filters.sourceBody === 'supreme_court'
                  ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)] shadow-2xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              ศาลฎีกา
            </button>
            <button
              type="button"
              onClick={() => onChangeFilters({ sourceBody: 'dip_board' })}
              className={`rounded px-2.5 py-1 font-medium transition-colors ${
                filters.sourceBody === 'dip_board'
                  ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)] shadow-2xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              คณะกรรมการฯ
            </button>
          </div>

          {/* Starred Toggle */}
          <button
            type="button"
            onClick={() => onChangeFilters({ starredOnly: !filters.starredOnly })}
            className={`inline-flex h-7.5 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors ${
              filters.starredOnly
                ? 'border-[var(--accent-gold)] bg-[var(--accent-gold-bg)] text-[var(--accent-gold)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Star className={`h-3.5 w-3.5 ${filters.starredOnly ? 'fill-current' : ''}`} />
            <span>ติดดาว</span>
          </button>
        </div>

        {/* View Mode Switch (List vs Split Compare) */}
        <div className="inline-flex rounded-md border border-[var(--border-hairline)] bg-[var(--bg-page)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => onChangeViewMode('list')}
            className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-medium transition-colors ${
              viewMode === 'list'
                ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)] shadow-2xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>รายการ</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeViewMode('compare')}
            className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-medium transition-colors ${
              viewMode === 'compare'
                ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)] shadow-2xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" />
            <span>เทียบสองฝั่ง</span>
          </button>
        </div>
      </div>

      {/* Row 2: Inline Keyword Search, Sort by Year & Result Count */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--border-hairline)] pt-3 text-xs">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          {/* Keyword Search Box */}
          {!hideKeywordInput && (
            <div className="flex min-w-[220px] flex-1 items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-page)] px-2.5 py-1.5 transition-colors focus-within:border-[var(--brand-primary)] sm:max-w-sm">
              <Search className="h-3.5 w-3.5 shrink-0 text-[var(--text-tertiary)]" />
              <input
                type="text"
                value={filters.keyword}
                onChange={(e) => onChangeFilters({ keyword: e.target.value })}
                placeholder="ค้นหาคีย์เวิร์ด ชื่อเครื่องหมาย เลขฎีกา หรือ #แท็ก..."
                className="w-full bg-transparent text-xs text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none"
              />
              {filters.keyword && (
                <button
                  type="button"
                  onClick={() => onChangeFilters({ keyword: '' })}
                  aria-label="ล้างคำค้น"
                  className="rounded p-0.5 text-[var(--text-tertiary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          )}

          {/* Sort by Year / Source Body */}
          <div className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-page)] px-2.5 py-1.5">
            <ArrowUpDown className="h-3.5 w-3.5 text-[var(--text-tertiary)]" />
            <select
              aria-label="เรียงลำดับตามปี"
              value={filters.sortBy}
              onChange={(e) => onChangeFilters({ sortBy: e.target.value as SortOption })}
              className="bg-transparent text-xs text-[var(--text-primary)] focus:outline-none"
            >
              <option value="year_desc">ปี พ.ศ. ล่าสุดก่อน</option>
              <option value="year_asc">ปี พ.ศ. เก่าสุดก่อน</option>
              <option value="court_first">ศาลฎีกาขึ้นก่อน</option>
              <option value="board_first">คณะกรรมการฯ ขึ้นก่อน</option>
            </select>
          </div>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[var(--status-negative)] hover:bg-[var(--status-negative-bg)]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>ล้างตัวกรอง ({activeFilterCount})</span>
            </button>
          )}
        </div>

        <div className="shrink-0 font-mono text-xs text-[var(--text-secondary)] tabular-nums">
          แสดง {resultCount} จาก {totalCount} เรื่อง
        </div>
      </div>
    </div>
  );
};
