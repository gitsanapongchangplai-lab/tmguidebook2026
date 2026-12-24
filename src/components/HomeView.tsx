import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  Search,
  ShieldAlert,
  Star,
} from 'lucide-react';
import type { EnrichedPrecedent, PetitionType } from '../types/precedent';
import { BETA_PROJECT_INFO, PETITION_LIST, SCOPE_GUARDRAILS } from '../data/petitions';
import { computePrecedentStats } from '../utils/precedentUtils';

interface HomeViewProps {
  precedents: EnrichedPrecedent[];
  starredCount: number;
  onSelectPetition: (type: PetitionType) => void;
  onRunSearch: (query: string) => void;
  onOpenStarredSearch: () => void;
  onOpenCommandPalette: () => void;
}

const SUGGESTED_QUERIES = [
  'เล็งถึงลักษณะ',
  'คำประดิษฐ์',
  'คล้ายจนสับสน',
  'แพร่หลาย ม.7 ว.3',
  'ไม่ใช้ 3 ปี',
  'สิทธิดีกว่า',
];

export const HomeView: React.FC<HomeViewProps> = ({
  precedents,
  starredCount,
  onSelectPetition,
  onRunSearch,
  onOpenStarredSearch,
  onOpenCommandPalette,
}) => {
  const [quickQuery, setQuickQuery] = useState('');
  const globalStats = computePrecedentStats(precedents);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickQuery.trim()) {
      onRunSearch(quickQuery.trim());
    } else {
      onOpenCommandPalette();
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-3.5 py-5 sm:px-6 sm:py-14 lg:px-8">
      {/* Editorial Hero Section */}
      <section className="mx-auto max-w-3xl text-center">
        <div className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wider text-[var(--accent-gold)] uppercase sm:gap-2 sm:text-xs">
          <FlaskConical className="h-3.5 w-3.5" />
          <span>{BETA_PROJECT_INFO.badge}</span>
          <span className="text-[var(--text-tertiary)]">·</span>
          <span className="text-[var(--text-secondary)]">Static Edition</span>
        </div>

        <h1 className="font-editorial mt-2.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:mt-4 sm:text-4xl lg:text-[42px] lg:leading-[1.2]">
          คู่มือวางแผนคำขอเครื่องหมายการค้า
        </h1>

        <p className="mx-auto mt-2 max-w-2xl text-xs leading-relaxed text-[var(--text-secondary)] sm:mt-3 sm:text-base">
          คลังค้นคว้าแนวคำพิพากษาศาลฎีกาและคำวินิจฉัยคณะกรรมการเครื่องหมายการค้าตาม
          พ.ร.บ.เครื่องหมายการค้า พ.ศ. 2534 สำหรับเทียบเคียงหลักเกณฑ์และรวบรวมวรรคทองประกอบการศึกษาร่างคำขอ
        </p>

        {/* Quick Search Form */}
        <form onSubmit={handleSubmit} className="mx-auto mt-6 max-w-2xl sm:mt-8">
          <div className="flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1.5 transition-colors focus-within:border-[var(--brand-primary)]">
            <Search className="ml-2 h-5 w-5 shrink-0 text-[var(--text-tertiary)] sm:ml-2.5" />
            <input
              type="search"
              enterKeyHint="search"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="ค้นหาคำสำคัญ ชื่อเครื่องหมาย เลขฎีกา..."
              className="min-h-[40px] w-full min-w-0 bg-transparent py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none"
            />
            <button
              type="submit"
              className="min-h-[40px] shrink-0 whitespace-nowrap rounded-md bg-[var(--brand-primary)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--brand-primary-hover)] dark:text-[#0E1116]"
            >
              ค้นหา
            </button>
          </div>

          {/* Suggested Keywords */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs text-[var(--text-secondary)]">
            <span className="text-[var(--text-tertiary)]">คำค้นยอดนิยม:</span>
            {SUGGESTED_QUERIES.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => onRunSearch(q)}
                className="underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--brand-primary)] hover:decoration-[var(--brand-primary)]"
              >
                {q}
              </button>
            ))}
            {starredCount > 0 && (
              <>
                <span className="text-[var(--border-strong)]">·</span>
                <button
                  type="button"
                  onClick={onOpenStarredSearch}
                  className="inline-flex items-center gap-1 font-medium text-[var(--accent-gold)] hover:underline"
                >
                  <Star className="h-3.5 w-3.5 fill-current" />
                  <span>ที่ติดดาวไว้ ({starredCount})</span>
                </button>
              </>
            )}
          </div>
        </form>
      </section>

      {/* Editorial Stat Strip (4-col compact row even on mobile) */}
      <section
        aria-label="สรุปสถิติคลังบรรทัดฐาน"
        className="mt-6 border-y border-[var(--border-hairline)] py-3.5 sm:mt-10 sm:py-5"
      >
        <div className="grid grid-cols-4 divide-x divide-[var(--border-hairline)]">
          <div className="px-1.5 text-center sm:px-3">
            <div className="font-mono text-base font-semibold text-[var(--text-primary)] tabular-nums sm:text-2xl">
              {globalStats.total.toLocaleString()}
            </div>
            <div className="mt-0.5 text-[10px] text-[var(--text-secondary)] sm:text-xs">
              ทั้งหมด
            </div>
          </div>
          <div className="px-1.5 text-center sm:px-3">
            <div className="font-mono text-base font-semibold text-[var(--text-primary)] tabular-nums sm:text-2xl">
              {globalStats.supremeCourt.toLocaleString()}
            </div>
            <div className="mt-0.5 text-[10px] text-[var(--text-secondary)] sm:text-xs">
              ศาลฎีกา
            </div>
          </div>
          <div className="px-1.5 text-center sm:px-3">
            <div className="font-mono text-base font-semibold text-[var(--text-primary)] tabular-nums sm:text-2xl">
              {globalStats.dipBoard.toLocaleString()}
            </div>
            <div className="mt-0.5 text-[10px] text-[var(--text-secondary)] sm:text-xs">
              คกก.ฯ
            </div>
          </div>
          <div className="px-1.5 text-center sm:px-3">
            <div className="font-mono text-xs font-semibold text-[var(--text-primary)] tabular-nums sm:text-2xl">
              {globalStats.minYear && globalStats.maxYear
                ? `${globalStats.minYear}–${globalStats.maxYear}`
                : '—'}
            </div>
            <div className="mt-0.5 text-[10px] text-[var(--text-secondary)] sm:text-xs">
              ช่วงปี พ.ศ.
            </div>
          </div>
        </div>
      </section>

      {/* 3 Petition Category Cards */}
      <section className="mt-6 sm:mt-10">
        <div className="mb-3.5 flex flex-wrap items-end justify-between gap-2 sm:mb-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-[var(--text-tertiary)] sm:text-xs">
              Statutory Index
            </p>
            <h2 className="font-editorial mt-0.5 text-lg font-semibold text-[var(--text-primary)] sm:mt-1 sm:text-2xl">
              เลือกหมวดคำขอตามโครงสร้างกฎหมาย
            </h2>
          </div>
          <p className="hidden text-xs text-[var(--text-secondary)] sm:block">
            กดเข้าสู่แต่ละหมวดเพื่อดูสถิติรายมาตรา เทียบสองฝั่ง และรวบรวมวรรคทอง
          </p>
        </div>

        <div className="grid gap-3.5 sm:gap-5 md:grid-cols-3">
          {PETITION_LIST.map((petition) => {
            const pItems = precedents.filter((p) => p.petitionType === petition.id);
            const pStats = computePrecedentStats(pItems);
            const subCount = petition.groups.reduce(
              (acc, g) => acc + g.subsections.length,
              0
            );

            return (
              <button
                key={petition.id}
                type="button"
                onClick={() => onSelectPetition(petition.id)}
                className="group flex flex-col justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 text-left transition-all hover:border-[var(--brand-primary)] sm:p-6"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-xs font-medium tracking-widest text-[var(--brand-primary)] tabular-nums">
                      หมวด {petition.code}
                    </span>
                    <span className="font-mono text-xs text-[var(--text-tertiary)] tabular-nums">
                      {subCount} มาตราย่อย · {pStats.total} เรื่อง
                    </span>
                  </div>

                  <h3 className="font-editorial mt-3 text-xl font-semibold text-[var(--text-primary)] group-hover:text-[var(--brand-primary)]">
                    {petition.title}
                  </h3>
                  <p className="font-mono text-[11px] text-[var(--text-tertiary)]">
                    {petition.subtitle}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {petition.shortDesc}
                  </p>
                </div>

                <div className="mt-6 border-t border-[var(--border-hairline)] pt-4">
                  {/* Minimal Outcome Proportion Bar */}
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="font-medium text-[var(--status-positive)]">
                      {petition.positiveTag} {pStats.positive} ({pStats.positivePct}%)
                    </span>
                    <span className="font-medium text-[var(--status-negative)]">
                      {petition.negativeTag} {pStats.negative} ({pStats.negativePct}%)
                    </span>
                  </div>
                  <div className="mt-2 flex h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                    <div
                      style={{ width: `${pStats.positivePct}%` }}
                      className="bg-[var(--status-positive)] transition-all"
                    />
                    <div
                      style={{ width: `${pStats.negativePct}%` }}
                      className="bg-[var(--status-negative)] transition-all"
                    />
                  </div>

                  <div className="mt-4 flex items-center justify-between text-xs">
                    <span className="truncate pr-2 text-[var(--text-tertiary)]">
                      {petition.groups.map((g) => g.title.split('—')[0].trim()).join(' · ')}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 font-medium text-[var(--brand-primary)] transition-transform group-hover:translate-x-0.5">
                      <span>สำรวจ</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Personal Beta Notice + Legal Scope Guardrails */}
      <section className="mt-12 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <div className="border-b border-[var(--border-hairline)] pb-5">
          <div className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-wider text-[var(--accent-gold)]">
            <FlaskConical className="h-4 w-4" />
            <span>Personal Beta Project & Scope Notice</span>
          </div>
          <p className="mt-2 max-w-4xl text-sm leading-relaxed text-[var(--text-secondary)]">
            {BETA_PROJECT_INFO.notice}
          </p>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--status-positive)]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>ขอบเขตที่เครื่องมือนี้ช่วยได้</span>
            </h3>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {SCOPE_GUARDRAILS.does.map((item, idx) => (
                <li key={idx} className="flex gap-2.5">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--status-positive)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--status-negative)]">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>ขอบเขตที่เครื่องมือนี้ไม่ดำเนินการแทน</span>
            </h3>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {SCOPE_GUARDRAILS.doesNot.map((item, idx) => (
                <li key={idx} className="flex gap-2.5">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--status-negative)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};
