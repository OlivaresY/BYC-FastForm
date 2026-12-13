import { esCR } from '@/shared/i18n';

export const FORM_PAGE_NAVIGATOR_COLORS = {
  CHECKBOX_ICON: '#FFFFFF',
  CHEVRON_ACTIVE: '#111111',
  CHEVRON_DISABLED: '#A39F97',
} as const;

export const FORM_PAGE_NAVIGATOR_COPY = {
  NEXT_PAGE_A11Y: esCR.printManager.actions.nextPage,
  PREVIOUS_PAGE_A11Y: esCR.printManager.actions.previousPage,
  PRINT_CURRENT_PAGE_ONLY_LABEL: esCR.printManager.actions.printCurrentPageOnly,
} as const;

export const FORM_PAGE_NAVIGATOR_DIMENSIONS = {
  CHECKBOX_ICON_SIZE_PX: 12,
  CHECKBOX_STROKE_WIDTH: 2.5,
  CHEVRON_ICON_SIZE_PX: 16,
  CHEVRON_STROKE_WIDTH: 2,
  COUNTER_LINES: 1,
  LABEL_MAX_LINES: 2,
  TITLE_LINES: 1,
} as const;

export const FORM_PAGE_NAVIGATOR_INTERNAL_STRINGS = {
  SPACE: ' ',
} as const;

export const FORM_PAGE_NAVIGATOR_STYLES = {
  CHECKBOX_BASE:
    'h-5 w-5 shrink-0 items-center justify-center rounded border',
  CHECKBOX_CHECKED: 'border-brand-red bg-brand-red',
  CHECKBOX_UNCHECKED: 'border-border-base bg-surface',
  CONTAINER: 'w-full gap-2.5 px-3 pb-3 pt-1',
  COUNTER_BADGE: 'shrink-0 rounded-full bg-dossier-outer-bg px-2 py-0.5',
  COUNTER_TEXT: 'text-[11px] font-semibold text-text-secondary',
  NAV_BUTTON_BASE:
    'h-12 w-12 min-h-[48px] min-w-[48px] shrink-0 items-center justify-center rounded-xl',
  NAV_BUTTON_DISABLED: 'opacity-40',
  PAGINATION_CARD:
    'w-full flex-row items-center justify-between gap-1.5 rounded-2xl border border-border-subtle bg-surface px-1.5 py-1.5',
  SINGLE_PAGE_PILL_BASE:
    'min-h-[48px] min-w-[48px] max-w-full flex-row items-center justify-center gap-2.5 self-center rounded-full border bg-surface px-4 py-2',
  SINGLE_PAGE_PILL_CHECKED: 'border-brand-red',
  SINGLE_PAGE_PILL_DISABLED: 'opacity-40',
  SINGLE_PAGE_PILL_TEXT:
    'min-w-0 flex-shrink text-xs font-semibold text-text-primary',
  SINGLE_PAGE_PILL_UNCHECKED: 'border-border-subtle',
  TITLE_ROW: 'min-w-0 flex-1 flex-row items-center justify-center gap-1.5',
  TITLE_TEXT:
    'min-w-0 flex-shrink text-center text-[13px] font-bold text-text-primary',
} as const;

export const FORM_PAGE_NAVIGATOR_TEST_IDS = {
  CHECKBOX: 'form-page-navigator-checkbox',
  CONTAINER: 'form-page-navigator-container',
  NEXT_BUTTON: 'form-page-navigator-next-button',
  PAGE_COUNTER: 'form-page-navigator-page-counter',
  PAGE_TITLE: 'form-page-navigator-page-title',
  PAGINATION_CARD: 'form-page-navigator-pagination-card',
  PREVIOUS_BUTTON: 'form-page-navigator-previous-button',
  SINGLE_PAGE_TOGGLE: 'form-page-navigator-single-page-toggle',
  SINGLE_PAGE_TOGGLE_LABEL: 'form-page-navigator-single-page-toggle-label',
} as const;
