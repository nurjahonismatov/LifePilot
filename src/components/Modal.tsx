import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}

export const Modal: React.FC<ModalProps> = ({ open, onClose, title, children, maxWidth = 'max-w-lg' }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141522]/55 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`lp-card w-full ${maxWidth} max-h-[90vh] overflow-y-auto lp-scroll p-6`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E9E9F1] dark:border-[#33334A]">
          <h2 className="font-display text-lg font-bold text-[#24243A] dark:text-[#F4F3FC] truncate">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#68697E] dark:text-[#A3A3B8] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] transition-colors cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="pt-5">{children}</div>
      </div>
    </div>
  );
};

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  danger = true,
}) => (
  <Modal open={open} onClose={onCancel} title={title} maxWidth="max-w-sm">
    <p className="text-sm text-[#68697E] dark:text-[#A3A3B8] leading-relaxed">{message}</p>
    <div className="mt-6 flex items-center justify-end gap-2.5">
      <button
        type="button"
        onClick={onCancel}
        className="px-4 py-2 rounded-xl border border-[#E9E9F1] dark:border-[#33334A] text-sm font-medium text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] transition-colors cursor-pointer"
      >
        {cancelLabel}
      </button>
      <button
        type="button"
        onClick={onConfirm}
        className={`px-4 py-2 rounded-xl text-sm font-medium text-white transition-colors cursor-pointer ${
          danger ? 'bg-red-600 hover:bg-red-700' : 'bg-[#665BD5] hover:bg-[#574CC2]'
        }`}
      >
        {confirmLabel}
      </button>
    </div>
  </Modal>
);
