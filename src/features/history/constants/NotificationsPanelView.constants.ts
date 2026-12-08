import {
  APPLICATION_STATUS_VALUES,
  HISTORY_TEST_IDS,
} from './history.constants';
import type {
  NotificationStatusKey,
  NotificationStatusStyle,
} from '../types';

export const NOTIFICATIONS_PANEL_COLORS = {
  APPROVED_ICON: '#054F31',
  BACKDROP_OVERLAY: 'rgba(0, 0, 0, 0.5)',
  EMPTY_ICON: '#5A6B80',
  NEUTRAL_ICON: '#5A6B80',
  REJECTED_ICON: '#B91C1C',
  SHADOW: '#111111',
} as const;

export const NOTIFICATIONS_PANEL_DIMENSIONS = {
  EMPTY_ICON_SIZE_PX: 32,
  ITEM_DESCRIPTION_MAX_LINES: 2,
  ITEM_ICON_SIZE_PX: 20,
  LIST_FLEX_GROW: 0,
  MIN_TOUCH_TARGET_PX: 48,
  SHADOW_ELEVATION_DP: 8,
  SHADOW_OFFSET_X_PX: 0,
  SHADOW_OFFSET_Y_PX: 6,
  SHADOW_OPACITY_RATIO: 0.16,
  SHADOW_RADIUS_PX: 16,
  SINGLE_LINE: 1,
  STROKE_WIDTH_PX: 2,
  UNREAD_EMPTY_COUNT: 0,
  UNREAD_SINGULAR_COUNT: 1,
} as const;

export const NOTIFICATIONS_PANEL_INTERNAL_STRINGS = {
  HYPHEN: '-',
  LOG_UNKNOWN_STATUS:
    '[NotificationsPanelView] Unrecognized notification status; falling back to neutral style:',
} as const;

export const NOTIFICATIONS_PANEL_LOGS = {
  UNREAD_COUNT_MISMATCH:
    '[NotificationsPanelView] Explicit unreadCount prop differs from derived unread count; using derived count:',
} as const;

export const NOTIFICATIONS_PANEL_STATUS_KEYS = {
  APPROVED: APPLICATION_STATUS_VALUES.APPROVED,
  REJECTED: APPLICATION_STATUS_VALUES.REJECTED,
  UNKNOWN: 'UNKNOWN',
} as const satisfies Record<string, NotificationStatusKey>;

export const NOTIFICATIONS_PANEL_STATUS_STYLES: Readonly<
  Record<NotificationStatusKey, NotificationStatusStyle>
> = {
  [NOTIFICATIONS_PANEL_STATUS_KEYS.APPROVED]: {
    iconColor: NOTIFICATIONS_PANEL_COLORS.APPROVED_ICON,
    iconContainerClassName:
      'h-10 w-10 shrink-0 items-center justify-center rounded-full bg-status-approved-bg',
    textClassName: 'text-status-approved-text',
  },
  [NOTIFICATIONS_PANEL_STATUS_KEYS.REJECTED]: {
    iconColor: NOTIFICATIONS_PANEL_COLORS.REJECTED_ICON,
    iconContainerClassName:
      'h-10 w-10 shrink-0 items-center justify-center rounded-full bg-status-rejected-bg',
    textClassName: 'text-status-rejected-text',
  },
  [NOTIFICATIONS_PANEL_STATUS_KEYS.UNKNOWN]: {
    iconColor: NOTIFICATIONS_PANEL_COLORS.NEUTRAL_ICON,
    iconContainerClassName:
      'h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-background',
    textClassName: 'text-text-secondary',
  },
} as const;

export const NOTIFICATIONS_PANEL_STYLES = {
  BACKDROP: 'absolute inset-0 bg-black/50',
  CLOSE_BUTTON:
    'min-h-[48px] min-w-[48px] w-full items-center justify-center rounded-xl px-4 py-2 active:bg-background',
  CLOSE_BUTTON_TEXT:
    'flex-shrink text-center text-sm font-semibold text-text-secondary',
  EMPTY_CONTAINER: 'items-center justify-center px-6 py-8',
  EMPTY_ICON_CIRCLE:
    'mb-3 h-14 w-14 items-center justify-center rounded-full border border-border-subtle bg-background',
  EMPTY_MESSAGE: 'text-center text-sm text-text-secondary',
  EMPTY_TITLE: 'mb-1 text-center text-base font-bold text-text-primary',
  FOOTER_ROW: 'shrink-0 border-t border-border-subtle px-4 py-2',
  HEADER_LEFT: 'min-w-0 flex-1 flex-row flex-wrap items-center gap-2 pr-2',
  HEADER_ROW: 'shrink-0 flex-row items-center justify-between px-4 py-3',
  HEADER_TITLE: 'flex-shrink text-base font-bold text-text-primary',
  ITEM_CONTENT: 'min-w-0 flex-1',
  ITEM_DESCRIPTION: 'mt-0.5 text-xs text-text-secondary',
  ITEM_ROW_BASE:
    'min-h-[48px] min-w-[48px] flex-row items-start gap-3 border-b border-border-subtle/50 px-4 py-3',
  ITEM_ROW_READ: 'bg-surface',
  ITEM_ROW_UNREAD: 'bg-notification-unread-bg',
  ITEM_TIMESTAMP: 'mt-1 text-xs text-text-secondary',
  ITEM_TITLE: 'flex-shrink text-sm font-bold',
  ITEM_TITLE_ROW: 'flex-row items-center gap-2',
  LIST_SCROLLABLE: 'flex-shrink',
  MARK_ALL_READ_BUTTON:
    'min-h-[48px] min-w-[48px] shrink-0 items-center justify-center rounded-xl px-3 py-2',
  MARK_ALL_READ_BUTTON_DISABLED: 'opacity-40',
  MARK_ALL_READ_TEXT:
    'flex-shrink text-center text-xs font-semibold text-brand-red',
  OVERLAY_CONTAINER: 'flex-1 px-4 pb-4 pt-14',
  PANEL_CONTAINER:
    'max-h-[85%] w-full max-w-md self-center overflow-hidden rounded-2xl border border-border-base bg-surface',
  UNREAD_BADGE_PILL:
    'shrink-0 rounded-full bg-status-rejected-bg px-2.5 py-0.5',
  UNREAD_BADGE_TEXT: 'text-xs font-bold text-status-rejected-text',
  UNREAD_DOT: 'h-2 w-2 shrink-0 rounded-full bg-brand-red',
} as const;

export const NOTIFICATIONS_PANEL_TEMPLATE_TOKENS = {
  DESCRIPTION: '{{description}}',
  STATE: '{{state}}',
  TIME: '{{time}}',
  TITLE: '{{title}}',
} as const;

export const NOTIFICATIONS_PANEL_TEST_IDS = {
  BACKDROP: 'history-notifications-backdrop',
  CLOSE_BUTTON: HISTORY_TEST_IDS.NOTIFICATIONS_CLOSE_BUTTON,
  EMPTY_STATE: HISTORY_TEST_IDS.NOTIFICATIONS_EMPTY,
  ITEM_PREFIX: HISTORY_TEST_IDS.NOTIFICATIONS_ITEM_PREFIX,
  LIST: 'history-notifications-list',
  MARK_ALL_READ_BUTTON: HISTORY_TEST_IDS.NOTIFICATIONS_MARK_READ_BUTTON,
  PANEL: HISTORY_TEST_IDS.NOTIFICATIONS_PANEL,
  UNREAD_BADGE: 'history-notifications-unread-pill',
  UNREAD_DOT_PREFIX: 'history-notifications-unread-dot-',
} as const;

/**
 * Resolves a deterministic row or sub-element `testID` while preventing double
 * hyphens when prefixes (such as `HISTORY_TEST_IDS.NOTIFICATIONS_ITEM_PREFIX`)
 * already include a trailing hyphen.
 */
export const buildNotificationItemTestId = (
  prefix: string,
  notificationId: string,
): string => {
  const trimmedPrefix = prefix.trim();
  const normalizedPrefix = trimmedPrefix.replace(/-+$/, '');

  if (normalizedPrefix.length === 0) {
    return notificationId;
  }

  return `${normalizedPrefix}${NOTIFICATIONS_PANEL_INTERNAL_STRINGS.HYPHEN}${notificationId}`;
};
