import React, { useRef } from 'react';
import {
  Database,
  Download,
  HardDrive,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

interface LocalDataModalProps {
  open: boolean;
  builtInCount: number;
  activeCount: number;
  customCount: number;
  deletedBuiltInCount: number;
  starredCount: number;
  basketCount: number;
  onClose: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onRestoreDeletedBuiltIns: () => void;
  onResetAllLocalData: () => void;
}

export const LocalDataModal: React.FC<LocalDataModalProps> = ({
  open,
  builtInCount,
  activeCount,
  customCount,
  deletedBuiltInCount,
  starredCount,
  basketCount,
  onClose,
  onExportJson,
  onImportJson,
  onRestoreDeletedBuiltIns,
  onResetAllLocalData,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportJson(file);
    }
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="จัดการข้อมูลในเครื่องและไฟล์ JSON"
        onClick={(e) => e.stopPropagation()}
        className="pb-safe max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl border-t border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl sm:rounded-xl sm:border"
      >
        <div className="flex justify-center pt-2.5 pb-0.5 sm:hidden">
          <span className="h-1 w-10 rounded-full bg-[var(--border-strong)]" />
        </div>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-3.5 sm:px-6 sm:py-4">
          <div className="flex items-center gap-2.5">
            <Database className="h-5 w-5 text-[var(--brand-primary)]" />
            <div>
              <h2 className="font-editorial text-lg font-semibold text-[var(--text-primary)]">
                จัดการข้อมูลในเครื่อง (Static Mode)
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                ทำงานแบบออฟไลน์เต็มรูปแบบ ไม่เชื่อมต่อฐานข้อมูลภายนอก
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

        <div className="space-y-5 p-6">
          {/* Static Mode Explanation */}
          <div className="flex items-start gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
            <div>
              เวอร์ชันสาธารณะนี้โหลดฐานข้อมูลมาตรฐาน <strong className="font-semibold text-[var(--text-primary)]">{builtInCount} เรื่อง</strong> จากในตัวเว็บไซต์โดยตรง รายการติดดาว ตะกร้าวรรคทอง และการแก้ไขเพิ่มเติมทั้งหมดจะถูกจัดเก็บใน <code className="font-mono text-[11px]">localStorage</code> บนเบราว์เซอร์ของคุณเท่านั้น
            </div>
          </div>

          {/* Local Stats Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3 text-center">
              <div className="font-mono text-lg font-semibold text-[var(--text-primary)] tabular-nums">
                {activeCount}
              </div>
              <div className="text-[11px] text-[var(--text-tertiary)]">ทั้งหมดที่แสดง</div>
            </div>
            <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3 text-center">
              <div className="font-mono text-lg font-semibold text-[var(--accent-gold)] tabular-nums">
                {customCount}
              </div>
              <div className="text-[11px] text-[var(--text-tertiary)]">เพิ่ม/แก้ไขเอง</div>
            </div>
            <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3 text-center">
              <div className="font-mono text-lg font-semibold text-[var(--brand-primary)] tabular-nums">
                {starredCount}
              </div>
              <div className="text-[11px] text-[var(--text-tertiary)]">ติดดาวไว้</div>
            </div>
            <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3 text-center">
              <div className="font-mono text-lg font-semibold text-[var(--text-primary)] tabular-nums">
                {basketCount}
              </div>
              <div className="text-[11px] text-[var(--text-tertiary)]">ในตะกร้าอ้างอิง</div>
            </div>
          </div>

          {/* JSON Export / Import */}
          <div className="space-y-2.5 border-t border-[var(--border-hairline)] pt-4">
            <div className="text-xs font-semibold text-[var(--text-primary)]">
              สำรองและโอนย้ายข้อมูลด้วยไฟล์ JSON
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={onExportJson}
                className="flex items-center justify-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-page)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]"
              >
                <Download className="h-4 w-4" />
                <span>ส่งออกไฟล์ JSON</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-page)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]"
              >
                <Upload className="h-4 w-4" />
                <span>นำเข้าไฟล์ JSON</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          {/* Restore / Reset Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-4 text-xs">
            {deletedBuiltInCount > 0 ? (
              <button
                type="button"
                onClick={onRestoreDeletedBuiltIns}
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] px-3 py-1.5 font-medium text-[var(--brand-primary)] hover:bg-[var(--bg-subtle)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>กู้คืนรายการมาตรฐานที่ลบไว้ ({deletedBuiltInCount})</span>
              </button>
            ) : (
              <span className="text-[var(--text-tertiary)]">
                รายการมาตรฐานครบทั้ง {builtInCount} เรื่อง
              </span>
            )}

            {(customCount > 0 || deletedBuiltInCount > 0) && (
              <button
                type="button"
                onClick={onResetAllLocalData}
                className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 font-medium text-[var(--status-negative)] hover:bg-[var(--status-negative-bg)]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>รีเซ็ตการแก้ไขทั้งหมด</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
