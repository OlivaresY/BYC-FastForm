import { esCR } from '@/shared/i18n';

export const VERIFICATION_HEADER_COLORS = {
  BADGE_ICON: '#3A5C45',
  CLOSE_ICON: '#111111',
} as const;

export const VERIFICATION_HEADER_COPY = {
  BRAND_SHORT_LABEL: esCR.printManager.header.brandShortLabel,
  CLOSE_ACCESSIBILITY_LABEL: esCR.printManager.accessibility.closeButton,
  CLOSE_LABEL: esCR.printManager.header.closeLabel,
  SCREEN_TITLE: esCR.printManager.header.title,
} as const;

export const VERIFICATION_HEADER_DIMENSIONS = {
  BADGE_CAR_ICON_SIZE_PX: 14,
  CLOSE_ICON_SIZE_PX: 16,
  ICON_STROKE_WIDTH: 2,
  SINGLE_LINE: 1,
} as const;

export const VERIFICATION_HEADER_INTERNAL_STRINGS = {
  SPACE: ' ',
} as const;

export const VERIFICATION_HEADER_STYLES = {
  BADGE_CONTAINER:
    'shrink-0 flex-row items-center gap-1 rounded-full bg-brand-beige px-2 py-1',
  BADGE_TEXT: 'text-xs font-bold text-brand-green',
  CLOSE_BUTTON:
    'min-h-[48px] min-w-[48px] shrink-0 flex-row items-center justify-start gap-1 rounded-xl px-1',
  CLOSE_BUTTON_DISABLED: 'opacity-40',
  CLOSE_LABEL: 'text-xs font-semibold text-text-primary',
  CONTAINER:
    'w-full flex-row items-center justify-between gap-1.5 border-b border-dossier-inner-border bg-surface px-3 py-2',
  TITLE_CONTAINER: 'min-w-0 flex-1 items-center justify-center',
  TITLE_TEXT:
    'w-full min-w-0 text-center text-[15px] font-bold text-text-primary',
} as const;

export const VERIFICATION_HEADER_TEST_IDS = {
  BRAND_BADGE: 'verification-header-brand-badge',
  CLOSE_BUTTON: 'verification-header-close-button',
  CONTAINER: 'verification-header-container',
  TITLE: 'verification-header-title',
} as const;
