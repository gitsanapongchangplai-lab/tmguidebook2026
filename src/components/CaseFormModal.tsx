import React, { useEffect, useState } from 'react';
import { Hash, Plus, X } from 'lucide-react';
import type {
  EnrichedPrecedent,
  OutcomeType,
  PetitionType,
  PrecedentRecord,
} from '../types/precedent';
import { PETITION_LIST, PETITIONS } from '../data/petitions';

interface CaseFormModalProps {
  open: boolean;
  editingItem: EnrichedPrecedent | null;
  defaultPetitionType: PetitionType;
  defaultSectionId?: string;
  onClose: () => void;
  onSave: (record: PrecedentRecord) => void;
}

export const CaseFormModal: React.FC<CaseFormModalProps> = ({
  open,
  editingItem,
  defaultPetitionType,
  defaultSectionId,
  onClose,
  onSave,
}) => {
  const [petitionType, setPetitionType] = useState<PetitionType>(defaultPetitionType);
  const [sectionIds, setSectionIds] = useState<string[]>([]);
  const [outcome, setOutcome] = useState<OutcomeType>('positive');
  const [outcomeTag, setOutcomeTag] = useState('');
  const [caseNumber, setCaseNumber] = useState('');
  const [year, setYear] = useState('');
  const [markName, setMarkName] = useState('');
  const [issueSummary, setIssueSummary] = useState('');
  const [goldenQuote, setGoldenQuote] = useState('');
  const [sourceTitle, setSourceTitle] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [keywords, setKeywords] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [niceClassesText, setNiceClassesText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingItem) {
      setPetitionType(editingItem.petitionType);
      setSectionIds([...editingItem.sectionIds]);
      setOutcome(editingItem.outcome);
      setOutcomeTag(editingItem.outcomeTag || '');
      setCaseNumber(editingItem.caseNumber);
      setYear(editingItem.year);
      setMarkName(editingItem.markName);
      setIssueSummary(editingItem.issueSummary);
      setGoldenQuote(editingItem.goldenQuote);
      setSourceTitle(editingItem.sourceTitle);
      setSourceUrl(editingItem.sourceUrl);
      setKeywords([...editingItem.keywords]);
      setNiceClassesText(
        editingItem.extractedNiceClasses.length > 0
          ? editingItem.extractedNiceClasses.join(', ')
          : ''
      );
    } else {
      const cfg = PETITIONS[defaultPetitionType];
      setPetitionType(defaultPetitionType);
      setSectionIds(
        defaultSectionId && defaultSectionId !== 'all'
          ? [defaultSectionId]
          : [cfg.groups[0].subsections[0].id]
      );
      setOutcome('positive');
      setOutcomeTag(cfg.positiveTag);
      setCaseNumber('');
      setYear('2568');
      setMarkName('');
      setIssueSummary('');
      setGoldenQuote('');
      setSourceTitle('');
      setSourceUrl('');
      setKeywords([]);
      setNiceClassesText('');
    }
    setTagInput('');
  }, [open, editingItem, defaultPetitionType, defaultSectionId]);

  if (!open) return null;

  const currentPetition = PETITIONS[petitionType];

  const handlePetitionChange = (nextType: PetitionType) => {
    setPetitionType(nextType);
    const nextCfg = PETITIONS[nextType];
    const validIds = new Set(
      nextCfg.groups.flatMap((g) => g.subsections.map((s) => s.id))
    );
    const kept = sectionIds.filter((id) => validIds.has(id));
    setSectionIds(kept.length > 0 ? kept : [nextCfg.groups[0].subsections[0].id]);
    setOutcomeTag(outcome === 'positive' ? nextCfg.positiveTag : nextCfg.negativeTag);
  };

  const handleOutcomeChange = (nextOutcome: OutcomeType) => {
    setOutcome(nextOutcome);
    setOutcomeTag(
      nextOutcome === 'positive'
        ? currentPetition.positiveTag
        : currentPetition.negativeTag
    );
  };

  const toggleSection = (secId: string) => {
    setSectionIds((prev) =>
      prev.includes(secId) ? prev.filter((id) => id !== secId) : [...prev, secId]
    );
  };

  const handleAddTagChip = () => {
    const parts = tagInput
      .split(',')
      .map((s) => s.trim().replace(/^#+/, ''))
      .filter(Boolean);
    if (parts.length === 0) return;
    setKeywords((prev) => Array.from(new Set([...prev, ...parts])));
    setTagInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (sectionIds.length === 0) {
      setError('กรุณาเลือกอย่างน้อย 1 มาตราย่อย');
      return;
    }
    if (!caseNumber.trim() || !markName.trim() || !goldenQuote.trim()) {
      setError('กรุณากรอกเลขที่คำวินิจฉัย ชื่อเครื่องหมาย และวรรคทองให้ครบถ้วน');
      return;
    }
    if (/drive\.google\.com|docs\.google\.com/i.test(sourceUrl)) {
      setError('ไม่อนุญาตให้บันทึกลิงก์ Google Drive ส่วนตัว กรุณาใช้ลิงก์สาธารณะของหน่วยงานหรือเว้นว่างไว้');
      return;
    }

    const parsedNiceClasses = Array.from(
      new Set(
        niceClassesText
          .split(/[,\s]+/)
          .map((n) => Number(n.trim()))
          .filter((n) => Number.isInteger(n) && n >= 1 && n <= 45)
      )
    ).sort((a, b) => a - b);

    const pendingTags = tagInput
      .split(',')
      .map((s) => s.trim().replace(/^#+/, ''))
      .filter(Boolean);

    const record: PrecedentRecord = {
      id: editingItem ? editingItem.id : `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      petitionType,
      sectionIds,
      caseNumber: caseNumber.trim(),
      year: year.trim(),
      outcome,
      outcomeTag:
        outcomeTag.trim() ||
        (outcome === 'positive'
          ? currentPetition.positiveTag
          : currentPetition.negativeTag),
      markName: markName.trim(),
      issueSummary: issueSummary.trim(),
      goldenQuote: goldenQuote.trim(),
      sourceTitle: sourceTitle.trim(),
      sourceUrl: sourceUrl.trim(),
      keywords: Array.from(new Set([...keywords, ...pendingTags])),
      niceClasses: parsedNiceClasses,
      isBuiltIn: false,
      updatedAt: new Date().toISOString(),
    };

    onSave(record);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={editingItem ? 'แก้ไขคำวินิจฉัย' : 'เพิ่มคำวินิจฉัยใหม่'}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border-t border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl sm:max-h-[90vh] sm:rounded-xl sm:border"
      >
        <div className="flex justify-center pt-2.5 pb-0.5 sm:hidden">
          <span className="h-1 w-10 rounded-full bg-[var(--border-strong)]" />
        </div>
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-4 py-3.5 sm:px-6 sm:py-4">
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
              {editingItem ? 'แก้ไขคำวินิจฉัย (บันทึกในเครื่อง)' : 'เพิ่มคำวินิจฉัยใหม่ (บันทึกในเครื่อง)'}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              การแก้ไขจะเก็บไว้ในเบราว์เซอร์ของคุณเท่านั้น และสามารถส่งออกเป็น JSON ได้
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-[var(--text-tertiary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="thin-scroll flex-1 space-y-4 overflow-y-auto p-6">
          {error && (
            <div className="rounded-md border border-[var(--status-negative)]/30 bg-[var(--status-negative-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--status-negative)]">
              {error}
            </div>
          )}

          {/* Petition Type & Outcome */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                หมวดคำขอ
              </label>
              <select
                value={petitionType}
                onChange={(e) => handlePetitionChange(e.target.value as PetitionType)}
                className="w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
              >
                {PETITION_LIST.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} {p.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                ผลคำวินิจฉัย
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleOutcomeChange('positive')}
                  className={`rounded-md border px-2.5 py-2 text-xs font-semibold transition-colors ${
                    outcome === 'positive'
                      ? 'border-[var(--status-positive)] bg-[var(--status-positive-bg)] text-[var(--status-positive)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-secondary)]'
                  }`}
                >
                  {currentPetition.positiveTag}
                </button>
                <button
                  type="button"
                  onClick={() => handleOutcomeChange('negative')}
                  className={`rounded-md border px-2.5 py-2 text-xs font-semibold transition-colors ${
                    outcome === 'negative'
                      ? 'border-[var(--status-negative)] bg-[var(--status-negative-bg)] text-[var(--status-negative)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-secondary)]'
                  }`}
                >
                  {currentPetition.negativeTag}
                </button>
              </div>
            </div>
          </div>

          {/* Subsections multi-select */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              มาตราที่เกี่ยวข้อง (เลือกได้มากกว่า 1 มาตรา) *
            </label>
            <div className="thin-scroll max-h-36 space-y-2 overflow-y-auto rounded-md border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3">
              {currentPetition.groups.map((g) => (
                <div key={g.id}>
                  <div className="mb-1 text-[11px] font-semibold text-[var(--text-tertiary)]">
                    {g.title}
                  </div>
                  <div className="grid gap-1 sm:grid-cols-2">
                    {g.subsections.map((sub) => (
                      <label
                        key={sub.id}
                        className="flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 text-xs text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                      >
                        <input
                          type="checkbox"
                          checked={sectionIds.includes(sub.id)}
                          onChange={() => toggleSection(sub.id)}
                          className="accent-[var(--brand-primary)]"
                        />
                        <span className="truncate">{sub.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Case Number & Year */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                เลขที่คำพิพากษา / คำวินิจฉัย *
              </label>
              <input
                type="text"
                value={caseNumber}
                onChange={(e) => setCaseNumber(e.target.value)}
                placeholder="เช่น คำพิพากษาศาลฎีกาที่ 1234/2567"
                className="w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                ปี พ.ศ.
              </label>
              <input
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="2568"
                className="w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-2 font-mono text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
              />
            </div>
          </div>

          {/* Mark Name & Nice Classes */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                ชื่อเครื่องหมาย / คำพิพาท *
              </label>
              <input
                type="text"
                value={markName}
                onChange={(e) => setMarkName(e.target.value)}
                placeholder='เช่น คำว่า "AURA PURE" กับสินค้าจำพวก 3'
                className="w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                จำพวกสินค้า (1–45)
              </label>
              <input
                type="text"
                value={niceClassesText}
                onChange={(e) => setNiceClassesText(e.target.value)}
                placeholder="เช่น 3, 35"
                className="w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-2 font-mono text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
              />
            </div>
          </div>

          {/* Issue Summary */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              สรุปประเด็นสำคัญ
            </label>
            <textarea
              rows={2}
              value={issueSummary}
              onChange={(e) => setIssueSummary(e.target.value)}
              placeholder="สรุปเหตุผลหลักที่ศาลหรือคณะกรรมการฯ วินิจฉัย..."
              className="w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
            />
          </div>

          {/* Golden Quote */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              วรรคทองอ้างอิง (Golden Quote) *
            </label>
            <textarea
              rows={4}
              value={goldenQuote}
              onChange={(e) => setGoldenQuote(e.target.value)}
              placeholder="คัดลอกถ้อยคำหลักที่ใช้ยกขึ้นอ้างอิงในคำขอ..."
              className="w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-2 text-sm leading-relaxed text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
            />
          </div>

          {/* Source Title & Optional Public URL */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                ชื่อแหล่งอ้างอิง
              </label>
              <input
                type="text"
                value={sourceTitle}
                onChange={(e) => setSourceTitle(e.target.value)}
                placeholder="เช่น กองกฎหมาย กรมทรัพย์สินทางปัญญา"
                className="w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                ลิงก์ต้นฉบับสาธารณะ (ไม่บังคับ)
              </label>
              <input
                type="url"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://www.ipthailand.go.th/..."
                className="w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
              />
            </div>
          </div>

          {/* Keywords / Hashtags */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              แฮชแท็กคำสำคัญ
            </label>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {keywords.map((kw) => (
                <span
                  key={kw}
                  className="inline-flex items-center gap-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-0.5 text-xs text-[var(--text-primary)]"
                >
                  <Hash className="h-2.5 w-2.5 opacity-60" />
                  <span>{kw}</span>
                  <button
                    type="button"
                    onClick={() => setKeywords((prev) => prev.filter((k) => k !== kw))}
                    className="text-[var(--text-tertiary)] hover:text-[var(--status-negative)]"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTagChip();
                  }
                }}
                placeholder="พิมพ์คำสำคัญแล้วกด Enter (คั่นหลายคำด้วยเครื่องหมาย ,)"
                className="flex-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddTagChip}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>เพิ่มแท็ก</span>
              </button>
            </div>
          </div>

          <div className="pb-safe flex items-center justify-end gap-2 border-t border-[var(--border-hairline)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] flex-1 rounded-md border border-[var(--border-hairline)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] sm:min-h-0 sm:flex-none"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="min-h-[44px] flex-1 rounded-md bg-[var(--brand-primary)] px-5 py-2 text-sm font-medium text-white hover:bg-[var(--brand-primary-hover)] sm:min-h-0 sm:flex-none dark:text-[#0E1116]"
            >
              บันทึกคำวินิจฉัย
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
