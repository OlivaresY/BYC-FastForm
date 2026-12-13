import { esCR } from '@/shared/i18n';

export const BANK_PRINT_SELECTOR_COLORS = {
  CHECKBOX_ICON: '#FFFFFF',
  SCROLL_CUE_ICON: '#111111',
  SHADOW: '#000000',
} as const;

export const BANK_PRINT_SELECTOR_COPY = {
  CARD_A11Y_TEMPLATE: esCR.printManager.accessibility.bankCardTemplate,
  EMPTY_BANKS_MESSAGE: esCR.printManager.errors.noBanksSelected,
  PAGE_COUNT_PLURAL_TEMPLATE: esCR.printManager.banks.pageCountPluralTemplate,
  PAGE_COUNT_SINGULAR: esCR.printManager.banks.pageCountSingular,
  SCROLL_RIGHT_ACCESSIBILITY_LABEL:
    esCR.printManager.accessibility.scrollBanksRight,
  SECTION_TITLE: esCR.printManager.banks.sectionTitle,
} as const;

export const BANK_PRINT_SELECTOR_DIMENSIONS = {
  CHECKBOX_ICON_SIZE_PX: 12,
  CHECKBOX_STROKE_WIDTH: 2.5,
  CHEVRON_ICON_SIZE_PX: 20,
  CHEVRON_STROKE_WIDTH: 2,
  MIN_SCROLL_OFFSET_PX: 0,
  SCROLL_CUE_MIN_BANKS_COUNT: 2,
  SCROLL_EVENT_THROTTLE_MS: 16,
  SCROLL_STEP_PX: 172,
  SHADOW_ELEVATION_DP: 3,
  SHADOW_OFFSET_X_PX: 0,
  SHADOW_OFFSET_Y_PX: 2,
  SHADOW_OPACITY_RATIO: 0.12,
  SHADOW_RADIUS_PX: 6,
  SINGLE_LINE: 1,
  SINGULAR_PAGE_COUNT: 1,
} as const;

export const BANK_PRINT_SELECTOR_INTERNAL_STRINGS = {
  BANK_TOKEN: '{{bank}}',
  COUNT_TOKEN: '{{count}}',
  PAGES_TOKEN: '{{pages}}',
  SPACE: ' ',
} as const;

export const BANK_PRINT_SELECTOR_STYLES = {
  CARD_BASE:
    'min-h-[48px] min-w-[48px] w-40 justify-between rounded-2xl bg-surface p-3',
  CARD_DISABLED: 'opacity-40',
  CARD_FOOTER: 'mt-3 min-w-0',
  CARD_NAME: 'text-sm font-bold text-text-primary',
  CARD_PAGE_COUNT: 'mt-0.5 text-xs font-medium text-text-secondary',
  CARD_SELECTED: 'border-2 border-brand-red',
  CARD_TOP_ROW: 'flex-row items-center justify-between gap-2',
  CARD_UNSELECTED: 'border border-border-subtle',
  CHECKBOX_BASE: 'h-5 w-5 items-center justify-center rounded border',
  CHECKBOX_SELECTED: 'border-brand-red bg-brand-red',
  CHECKBOX_UNSELECTED: 'border-border-base bg-surface',
  CONTAINER: 'w-full gap-2.5 px-4 py-3',
  EMPTY_CONTAINER:
    'rounded-2xl border border-border-subtle bg-surface px-4 py-3',
  EMPTY_TEXT: 'text-center text-xs font-medium text-text-secondary',
  LIST_CONTENT: 'flex-row items-stretch gap-3 pr-14',
  LIST_WRAPPER: 'relative w-full',
  MONOGRAM_BADGE_BASE: 'h-8 w-8 items-center justify-center rounded-full',
  MONOGRAM_BADGE_SELECTED: 'bg-dossier-rejected-pill-bg',
  MONOGRAM_BADGE_UNSELECTED: 'bg-dossier-outer-bg',
  MONOGRAM_TEXT_BASE: 'text-xs font-bold uppercase',
  MONOGRAM_TEXT_SELECTED: 'text-brand-red',
  MONOGRAM_TEXT_UNSELECTED: 'text-text-primary',
  SCROLL_CUE_BUTTON:
    'h-12 w-12 min-h-[48px] min-w-[48px] items-center justify-center rounded-full border border-dossier-outer-border bg-surface',
  SCROLL_CUE_BUTTON_DISABLED: 'opacity-40',
  SCROLL_CUE_OVERLAY:
    'absolute bottom-0 right-0 top-0 z-10 justify-center pr-1',
  SECTION_TITLE: 'text-xs font-bold uppercase tracking-wider text-text-primary',
  SELECTED_BADGE: 'rounded-full bg-brand-beige px-2.5 py-0.5',
  SELECTED_BADGE_TEXT: 'text-xs font-semibold text-brand-green',
  SUMMARY_LEFT: 'min-w-0 flex-1 flex-row flex-wrap items-center gap-2',
  SUMMARY_ROW: 'flex-row items-center justify-between gap-2',
  TOTAL_PAGES_BADGE: 'shrink-0 text-xs font-semibold text-text-secondary',
} as const;

export const BANK_PRINT_SELECTOR_TEST_IDS = {
  CARD_PREFIX: 'bank-print-selector-card-',
  CHECKBOX_PREFIX: 'bank-print-selector-checkbox-',
  CONTAINER: 'bank-print-selector-container',
  EMPTY_STATE: 'bank-print-selector-empty-state',
  SCROLL_CUE_BUTTON: 'bank-print-selector-scroll-cue-button',
  SCROLL_VIEW: 'bank-print-selector-scroll-view',
  SECTION_TITLE: 'bank-print-selector-section-title',
  SELECTED_BADGE: 'bank-print-selector-selected-badge',
  TOTAL_PAGES_BADGE: 'bank-print-selector-total-pages-badge',
} as const;

export const buildBankCardTestId = (prefix: string, bankId: string): string =>
  `${prefix}${bankId}`;
