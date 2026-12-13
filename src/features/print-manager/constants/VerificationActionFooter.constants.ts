import { esCR } from '@/shared/i18n';

export const VERIFICATION_ACTION_FOOTER_COLORS = {
  EDIT_ICON: '#111111',
  LOCK_NOTICE_ICON: '#92400E',
  PRINT_ACTIVE_ICON: '#FFFFFF',
  PRINT_DISABLED_ICON: '#8C949E',
  SPINNER: '#FFFFFF',
} as const;

export const VERIFICATION_ACTION_FOOTER_COPY = {
  DEFAULT_LOCK_REASON: esCR.printManager.errors.printBlocked,
  EDIT_DATA_LABEL: esCR.printManager.actions.editData,
  PRINT_FORMS_LABEL: esCR.printManager.actions.printForms,
  PRINT_IN_PROGRESS_LABEL: esCR.printManager.actions.printingInProgress,
} as const;

export const VERIFICATION_ACTION_FOOTER_DIMENSIONS = {
  BUTTON_ICON_SIZE_PX: 14,
  ICON_STROKE_WIDTH: 2,
  LOCK_NOTICE_ICON_SIZE_PX: 16,
  LOCK_NOTICE_MAX_LINES: 3,
  SINGLE_LINE: 1,
} as const;

export const VERIFICATION_ACTION_FOOTER_INTERNAL_STRINGS = {
  SPACE: ' ',
} as const;

export const VERIFICATION_ACTION_FOOTER_STYLES = {
  ACTIONS_ROW: 'w-full flex-row items-center gap-2',
  BUTTON_BASE:
    'min-h-[48px] min-w-[48px] flex-1 flex-row items-center justify-center gap-1.5 rounded-xl px-2 py-3',
  CONTAINER:
    'w-full gap-2.5 border-t border-border-subtle bg-surface px-3 py-3',
  EDIT_BUTTON: 'border border-border-subtle bg-surface',
  EDIT_BUTTON_DISABLED: 'opacity-50',
  EDIT_BUTTON_LABEL:
    'min-w-0 flex-shrink text-center text-xs font-semibold text-text-primary',
  LOCK_NOTICE_BANNER:
    'w-full flex-row items-center gap-2 rounded-xl border border-status-pending-border bg-status-pending-bg px-3 py-2',
  LOCK_NOTICE_TEXT: 'min-w-0 flex-1 text-xs font-medium text-status-pending-text',
  PRINT_BUTTON_ACTIVE: 'border border-brand-red bg-brand-red',
  PRINT_BUTTON_DISABLED:
    'border border-dossier-draft-btn-border bg-dossier-draft-btn-bg opacity-50',
  PRINT_BUTTON_LABEL_ACTIVE:
    'min-w-0 flex-shrink text-center text-xs font-bold text-surface',
  PRINT_BUTTON_LABEL_DISABLED:
    'min-w-0 flex-shrink text-center text-xs font-bold text-dossier-draft-btn-text',
  PRINT_BUTTON_PRINTING: 'border border-brand-red bg-brand-red opacity-75',
  SPINNER_CONTAINER:
    'h-5 w-5 shrink-0 items-center justify-center overflow-visible',
} as const;

export const VERIFICATION_ACTION_FOOTER_TEST_IDS = {
  CONTAINER: 'verification-action-footer-container',
  EDIT_BUTTON: 'verification-action-footer-edit-button',
  EDIT_BUTTON_LABEL: 'verification-action-footer-edit-button-label',
  LOCK_NOTICE: 'verification-action-footer-lock-notice',
  LOCK_NOTICE_TEXT: 'verification-action-footer-lock-notice-text',
  PRINT_BUTTON: 'verification-action-footer-print-button',
  PRINT_BUTTON_LABEL: 'verification-action-footer-print-button-label',
  PRINT_SPINNER: 'verification-action-footer-print-spinner',
} as const;
