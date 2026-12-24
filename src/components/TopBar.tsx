import React from 'react';
import {
  BookOpen,
  Briefcase,
  Database,
  Moon,
  Plus,
  Search,
  Sun,
} from 'lucide-react';
import type { ActiveRoute, PetitionType, ThemeMode } from '../types/precedent';
import { PETITION_LIST } from '../data/petitions';

interface TopBarProps {
  route: ActiveRoute;
  activePetition: PetitionType;
  theme: ThemeMode;
  basketCount: number;
  customCount: number;
  onNavigateHome: () => void;
  onSelectPetition: (type: PetitionType) => void;
  onOpenCommandPalette: () => void;
  onOpenBasket: () => void;
  onToggleTheme: () => void;
  onOpenDataModal: () => void;
  onOpenAddCase: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  route,
  activePetition,
  theme,
  basketCount,
  customCount,
  onNavigateHome,
  onSelectPetition,
  onOpenCommandPalette,
  onOpenBasket,
  onToggleTheme,
  onOpenDataModal,
  onOpenAddCase,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
      <div className="mx-auto flex h-13 max-w-7xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-3 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Mark */}
        <button
          type="button"
          onClick={onNavigateHome}
          className="group flex min-w-0 shrink-0 items-center gap-2 text-left focus:outline-none sm:gap-2.5"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--brand-primary)] transition-colors group-hover:border-[var(--brand-primary)] sm:h-9 sm:w-9">
            <BookOpen className="h-4 w-4 sm:h-4.5 sm:w-4.5" strokeWidth={1.75} />
          </span>
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="flex items-baseline gap-1.5 sm:gap-2">
              <span className="font-editorial text-[15px] font-semibold tracking-tight text-[var(--text-primary)] whitespace-nowrap sm:text-base">
                TM Guidebook
              </span>
              <span className="font-mono text-[10px] font-medium uppercase tracking-widest text-[var(--accent-gold)] whitespace-nowrap">
                Beta
              </span>
            </span>
            <span className="hidden text-[11px] text-[var(--text-secondary)] sm:inline whitespace-nowrap">
              พ.ร.บ.เครื่องหมายการค้า พ.ศ. 2534
            </span>
          </span>
        </button>

        {/* Zone 2: Single-line Primary Nav (Desktop only; mobile uses Thumb-Zone Bottom Nav) */}
        <nav
          aria-label="หมวดคำขอหลัก"
          className="hidden items-center gap-1 lg:flex"
        >
          <button
            type="button"
            onClick={onNavigateHome}
            className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              route === 'home'
                ? 'bg-[var(--bg-subtle)] text-[var(--brand-primary)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]/60 hover:text-[var(--text-primary)]'
            }`}
          >
            หน้าแรก
          </button>
          {PETITION_LIST.map((petition) => {
            const isActive = route === 'petition' && activePetition === petition.id;
            return (
              <button
                key={petition.id}
                type="button"
                onClick={() => onSelectPetition(petition.id)}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[var(--bg-subtle)] text-[var(--brand-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]/60 hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="mr-1.5 font-mono text-xs text-[var(--text-tertiary)] tabular-nums">
                  {petition.code}
                </span>
                {petition.title}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Utilities + Primary CTA */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            aria-label="ค้นหาด่วน"
            title="ค้นหาด่วน (⌘K หรือ /)"
            className="flex h-10 w-10 items-center justify-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] sm:h-9 sm:w-auto sm:px-2.5"
          >
            <Search className="h-4 w-4 shrink-0" />
            <span className="hidden md:inline whitespace-nowrap">ค้นหาด่วน</span>
            <kbd className="hidden rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-tertiary)] md:inline">
              ⌘K
            </kbd>
          </button>

          {/* Desktop Basket Trigger (Mobile accesses Basket in Bottom Tab Bar) */}
          <button
            type="button"
            onClick={onOpenBasket}
            title="ตะกร้ารวบรวมวรรคทอง"
            className="relative hidden h-9 items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] lg:flex"
          >
            <Briefcase className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
            <span className="hidden xl:inline whitespace-nowrap">ตะกร้าอ้างอิง</span>
            <span
              className={`font-mono text-xs tabular-nums ${
                basketCount > 0
                  ? 'font-semibold text-[var(--brand-primary)]'
                  : 'text-[var(--text-tertiary)]'
              }`}
            >
              {basketCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenDataModal}
            aria-label="จัดการข้อมูลในเครื่อง"
            title="จัดการข้อมูลในเครื่องและไฟล์ JSON"
            className="relative flex h-10 w-10 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] sm:h-9 sm:w-9"
          >
            <Database className="h-4 w-4" />
            {customCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent-gold)] px-1 font-mono text-[10px] font-semibold text-white tabular-nums">
                {customCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'สลับเป็นโหมดสว่าง' : 'สลับเป็นโหมดมืด'}
            title={theme === 'dark' ? 'โหมดสว่าง' : 'โหมดมืด'}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] sm:h-9 sm:w-9"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenAddCase}
            aria-label="เพิ่มคำวินิจฉัย"
            className="flex h-10 w-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-[var(--brand-primary)] text-sm font-medium text-white transition-colors hover:bg-[var(--brand-primary-hover)] sm:h-9 sm:w-auto sm:px-3 dark:text-[#0E1116]"
          >
            <Plus className="h-4.5 w-4.5 shrink-0 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">เพิ่มฎีกา</span>
          </button>
        </div>
      </div>
    </header>
  );
};
