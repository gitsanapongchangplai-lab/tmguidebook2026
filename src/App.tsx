import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, FlaskConical, Info, XCircle } from 'lucide-react';
import rawBuiltInPrecedents from './data/precedents.json';
import { BETA_PROJECT_INFO, PETITIONS, STORAGE_KEYS } from './data/petitions';
import type {
  ActiveRoute,
  EnrichedPrecedent,
  FilterState,
  PetitionType,
  PrecedentRecord,
  ThemeMode,
  ToastItem,
  ViewMode,
} from './types/precedent';
import {
  DEFAULT_FILTERS,
  enrichPrecedent,
  formatSingleCitation,
  getSafeExternalUrl,
} from './utils/precedentUtils';
import { TopBar } from './components/TopBar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { HomeView } from './components/HomeView';
import { SectionExplorerView } from './components/SectionExplorerView';
import { SearchResultsView } from './components/SearchResultsView';
import { CommandPalette } from './components/CommandPalette';
import { CitationBasketDrawer } from './components/CitationBasketDrawer';
import { CaseFormModal } from './components/CaseFormModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { LocalDataModal } from './components/LocalDataModal';

const BUILT_IN_PRECEDENTS = rawBuiltInPrecedents as PrecedentRecord[];

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocalJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const el = document.createElement('textarea');
    el.value = text;
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

export default function App() {
  // Theme state synced with <html class="dark">
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
      return 'dark';
    }
    return 'light';
  });

  // Navigation & workspace state
  const [route, setRoute] = useState<ActiveRoute>('home');
  const [activePetition, setActivePetition] = useState<PetitionType>('appeal');
  const [activeSectionId, setActiveSectionId] = useState<string>('s7_1');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  // User-local persistence (100% static browser localStorage — no Firebase)
  const [customCases, setCustomCases] = useState<Record<string, PrecedentRecord>>(() => {
    const saved = readLocalJson<Record<string, PrecedentRecord> | PrecedentRecord[]>(
      STORAGE_KEYS.CUSTOM_CASES,
      {}
    );
    if (Array.isArray(saved)) {
      const map: Record<string, PrecedentRecord> = {};
      for (const item of saved) {
        if (item && item.id) map[item.id] = item;
      }
      return map;
    }
    return saved && typeof saved === 'object' ? saved : {};
  });

  const [deletedIds, setDeletedIds] = useState<string[]>(() =>
    readLocalJson<string[]>(STORAGE_KEYS.DELETED_IDS, [])
  );

  const [starredIds, setStarredIds] = useState<string[]>(() =>
    readLocalJson<string[]>(STORAGE_KEYS.STARRED_IDS, [])
  );

  const [basketIds, setBasketIds] = useState<string[]>(() =>
    readLocalJson<string[]>(STORAGE_KEYS.BASKET_IDS, [])
  );

  // Overlays & Modals
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [basketOpen, setBasketOpen] = useState(false);
  const [dataModalOpen, setDataModalOpen] = useState(false);
  const [caseModalOpen, setCaseModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<EnrichedPrecedent | null>(null);
  const [caseModalDefaultPetition, setCaseModalDefaultPetition] = useState<PetitionType>('appeal');
  const [caseModalDefaultSection, setCaseModalDefaultSection] = useState<string | undefined>('s7_1');
  const [deletingItem, setDeletingItem] = useState<EnrichedPrecedent | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Apply theme to root element
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Persist user-local collections
  useEffect(() => writeLocalJson(STORAGE_KEYS.CUSTOM_CASES, customCases), [customCases]);
  useEffect(() => writeLocalJson(STORAGE_KEYS.DELETED_IDS, deletedIds), [deletedIds]);
  useEffect(() => writeLocalJson(STORAGE_KEYS.STARRED_IDS, starredIds), [starredIds]);
  useEffect(() => writeLocalJson(STORAGE_KEYS.BASKET_IDS, basketIds), [basketIds]);

  // Global keyboard shortcuts (Cmd/Ctrl+K or /)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
        return;
      }
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const tag = (document.activeElement?.tagName || '').toLowerCase();
        const isTyping =
          tag === 'input' ||
          tag === 'textarea' ||
          tag === 'select' ||
          (document.activeElement as HTMLElement | null)?.isContentEditable;
        if (!isTyping && !caseModalOpen && !dataModalOpen && !deletingItem) {
          e.preventDefault();
          setPaletteOpen(true);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [caseModalOpen, dataModalOpen, deletingItem]);

  const pushToast = useCallback((message: string, tone: ToastItem['tone'] = 'default') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  }, []);

  // Merge built-in static 864 records + local custom/edited overrides - local deleted IDs
  const allPrecedents = useMemo<EnrichedPrecedent[]>(() => {
    const deletedSet = new Set(deletedIds);
    const mergedMap = new Map<string, PrecedentRecord>();

    for (const item of BUILT_IN_PRECEDENTS) {
      if (!deletedSet.has(item.id)) {
        mergedMap.set(item.id, item);
      }
    }
    for (const [id, item] of Object.entries(customCases)) {
      if (!deletedSet.has(id)) {
        mergedMap.set(id, item);
      }
    }

    return Array.from(mergedMap.values()).map(enrichPrecedent);
  }, [customCases, deletedIds]);

  const precedentMap = useMemo(() => {
    const map = new Map<string, EnrichedPrecedent>();
    for (const item of allPrecedents) map.set(item.id, item);
    return map;
  }, [allPrecedents]);

  const starredSet = useMemo(() => new Set(starredIds), [starredIds]);
  const basketSet = useMemo(() => new Set(basketIds), [basketIds]);

  const basketItems = useMemo(
    () =>
      basketIds
        .map((id) => precedentMap.get(id))
        .filter((x): x is EnrichedPrecedent => Boolean(x)),
    [basketIds, precedentMap]
  );

  // Navigation Handlers
  const handleSelectPetition = useCallback((type: PetitionType) => {
    setActivePetition(type);
    const firstSub = PETITIONS[type].groups[0].subsections[0].id;
    setActiveSectionId(firstSub);
    setFilters(DEFAULT_FILTERS);
    setRoute('petition');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleJumpSection = useCallback((type: PetitionType, sectionId: string) => {
    setActivePetition(type);
    setActiveSectionId(sectionId);
    setFilters(DEFAULT_FILTERS);
    setRoute('petition');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleJumpToPrecedent = useCallback((item: EnrichedPrecedent) => {
    const targetSection = item.sectionIds[0] || 'all';
    setActivePetition(item.petitionType);
    setActiveSectionId(targetSection);
    setFilters(DEFAULT_FILTERS);
    setViewMode('list');
    setRoute('petition');
    setHighlightedId(item.id);

    window.setTimeout(() => {
      const el = document.getElementById(`precedent-${item.id}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 120);

    window.setTimeout(() => {
      setHighlightedId((curr) => (curr === item.id ? null : curr));
    }, 2400);
  }, []);

  const handleRunSearch = useCallback((query: string) => {
    setSearchQuery(query);
    setFilters(DEFAULT_FILTERS);
    setRoute('search');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenStarredSearch = useCallback(() => {
    setSearchQuery('');
    setFilters({ ...DEFAULT_FILTERS, starredOnly: true });
    setRoute('search');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleUpdateFilters = useCallback((next: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...next }));
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  // Precedent Interaction Handlers
  const handleToggleStar = useCallback(
    (id: string) => {
      setStarredIds((prev) => {
        const exists = prev.includes(id);
        pushToast(exists ? 'นำออกจากรายการติดดาวแล้ว' : 'ติดดาวคำวินิจฉัยไว้ในเครื่องแล้ว', 'success');
        return exists ? prev.filter((x) => x !== id) : [...prev, id];
      });
    },
    [pushToast]
  );

  const handleToggleBasket = useCallback(
    (id: string) => {
      setBasketIds((prev) => {
        const exists = prev.includes(id);
        pushToast(
          exists ? 'นำออกจากตะกร้าวรรคทองแล้ว' : 'เพิ่มลงตะกร้าวรรคทองแล้ว',
          'success'
        );
        return exists ? prev.filter((x) => x !== id) : [...prev, id];
      });
    },
    [pushToast]
  );

  const handleMoveBasketItem = useCallback((index: number, direction: -1 | 1) => {
    setBasketIds((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  }, []);

  const handleCopyQuote = useCallback(
    async (item: EnrichedPrecedent) => {
      const ok = await copyTextToClipboard(formatSingleCitation(item));
      if (ok) {
        pushToast('คัดลอกวรรคทองพร้อมเลขคำวินิจฉัยแล้ว', 'success');
      } else {
        pushToast('ไม่สามารถคัดลอกอัตโนมัติได้ กรุณาลองใหม่อีกครั้ง', 'error');
      }
    },
    [pushToast]
  );

  const handleCopyBasketAll = useCallback(
    async (text: string, count: number) => {
      const ok = await copyTextToClipboard(text);
      if (ok) {
        pushToast(`คัดลอกชุดอ้างอิงทั้งหมด ${count} เรื่องเรียบร้อยแล้ว`, 'success');
      } else {
        pushToast('ไม่สามารถคัดลอกเข้าคลิปบอร์ดได้', 'error');
      }
    },
    [pushToast]
  );

  // Inline Hashtag Mutations (preserve scroll position!)
  const handleAddTag = useCallback(
    (id: string, tag: string) => {
      const existing = precedentMap.get(id);
      if (!existing) return;
      if (existing.keywords.includes(tag)) {
        pushToast(`มีแท็ก #${tag} อยู่แล้ว`, 'default');
        return;
      }
      const updated: PrecedentRecord = {
        id: existing.id,
        petitionType: existing.petitionType,
        sectionIds: existing.sectionIds,
        caseNumber: existing.caseNumber,
        year: existing.year,
        outcome: existing.outcome,
        outcomeTag: existing.outcomeTag,
        markName: existing.markName,
        issueSummary: existing.issueSummary,
        goldenQuote: existing.goldenQuote,
        sourceTitle: existing.sourceTitle,
        sourceUrl: existing.sourceUrl,
        keywords: [...existing.keywords, tag],
        niceClasses: existing.niceClasses,
        isBuiltIn: false,
        updatedAt: new Date().toISOString(),
      };
      setCustomCases((prev) => ({ ...prev, [id]: updated }));
      pushToast(`เพิ่มแท็ก #${tag} แล้ว`, 'success');
    },
    [precedentMap, pushToast]
  );

  const handleRemoveTag = useCallback(
    (id: string, tag: string) => {
      const existing = precedentMap.get(id);
      if (!existing) return;
      const updated: PrecedentRecord = {
        id: existing.id,
        petitionType: existing.petitionType,
        sectionIds: existing.sectionIds,
        caseNumber: existing.caseNumber,
        year: existing.year,
        outcome: existing.outcome,
        outcomeTag: existing.outcomeTag,
        markName: existing.markName,
        issueSummary: existing.issueSummary,
        goldenQuote: existing.goldenQuote,
        sourceTitle: existing.sourceTitle,
        sourceUrl: existing.sourceUrl,
        keywords: existing.keywords.filter((k) => k !== tag),
        niceClasses: existing.niceClasses,
        isBuiltIn: false,
        updatedAt: new Date().toISOString(),
      };
      setCustomCases((prev) => ({ ...prev, [id]: updated }));
      pushToast(`ลบแท็ก #${tag} แล้ว`, 'default');
    },
    [precedentMap, pushToast]
  );

  // Local CRUD Handlers
  const handleSaveCase = useCallback(
    (record: PrecedentRecord) => {
      setCustomCases((prev) => ({ ...prev, [record.id]: record }));
      setDeletedIds((prev) => prev.filter((id) => id !== record.id));
      pushToast('บันทึกคำวินิจฉัยไว้ในเบราว์เซอร์เรียบร้อยแล้ว', 'success');
    },
    [pushToast]
  );

  const handleConfirmDelete = useCallback(
    (item: EnrichedPrecedent) => {
      const isBuiltInSource = BUILT_IN_PRECEDENTS.some((b) => b.id === item.id);
      if (isBuiltInSource) {
        setDeletedIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
      }
      setCustomCases((prev) => {
        if (!(item.id in prev)) return prev;
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
      setBasketIds((prev) => prev.filter((id) => id !== item.id));
      pushToast('ลบคำวินิจฉัยออกจากรายการในเครื่องแล้ว', 'default');
    },
    [pushToast]
  );

  // Local JSON Backup & Restore
  const handleExportJson = useCallback(() => {
    const payload = {
      exportedAt: new Date().toISOString(),
      version: 'static-beta-v2',
      customCases: Object.values(customCases),
      deletedIds,
      starredIds,
      basketIds,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tm-guidebook-local-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('ส่งออกไฟล์สำรอง JSON เรียบร้อยแล้ว', 'success');
  }, [customCases, deletedIds, starredIds, basketIds, pushToast]);

  const handleImportJson = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        let importedCases = 0;

        if (Array.isArray(parsed)) {
          // Support importing an array of PrecedentRecord objects directly
          const nextMap: Record<string, PrecedentRecord> = { ...customCases };
          for (const raw of parsed) {
            if (raw && raw.id && raw.caseNumber && raw.goldenQuote) {
              nextMap[String(raw.id)] = {
                ...raw,
                sourceUrl: getSafeExternalUrl(raw.sourceUrl),
                isBuiltIn: false,
              };
              importedCases++;
            }
          }
          setCustomCases(nextMap);
          pushToast(`นำเข้าคำวินิจฉัย ${importedCases} รายการเรียบร้อยแล้ว`, 'success');
          return;
        }

        if (parsed && typeof parsed === 'object') {
          if (Array.isArray(parsed.customCases)) {
            const nextMap: Record<string, PrecedentRecord> = { ...customCases };
            for (const raw of parsed.customCases) {
              if (raw && raw.id && raw.caseNumber && raw.goldenQuote) {
                nextMap[String(raw.id)] = {
                  ...raw,
                  sourceUrl: getSafeExternalUrl(raw.sourceUrl),
                  isBuiltIn: false,
                };
                importedCases++;
              }
            }
            setCustomCases(nextMap);
          }
          if (Array.isArray(parsed.deletedIds)) {
            setDeletedIds(parsed.deletedIds.map(String));
          }
          if (Array.isArray(parsed.starredIds)) {
            setStarredIds(Array.from(new Set([...starredIds, ...parsed.starredIds.map(String)])));
          }
          if (Array.isArray(parsed.basketIds)) {
            setBasketIds(Array.from(new Set([...basketIds, ...parsed.basketIds.map(String)])));
          }
          pushToast(`นำเข้าข้อมูลสำรองสำเร็จ (${importedCases} รายการที่แก้ไข/เพิ่มเอง)`, 'success');
          return;
        }

        pushToast('รูปแบบไฟล์ JSON ไม่ถูกต้อง', 'error');
      } catch {
        pushToast('ไม่สามารถอ่านไฟล์ JSON ได้ กรุณาตรวจสอบไฟล์อีกครั้ง', 'error');
      }
    },
    [customCases, starredIds, basketIds, pushToast]
  );

  const handleRestoreDeletedBuiltIns = useCallback(() => {
    setDeletedIds([]);
    pushToast('กู้คืนคำวินิจฉัยมาตรฐานที่ซ่อนไว้ครบแล้ว', 'success');
  }, [pushToast]);

  const handleResetAllLocalData = useCallback(() => {
    setCustomCases({});
    setDeletedIds([]);
    pushToast('รีเซ็ตกลับเป็นฐานข้อมูลมาตรฐาน 864 เรื่องเรียบร้อยแล้ว', 'success');
  }, [pushToast]);

  const customCount = Object.keys(customCases).length;
  const deletedBuiltInCount = deletedIds.filter((id) =>
    BUILT_IN_PRECEDENTS.some((b) => b.id === id)
  ).length;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-page)] text-[var(--text-primary)]">
      <TopBar
        route={route}
        activePetition={activePetition}
        theme={theme}
        basketCount={basketItems.length}
        customCount={customCount}
        onNavigateHome={() => {
          setRoute('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectPetition={handleSelectPetition}
        onOpenCommandPalette={() => setPaletteOpen(true)}
        onOpenBasket={() => setBasketOpen(true)}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onOpenDataModal={() => setDataModalOpen(true)}
        onOpenAddCase={() => {
          setEditingItem(null);
          setCaseModalDefaultPetition(route === 'petition' ? activePetition : 'appeal');
          setCaseModalDefaultSection(
            route === 'petition' && activeSectionId !== 'all' ? activeSectionId : undefined
          );
          setCaseModalOpen(true);
        }}
      />

      {/* Main Content Viewport */}
      <div className="flex-1">
        {route === 'home' && (
          <HomeView
            precedents={allPrecedents}
            starredCount={starredIds.length}
            onSelectPetition={handleSelectPetition}
            onRunSearch={handleRunSearch}
            onOpenStarredSearch={handleOpenStarredSearch}
            onOpenCommandPalette={() => setPaletteOpen(true)}
          />
        )}

        {route === 'petition' && (
          <SectionExplorerView
            petitionType={activePetition}
            activeSectionId={activeSectionId}
            allPrecedents={allPrecedents}
            filters={filters}
            viewMode={viewMode}
            starredSet={starredSet}
            basketSet={basketSet}
            highlightedId={highlightedId}
            onSelectSection={(sid) => {
              setActiveSectionId(sid);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onChangeFilters={handleUpdateFilters}
            onResetFilters={handleResetFilters}
            onChangeViewMode={setViewMode}
            onToggleStar={handleToggleStar}
            onToggleBasket={handleToggleBasket}
            onCopyQuote={handleCopyQuote}
            onJumpSection={handleJumpSection}
            onSearchTag={handleRunSearch}
            onAddTag={handleAddTag}
            onRemoveTag={handleRemoveTag}
            onEditCase={(item) => {
              setEditingItem(item);
              setCaseModalOpen(true);
            }}
            onDeleteCase={(item) => setDeletingItem(item)}
            onOpenAddCaseForSection={(pType, secId) => {
              setEditingItem(null);
              setCaseModalDefaultPetition(pType);
              setCaseModalDefaultSection(secId);
              setCaseModalOpen(true);
            }}
          />
        )}

        {route === 'search' && (
          <SearchResultsView
            query={searchQuery}
            allPrecedents={allPrecedents}
            filters={filters}
            viewMode={viewMode}
            starredSet={starredSet}
            basketSet={basketSet}
            highlightedId={highlightedId}
            onChangeQuery={setSearchQuery}
            onChangeFilters={handleUpdateFilters}
            onResetFilters={handleResetFilters}
            onChangeViewMode={setViewMode}
            onToggleStar={handleToggleStar}
            onToggleBasket={handleToggleBasket}
            onCopyQuote={handleCopyQuote}
            onJumpSection={handleJumpSection}
            onSearchTag={handleRunSearch}
            onAddTag={handleAddTag}
            onRemoveTag={handleRemoveTag}
            onEditCase={(item) => {
              setEditingItem(item);
              setCaseModalOpen(true);
            }}
            onDeleteCase={(item) => setDeletingItem(item)}
          />
        )}
      </div>

      {/* Editorial Footer with Personal Beta Project Framing */}
      <footer className="mt-10 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] pb-[calc(4.75rem+env(safe-area-inset-bottom,0px))] lg:mt-12 lg:pb-0">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 px-4 py-6 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-start gap-2 sm:items-center">
            <FlaskConical className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-gold)] sm:mt-0" />
            <span>{BETA_PROJECT_INFO.shortFooter}</span>
          </div>
          <div className="shrink-0 font-mono text-[11px] text-[var(--text-tertiary)] tabular-nums">
            Static Public Build · {allPrecedents.length} Precedents · Local Storage Only
          </div>
        </div>
      </footer>

      {/* One-Handed Mobile Bottom Navigation Bar */}
      <MobileBottomNav
        route={route}
        activePetition={activePetition}
        basketCount={basketItems.length}
        basketOpen={basketOpen}
        onNavigateHome={() => {
          setBasketOpen(false);
          setRoute('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectPetition={(type) => {
          setBasketOpen(false);
          handleSelectPetition(type);
        }}
        onOpenBasket={() => setBasketOpen((prev) => !prev)}
      />

      {/* Overlays & Modals */}
      <CommandPalette
        open={paletteOpen}
        precedents={allPrecedents}
        onClose={() => setPaletteOpen(false)}
        onSelectSection={handleJumpSection}
        onSelectPrecedent={handleJumpToPrecedent}
        onSubmitFullSearch={handleRunSearch}
      />

      <CitationBasketDrawer
        open={basketOpen}
        items={basketItems}
        onClose={() => setBasketOpen(false)}
        onMoveItem={handleMoveBasketItem}
        onRemoveItem={(id) => setBasketIds((prev) => prev.filter((x) => x !== id))}
        onClearBasket={() => {
          setBasketIds([]);
          pushToast('ล้างรายการในตะกร้าวรรคทองแล้ว', 'default');
        }}
        onCopyAll={handleCopyBasketAll}
        onJumpToPrecedent={handleJumpToPrecedent}
      />

      <CaseFormModal
        open={caseModalOpen}
        editingItem={editingItem}
        defaultPetitionType={caseModalDefaultPetition}
        defaultSectionId={caseModalDefaultSection}
        onClose={() => setCaseModalOpen(false)}
        onSave={handleSaveCase}
      />

      <DeleteConfirmModal
        item={deletingItem}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
      />

      <LocalDataModal
        open={dataModalOpen}
        builtInCount={BUILT_IN_PRECEDENTS.length}
        activeCount={allPrecedents.length}
        customCount={customCount}
        deletedBuiltInCount={deletedBuiltInCount}
        starredCount={starredIds.length}
        basketCount={basketItems.length}
        onClose={() => setDataModalOpen(false)}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onRestoreDeletedBuiltIns={handleRestoreDeletedBuiltIns}
        onResetAllLocalData={handleResetAllLocalData}
      />

      {/* Toast Notifications (Positioned cleanly above Mobile Bottom Nav) */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))] z-50 flex flex-col gap-2 sm:inset-x-auto sm:right-4 lg:bottom-4"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs font-medium text-[var(--text-primary)] shadow-lg"
          >
            {t.tone === 'success' && (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--status-positive)]" />
            )}
            {t.tone === 'error' && (
              <XCircle className="h-4 w-4 shrink-0 text-[var(--status-negative)]" />
            )}
            {t.tone === 'default' && (
              <Info className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
            )}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
