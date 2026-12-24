import React, { useState } from 'react';
import {
  Briefcase,
  Check,
  Copy,
  ExternalLink,
  Hash,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { EnrichedPrecedent, PetitionType } from '../types/precedent';
import { SUBSECTION_MAP } from '../data/petitions';
import {
  getOutcomeDisplayTag,
  getSourceBodyShortLabel,
} from '../utils/precedentUtils';
import { HighlightText } from './HighlightText';

interface PrecedentCardProps {
  item: EnrichedPrecedent;
  searchQuery?: string;
  compact?: boolean;
  isStarred: boolean;
  isInBasket: boolean;
  isHighlighted?: boolean;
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

export const PrecedentCard: React.FC<PrecedentCardProps> = ({
  item,
  searchQuery,
  compact = false,
  isStarred,
  isInBasket,
  isHighlighted = false,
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
  const [addingTag, setAddingTag] = useState(false);
  const [tagDraft, setTagDraft] = useState('');
  const [justCopied, setJustCopied] = useState(false);

  const isPositive = item.outcome === 'positive';
  const outcomeTag = getOutcomeDisplayTag(item);

  const handleCopy = () => {
    onCopyQuote(item);
    setJustCopied(true);
    window.setTimeout(() => setJustCopied(false), 1600);
  };

  const handleTagSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = tagDraft.trim().replace(/^#+/, '');
    if (cleaned) {
      onAddTag(item.id, cleaned);
    }
    setTagDraft('');
    setAddingTag(false);
  };

  return (
    <article
      id={`precedent-${item.id}`}
      className={`rounded-lg border bg-[var(--bg-surface)] transition-colors ${
        isHighlighted
          ? 'animate-flash-highlight border-[var(--accent-gold)]'
          : 'border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
      } ${compact ? 'p-4' : 'p-5 sm:p-6'}`}
    >
      {/* Top Metadata Strip (Zero-pill clean typographic separators) */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 font-semibold ${
              isPositive
                ? 'text-[var(--status-positive)]'
                : 'text-[var(--status-negative)]'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isPositive
                  ? 'bg-[var(--status-positive)]'
                  : 'bg-[var(--status-negative)]'
              }`}
            />
            {outcomeTag}
          </span>

          <span className="text-[var(--border-strong)]">·</span>

          <span className="font-mono text-[var(--text-secondary)] tabular-nums">
            <HighlightText text={item.caseNumber} query={searchQuery} />
          </span>

          {item.year && (
            <>
              <span className="text-[var(--border-strong)]">·</span>
              <span className="font-mono text-[var(--text-tertiary)] tabular-nums">
                พ.ศ. {item.year}
              </span>
            </>
          )}

          <span className="text-[var(--border-strong)]">·</span>
          <span className="text-[var(--text-tertiary)]">
            {getSourceBodyShortLabel(item.sourceBody)}
          </span>

          {item.extractedNiceClasses.length > 0 && (
            <>
              <span className="text-[var(--border-strong)]">·</span>
              <span className="font-mono text-[var(--brand-primary)] tabular-nums">
                จำพวก {item.extractedNiceClasses.join(', ')}
              </span>
            </>
          )}

          {!item.isBuiltIn && (
            <>
              <span className="text-[var(--border-strong)]">·</span>
              <span className="font-medium text-[var(--accent-gold)]">
                บันทึกในเครื่อง
              </span>
            </>
          )}
        </div>

        {/* Quick Icon Actions */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onToggleStar(item.id)}
            title={isStarred ? 'นำดาวออก' : 'ติดดาวเก็บไว้อ่าน'}
            className={`flex h-7.5 w-7.5 items-center justify-center rounded-md transition-colors ${
              isStarred
                ? 'bg-[var(--accent-gold-bg)] text-[var(--accent-gold)]'
                : 'text-[var(--text-tertiary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Star className={`h-4 w-4 ${isStarred ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => onEditCase(item)}
            title="แก้ไขคำวินิจฉัยนี้ในเครื่อง"
            className="flex h-7.5 w-7.5 items-center justify-center rounded-md text-[var(--text-tertiary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onDeleteCase(item)}
            title="ลบออกจากรายการในเครื่อง"
            className="flex h-7.5 w-7.5 items-center justify-center rounded-md text-[var(--text-tertiary)] transition-colors hover:bg-[var(--status-negative-bg)] hover:text-[var(--status-negative)]"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Mark Name Heading */}
      <h3
        className={`font-editorial mt-2.5 font-semibold text-[var(--text-primary)] ${
          compact ? 'text-base leading-snug' : 'text-lg leading-snug sm:text-[19px]'
        }`}
      >
        <HighlightText text={item.markName} query={searchQuery} />
      </h3>

      {/* Issue Summary */}
      {item.issueSummary && (
        <p className="mt-2 max-w-prose text-sm leading-relaxed text-[var(--text-secondary)]">
          <HighlightText text={item.issueSummary} query={searchQuery} />
        </p>
      )}

      {/* Editorial Golden Quote Box (Subtle surface + hairline border, no thick left bar) */}
      <blockquote className="mt-4 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/75 p-4">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-medium uppercase tracking-widest text-[var(--text-tertiary)]">
            Golden Quote · วรรคทองอ้างอิง
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleBasket(item.id)}
              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium transition-colors ${
                isInBasket
                  ? 'bg-[var(--brand-primary)] text-white dark:text-[#0E1116]'
                  : 'text-[var(--brand-primary)] hover:bg-[var(--bg-surface)]'
              }`}
            >
              {isInBasket ? (
                <>
                  <Check className="h-3 w-3" />
                  <span>อยู่ในตะกร้า</span>
                </>
              ) : (
                <>
                  <Briefcase className="h-3 w-3" />
                  <span>ใส่ตะกร้า</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
            >
              {justCopied ? (
                <>
                  <Check className="h-3 w-3 text-[var(--status-positive)]" />
                  <span className="text-[var(--status-positive)]">คัดลอกแล้ว</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>คัดลอก</span>
                </>
              )}
            </button>
          </div>
        </div>
        <p className="max-w-prose text-sm leading-[1.8] text-[var(--text-primary)]">
          “<HighlightText text={item.goldenQuote} query={searchQuery} />”
        </p>
      </blockquote>

      {/* Sections & Source Footer */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3 text-xs">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          {item.sectionIds.map((secId) => {
            const sub = SUBSECTION_MAP[secId];
            if (!sub) return null;
            return (
              <button
                key={secId}
                type="button"
                onClick={() => onJumpSection(sub.petitionType, sub.id)}
                className="font-medium text-[var(--brand-primary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:decoration-[var(--brand-primary)]"
              >
                {sub.statRef}
              </button>
            );
          })}
        </div>

        {/* Source Citation (External link ONLY when sanitized public sourceUrl exists) */}
        <div className="flex items-center gap-2 text-[var(--text-tertiary)]">
          {item.sourceTitle && (
            <span className="max-w-[260px] truncate sm:max-w-[340px]" title={item.sourceTitle}>
              {item.sourceTitle}
            </span>
          )}
          {item.sourceUrl && (
            <a
              href={item.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 font-medium text-[var(--brand-primary)] hover:underline"
            >
              <span>ต้นฉบับ</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>

      {/* Inline Interactive Hashtags */}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs">
        {item.keywords.map((kw) => (
          <span
            key={kw}
            className="group/tag inline-flex items-center rounded border border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)]"
          >
            <button
              type="button"
              onClick={() => onSearchTag(kw)}
              className="inline-flex items-center gap-0.5 px-2 py-0.5 hover:text-[var(--brand-primary)]"
            >
              <Hash className="h-2.5 w-2.5 opacity-60" />
              <span>{kw}</span>
            </button>
            <button
              type="button"
              onClick={() => onRemoveTag(item.id, kw)}
              title={`ลบแท็ก #${kw}`}
              className="pr-1.5 text-[var(--text-tertiary)] opacity-60 transition-opacity hover:text-[var(--status-negative)] group-hover/tag:opacity-100"
            >
              <X className="h-2.5 w-2.5" />
            </button>
          </span>
        ))}

        {addingTag ? (
          <form onSubmit={handleTagSubmit} className="inline-flex items-center gap-1">
            <input
              type="text"
              autoFocus
              value={tagDraft}
              onChange={(e) => setTagDraft(e.target.value)}
              onBlur={() => {
                if (!tagDraft.trim()) setAddingTag(false);
              }}
              placeholder="พิมพ์แท็ก..."
              className="w-28 rounded border border-[var(--brand-primary)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs text-[var(--text-primary)] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded bg-[var(--brand-primary)] px-2 py-0.5 text-[11px] font-medium text-white dark:text-[#0E1116]"
            >
              เพิ่ม
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setAddingTag(true)}
            className="inline-flex items-center gap-0.5 rounded border border-dashed border-[var(--border-strong)] px-2 py-0.5 text-[11px] text-[var(--text-tertiary)] transition-colors hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]"
          >
            <Plus className="h-2.5 w-2.5" />
            <span>#แท็ก</span>
          </button>
        )}
      </div>
    </article>
  );
};
