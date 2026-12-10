import {
  HISTORY_STATUS_FILTERS,
  HISTORY_TEMPLATE_TOKENS,
  HISTORY_TEST_IDS,
} from './history.constants';
import type { HistoryStatusFilter } from '../types';

export const HISTORY_SCREEN_COLORS = {
  BELL_ICON: '#111111',
  BELL_UNREAD_DOT: '#B91C1C',
  BRAND_BADGE_BG: '#DEE8E0',
  BRAND_BADGE_ICON: '#3A5C45',
  BRAND_BADGE_TEXT: '#3A5C45',
  CLEAR_SEARCH_ICON: '#5A6B80',
  EMPTY_ICON: '#5A6B80',
  QUICK_PRINT_DISMISS_ICON: '#B91C1C',
  REFRESH_CONTROL_TINT: '#B91C1C',
  SEARCH_ICON: '#5A6B80',
  SEARCH_PLACEHOLDER: '#5A6B80',
} as const;

export const HISTORY_SCREEN_DIMENSIONS = {
  BELL_ICON_SIZE_PX: 22,
  BRAND_ICON_SIZE_PX: 16,
  CLEAR_ICON_SIZE_PX: 16,
  EMPTY_ICON_SIZE_PX: 32,
  FLATLIST_INITIAL_NUM_TO_RENDER: 8,
  FLATLIST_MAX_TO_RENDER_PER_BATCH: 8,
  FLATLIST_WINDOW_SIZE: 5,
  MIN_TOUCH_TARGET_PX: 48,
  ON_END_REACHED_THRESHOLD: 0.4,
  QUICK_PRINT_DISMISS_ICON_SIZE_PX: 18,
  SEARCH_ICON_SIZE_PX: 18,
  SINGLE_LINE: 1,
  SUBTITLE_MAX_LINES: 2,
  UNREAD_MIN_COUNT: 1,
} as const;

export const HISTORY_SCREEN_FILTER_ORDER: readonly HistoryStatusFilter[] = [
  HISTORY_STATUS_FILTERS.ALL,
  HISTORY_STATUS_FILTERS.APPROVED,
  HISTORY_STATUS_FILTERS.PENDING,
  HISTORY_STATUS_FILTERS.REJECTED,
] as const;

export const HISTORY_SCREEN_INTERNAL_STRINGS = {
  CLOSE_PAREN: ')',
  HYPHEN: '-',
  OPEN_PAREN: '(',
} as const;

export const HISTORY_SCREEN_STYLES = {
  AGENCY_SUBTITLE: 'mt-0.5 text-sm font-medium text-text-secondary',
  BELL_BUTTON:
    'relative min-h-[48px] min-w-[48px] shrink-0 items-center justify-center rounded-full border border-dossier-outer-border bg-surface',
  BELL_UNREAD_DOT:
    'absolute right-3 top-3 h-2.5 w-2.5 rounded-full bg-brand-red',
  BRAND_BADGE:
    'flex-row items-center gap-1.5 rounded-full bg-brand-beige px-3 py-1.5',
  BRAND_BADGE_TEXT:
    'text-xs font-bold uppercase tracking-wider text-brand-green',
  CARD_SEPARATOR: 'h-3',
  CLEAR_SEARCH_BUTTON:
    'min-h-[48px] min-w-[48px] shrink-0 items-center justify-center rounded-xl',
  DOSSIER_LIST: 'flex-1',
  DOSSIER_LIST_CONTENT: 'px-4 pb-6 pt-2',
  DOSSIER_LIST_EMPTY_CONTENT: 'flex-grow px-4 pb-6 pt-2',
  EMPTY_CONTAINER: 'flex-1 items-center justify-center px-6 py-12',
  EMPTY_ICON_CIRCLE:
    'mb-4 h-16 w-16 items-center justify-center rounded-full border border-dossier-outer-border bg-surface',
  EMPTY_SUBTITLE: 'mt-1.5 text-center text-sm text-text-secondary',
  EMPTY_TITLE: 'text-center text-base font-bold text-text-primary',
  ERROR_CONTAINER: 'px-4 pt-2',
  FILTER_CONTENT_CONTAINER: 'gap-2 py-2 pl-4 pr-4',
  FILTER_PILL_ACTIVE: 'border-text-primary bg-text-primary',
  FILTER_PILL_BASE:
    'min-h-[48px] min-w-[48px] shrink-0 flex-row items-center justify-center rounded-full border px-3.5 py-2.5',
  FILTER_PILL_INACTIVE: 'border-dossier-outer-border bg-dossier-outer-bg',
  FILTER_PILL_TEXT_ACTIVE: 'text-center text-xs font-bold text-surface',
  FILTER_PILL_TEXT_INACTIVE:
    'text-center text-xs font-semibold text-text-secondary',
  FILTER_ROW_WRAPPER: 'shrink-0',
  FILTER_SCROLL_VIEW: 'w-full',
  HEADER_SECTION: 'shrink-0 px-4 pb-2 pt-3',
  HEADING_BLOCK: 'mt-3',
  LIST_FOOTER_LOADING: 'flex-row items-center justify-center gap-2 py-4',
  LIST_FOOTER_TEXT: 'text-xs font-medium text-text-secondary',
  LOADING_CONTAINER: 'flex-1 items-center justify-center px-6 py-12',
  LOADING_TEXT: 'mt-3 text-center text-sm font-medium text-text-secondary',
  QUICK_PRINT_ERROR_CONTAINER:
    'mx-4 mb-2 flex-row items-center justify-between gap-2 rounded-xl border border-status-rejected-border bg-status-rejected-bg py-1 pl-3.5 pr-1',
  QUICK_PRINT_ERROR_DISMISS_BUTTON:
    'min-h-[48px] min-w-[48px] shrink-0 items-center justify-center rounded-lg',
  QUICK_PRINT_ERROR_TEXT:
    'min-w-0 flex-1 text-xs font-medium text-status-rejected-text',
  ROOT: 'flex-1 bg-background',
  SCREEN_TITLE: 'text-2xl font-bold text-text-primary',
  SEARCH_CONTAINER:
    'mt-3 min-h-[48px] flex-row items-center rounded-2xl border border-dossier-outer-border bg-surface pl-3.5 pr-1',
  SEARCH_ICON_WRAPPER: 'mr-2 shrink-0 items-center justify-center',
  SEARCH_INPUT: 'min-h-[48px] min-w-0 flex-1 py-2 text-sm text-text-primary',
  TOP_BAR_ROW: 'flex-row items-center justify-between gap-3',
} as const;

export const HISTORY_SCREEN_TEMPLATE_TOKENS = {
  COUNT: HISTORY_TEMPLATE_TOKENS.COUNT,
  LABEL: '{{label}}',
} as const;

export const HISTORY_SCREEN_TEST_IDS = {
  AGENCY_SUBTITLE: 'history-agency-subtitle',
  BRAND_BADGE: 'history-brand-badge',
  CLEAR_SEARCH_BUTTON: HISTORY_TEST_IDS.SEARCH_CLEAR_BUTTON,
  DOSSIER_LIST: HISTORY_TEST_IDS.DOSSIER_LIST,
  EMPTY_STATE: HISTORY_TEST_IDS.EMPTY_STATE,
  ERROR_BANNER: HISTORY_TEST_IDS.ERROR_BANNER,
  ERROR_RETRY_BUTTON: HISTORY_TEST_IDS.RETRY_BUTTON,
  FILTER_LIST: 'history-filter-list',
  FILTER_PILL_PREFIX: HISTORY_TEST_IDS.FILTER_PILL_PREFIX,
  HEADER: HISTORY_TEST_IDS.HEADER,
  LOADING_INDICATOR: HISTORY_TEST_IDS.LOADING_INDICATOR,
  LOADING_MORE_INDICATOR: 'history-loading-more-indicator',
  NOTIFICATION_BELL_BUTTON: HISTORY_TEST_IDS.NOTIFICATIONS_BELL,
  NOTIFICATION_BELL_UNREAD_DOT: HISTORY_TEST_IDS.NOTIFICATIONS_BADGE,
  NOTIFICATIONS_PANEL: HISTORY_TEST_IDS.NOTIFICATIONS_PANEL,
  QUICK_PRINT_ERROR_BANNER: 'history-quick-print-error-banner',
  QUICK_PRINT_ERROR_DISMISS_BUTTON:
    'history-quick-print-error-dismiss-button',
  ROOT: HISTORY_TEST_IDS.SCREEN_CONTAINER,
  SCREEN_TITLE: 'history-screen-title',
  SEARCH_INPUT: HISTORY_TEST_IDS.SEARCH_INPUT,
} as const;

/**
 * Builds a deterministic scoped `testID` while preventing duplicate hyphens
 * when prefixes (e.g. `HISTORY_TEST_IDS.FILTER_PILL_PREFIX`) end with `-`.
 */
export const buildHistoryScreenItemTestId = (
  prefix: string,
  itemId: string,
): string => {
  const trimmedPrefix = prefix.trim();
  const normalizedPrefix = trimmedPrefix.replace(/-+$/, '');

  if (normalizedPrefix.length === 0) {
    return itemId;
  }

  return `${normalizedPrefix}${HISTORY_SCREEN_INTERNAL_STRINGS.HYPHEN}${itemId}`;
};
