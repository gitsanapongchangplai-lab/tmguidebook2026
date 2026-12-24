import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import type { EnrichedPrecedent } from '../types/precedent';

interface DeleteConfirmModalProps {
  item: EnrichedPrecedent | null;
  onClose: () => void;
  onConfirm: (item: EnrichedPrecedent) => void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  item,
  onClose,
  onConfirm,
}) => {
  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="ยืนยันการลบคำวินิจฉัย"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 text-[var(--status-negative)]">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <h2 className="font-editorial text-lg font-semibold">
              ยืนยันการลบคำวินิจฉัยในเครื่อง
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[var(--text-tertiary)] hover:bg-[var(--bg-subtle)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          ต้องการลบ <strong className="font-semibold text-[var(--text-primary)]">{item.caseNumber}</strong> ({item.markName}) ออกจากรายการในเบราว์เซอร์ของคุณใช่หรือไม่?
        </p>

        {item.isBuiltIn && (
          <p className="mt-2 rounded-md bg-[var(--bg-page)] px-3 py-2 text-xs text-[var(--text-tertiary)]">
            รายการนี้เป็นข้อมูลมาตรฐานในชุด 864 เรื่อง คุณสามารถกดกู้คืนได้ทุกเมื่อในหน้าต่าง “จัดการข้อมูลในเครื่อง”
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-[var(--border-hairline)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm(item);
              onClose();
            }}
            className="rounded-md bg-[var(--status-negative)] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            ลบออกจากเครื่อง
          </button>
        </div>
      </div>
    </div>
  );
};
