import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  Check,
  Copy,
  Trash2,
  X,
} from 'lucide-react';
import type { EnrichedPrecedent } from '../types/precedent';
import {
  formatBasketCitations,
  getOutcomeDisplayTag,
} from '../utils/precedentUtils';

interface CitationBasketDrawerProps {
  open: boolean;
  items: EnrichedPrecedent[];
  onClose: () => void;
  onMoveItem: (index: number, direction: -1 | 1) => void;
  onRemoveItem: (id: string) => void;
  onClearBasket: () => void;
  onCopyAll: (text: string, count: number) => void;
  onJumpToPrecedent: (item: EnrichedPrecedent) => void;
}

export const CitationBasketDrawer: React.FC<CitationBasketDrawerProps> = ({
  open,
  items,
  onClose,
  onMoveItem,
  onRemoveItem,
  onClearBasket,
  onCopyAll,
  onJumpToPrecedent,
}) => {
  const [formatMode, setFormatMode] = useState<'concise' | 'detailed'>('concise');
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleCopy = () => {
    if (items.length === 0) return;
    const text = formatBasketCitations(items, formatMode);
    onCopyAll(text, items.length);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="ตะกร้ารวบรวมวรรคทอง"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-lg flex-col border-l border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Briefcase className="h-5 w-5 text-[var(--brand-primary)]" />
            <div>
              <h2 className="font-editorial text-lg font-semibold text-[var(--text-primary)]">
                ตะกร้ารวบรวมวรรคทอง
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                จัดลำดับและคัดลอกชุดอ้างอิงหลายฎีกาพร้อมกัน (บันทึกในเครื่อง)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-[var(--text-tertiary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Format Selector */}
        {items.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-page)] px-5 py-3 text-xs">
            <div className="inline-flex rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5">
              <button
                type="button"
                onClick={() => setFormatMode('concise')}
                className={`rounded px-2.5 py-1 font-medium transition-colors ${
                  formatMode === 'concise'
                    ? 'bg-[var(--bg-subtle)] text-[var(--brand-primary)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                แบบกระชับ (วางร่างคำขอ)
              </button>
              <button
                type="button"
                onClick={() => setFormatMode('detailed')}
                className={`rounded px-2.5 py-1 font-medium transition-colors ${
                  formatMode === 'detailed'
                    ? 'bg-[var(--bg-subtle)] text-[var(--brand-primary)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                แบบละเอียดพร้อมแหล่งอ้างอิง
              </button>
            </div>
            <button
              type="button"
              onClick={onClearBasket}
              className="text-[var(--status-negative)] hover:underline"
            >
              ล้างตะกร้า
            </button>
          </div>
        )}

        {/* Item List */}
        <div className="thin-scroll flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-tertiary)]">
                <Briefcase className="h-5 w-5" />
              </div>
              <p className="mt-4 text-sm font-medium text-[var(--text-primary)]">
                ยังไม่มีคำวินิจฉัยในตะกร้าอ้างอิง
              </p>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[var(--text-secondary)]">
                กดปุ่ม “ใส่ตะกร้า” บนการ์ดคำวินิจฉัยที่ต้องการ เพื่อรวบรวม จัดลำดับ และคัดลอกวรรคทองหลายเรื่องไปใช้ในคราวเดียว
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item, idx) => {
                const isPos = item.outcome === 'positive';
                return (
                  <div
                    key={item.id}
                    className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onJumpToPrecedent(item);
                        }}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span className="font-mono font-semibold text-[var(--text-tertiary)] tabular-nums">
                            #{idx + 1}
                          </span>
                          <span
                            className={`font-semibold ${
                              isPos
                                ? 'text-[var(--status-positive)]'
                                : 'text-[var(--status-negative)]'
                            }`}
                          >
                            {getOutcomeDisplayTag(item)}
                          </span>
                          <span className="truncate font-mono text-[var(--text-secondary)]">
                            {item.caseNumber}
                          </span>
                        </div>
                        <div className="mt-1 font-editorial text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--brand-primary)]">
                          {item.markName}
                        </div>
                      </button>

                      <div className="flex shrink-0 items-center gap-0.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => onMoveItem(idx, -1)}
                          title="เลื่อนขึ้น"
                          className="rounded p-1 text-[var(--text-tertiary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === items.length - 1}
                          onClick={() => onMoveItem(idx, 1)}
                          title="เลื่อนลง"
                          className="rounded p-1 text-[var(--text-tertiary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          title="นำออกจากตะกร้า"
                          className="rounded p-1 text-[var(--text-tertiary)] hover:bg-[var(--status-negative-bg)] hover:text-[var(--status-negative)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="mt-2 line-clamp-3 border-t border-[var(--border-hairline)] pt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      “{item.goldenQuote}”
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Primary Action */}
        <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-page)] px-5 py-4">
          <button
            type="button"
            disabled={items.length === 0}
            onClick={handleCopy}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--brand-primary-hover)] disabled:cursor-not-allowed disabled:opacity-40 dark:text-[#0E1116]"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                <span>คัดลอกชุดอ้างอิง {items.length} เรื่องแล้ว</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>คัดลอกทั้งหมดเป็นชุดอ้างอิง ({items.length} เรื่อง)</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </div>
  );
};
