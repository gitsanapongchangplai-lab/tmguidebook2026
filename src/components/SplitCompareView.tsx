import React, { useState } from 'react';
import type { EnrichedPrecedent, PetitionType } from '../types/precedent';
import { PETITIONS } from '../data/petitions';
import { PrecedentCard } from './PrecedentCard';

interface SplitCompareViewProps {
  items: EnrichedPrecedent[];
  petitionType?: PetitionType;
  searchQuery?: string;
  starredSet: Set<string>;
  basketSet: Set<string>;
  highlightedId: string | null;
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

export const SplitCompareView: React.FC<SplitCompareViewProps> = ({
  items,
  petitionType,
  searchQuery,
  starredSet,
  basketSet,
  highlightedId,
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
  const [mobileSide, setMobileSide] = useState<'positive' | 'negative'>('positive');

  const positiveItems = items.filter((item) => item.outcome === 'positive');
  const negativeItems = items.filter((item) => item.outcome === 'negative');

  const posTitle = petitionType ? PETITIONS[petitionType].positiveTag : 'ฝั่งผ่าน / ฟังขึ้น';
  const negTitle = petitionType ? PETITIONS[petitionType].negativeTag : 'ฝั่งไม่ผ่าน / ยกคำร้อง';
  const posSub = petitionType ? PETITIONS[petitionType].positiveLabel : 'คำวินิจฉัยฝั่งที่เป็นคุณ';
  const negSub = petitionType ? PETITIONS[petitionType].negativeLabel : 'คำวินิจฉัยฝั่งที่ปฏิเสธ';

  const renderCardList = (list: EnrichedPrecedent[], emptyLabel: string) => {
    if (list.length === 0) {
      return (
        <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-tertiary)]">
          {emptyLabel}
        </div>
      );
    }
    return (
      <div className="space-y-4">
        {list.map((item) => (
          <PrecedentCard
            key={item.id}
            item={item}
            compact
            searchQuery={searchQuery}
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
      </div>
    );
  };

  return (
    <div>
      {/* Mobile Side Switcher */}
      <div className="mb-4 grid grid-cols-2 gap-2 xl:hidden">
        <button
          type="button"
          onClick={() => setMobileSide('positive')}
          className={`rounded-md border px-3 py-2 text-left text-xs font-medium transition-colors ${
            mobileSide === 'positive'
              ? 'border-[var(--status-positive)] bg-[var(--status-positive-bg)] text-[var(--status-positive)]'
              : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
          }`}
        >
          <span>{posTitle}</span>
          <span className="ml-1.5 font-mono tabular-nums">({positiveItems.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileSide('negative')}
          className={`rounded-md border px-3 py-2 text-left text-xs font-medium transition-colors ${
            mobileSide === 'negative'
              ? 'border-[var(--status-negative)] bg-[var(--status-negative-bg)] text-[var(--status-negative)]'
              : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
          }`}
        >
          <span>{negTitle}</span>
          <span className="ml-1.5 font-mono tabular-nums">({negativeItems.length})</span>
        </button>
      </div>

      {/* Side-by-Side Columns on XL, Tabbed on smaller screens */}
      <div className="grid gap-5 xl:grid-cols-2">
        {/* Positive Column */}
        <section className={mobileSide === 'positive' ? 'block' : 'hidden xl:block'}>
          <div className="mb-3 flex items-baseline justify-between gap-2 border-b border-[var(--status-positive)]/35 pb-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--status-positive)]">
                {posTitle}
              </h3>
              <p className="text-xs text-[var(--text-tertiary)]">{posSub}</p>
            </div>
            <span className="font-mono text-sm font-semibold text-[var(--status-positive)] tabular-nums">
              {positiveItems.length} เรื่อง
            </span>
          </div>
          {renderCardList(positiveItems, `ไม่พบคำวินิจฉัยฝั่ง ${posTitle} ตามตัวกรองปัจจุบัน`)}
        </section>

        {/* Negative Column */}
        <section className={mobileSide === 'negative' ? 'block' : 'hidden xl:block'}>
          <div className="mb-3 flex items-baseline justify-between gap-2 border-b border-[var(--status-negative)]/35 pb-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--status-negative)]">
                {negTitle}
              </h3>
              <p className="text-xs text-[var(--text-tertiary)]">{negSub}</p>
            </div>
            <span className="font-mono text-sm font-semibold text-[var(--status-negative)] tabular-nums">
              {negativeItems.length} เรื่อง
            </span>
          </div>
          {renderCardList(negativeItems, `ไม่พบคำวินิจฉัยฝั่ง ${negTitle} ตามตัวกรองปัจจุบัน`)}
        </section>
      </div>
    </div>
  );
};
