import { APPLICATION_STATUS_VALUES } from './history.constants';
import type {
  ApplicationStatus,
  DossierCardStatusStyle,
  DossierStatusTokenSet,
} from '../types';

export const DOSSIER_CARD_SURFACES = {
  iconInnerWhite: '#FFFFFF',
  innerBg: '#F9F9F8',
  innerBorder: '#EFEFEC',
  outerBg: '#E9E9E6',
  outerBorder: '#DFDFDC',
} as const;

export const DOSSIER_STATUS_TOKENS: Readonly<
  Record<ApplicationStatus, DossierStatusTokenSet>
> = {
  [APPLICATION_STATUS_VALUES.APPROVED]: {
    buttonBg: '#E6F4EA',
    buttonBorder: '#A7D7B8',
    buttonText: '#2E6B47',
    iconInner: DOSSIER_CARD_SURFACES.iconInnerWhite,
    pillBg: '#DEE8E0',
    stateColor: '#2E6B47',
  },
  [APPLICATION_STATUS_VALUES.DRAFT]: {
    buttonBg: '#EFEFED',
    buttonBorder: '#D5D5D0',
    buttonText: '#8C949E',
    iconInner: DOSSIER_CARD_SURFACES.iconInnerWhite,
    pillBg: '#DDE1E4',
    stateColor: '#5A6B80',
  },
  [APPLICATION_STATUS_VALUES.PENDING]: {
    buttonBg: '#EFEFED',
    buttonBorder: '#D5D5D0',
    buttonText: '#8C949E',
    iconInner: DOSSIER_CARD_SURFACES.iconInnerWhite,
    pillBg: '#FBEBC8',
    stateColor: '#B45309',
  },
  [APPLICATION_STATUS_VALUES.REJECTED]: {
    buttonBg: '#FDF2F2',
    buttonBorder: '#F2B8B8',
    buttonText: '#B91C1C',
    iconInner: DOSSIER_CARD_SURFACES.iconInnerWhite,
    pillBg: '#F9DFDF',
    stateColor: '#B91C1C',
  },
} as const;

export const DOSSIER_CARD_COLORS = {
  LOCKED_BUTTON_ICON:
    DOSSIER_STATUS_TOKENS[APPLICATION_STATUS_VALUES.DRAFT].buttonText,
  MUTED_ICON: DOSSIER_STATUS_TOKENS[APPLICATION_STATUS_VALUES.DRAFT].stateColor,
  PRIMARY_TEXT: '#111111',
  SECONDARY_TEXT: '#5A6B80',
} as const;

export const DOSSIER_CARD_DIMENSIONS = {
  ACTION_ICON_SIZE_PX: 16,
  APPLICANT_MAX_LINES: 2,
  BADGE_ICON_SIZE_PX: 14,
  CHEVRON_ICON_SIZE_PX: 16,
  FOOTER_ICON_SIZE_PX: 14,
  META_ICON_SIZE_PX: 16,
  MIN_TOUCH_TARGET_PX: 48,
  SINGLE_LINE: 1,
  STATUS_ICON_SIZE_PX: 14,
  TITLE_MAX_LINES: 2,
} as const;

export const DOSSIER_CARD_INTERNAL_STRINGS = {
  LOG_UNKNOWN_STATUS:
    '[DossierCard] Unrecognized dossier status; falling back to draft:',
} as const;

export const DOSSIER_CARD_STATUS_STYLES: Readonly<
  Record<ApplicationStatus, DossierCardStatusStyle>
> = {
  [APPLICATION_STATUS_VALUES.APPROVED]: {
    ...DOSSIER_STATUS_TOKENS[APPLICATION_STATUS_VALUES.APPROVED],
    buttonClassName:
      'border-dossier-approved-btn-border bg-dossier-approved-btn-bg',
    buttonTextClassName: 'text-dossier-approved-btn-text',
    containerClassName: 'bg-dossier-approved-pill-bg',
    helperTextClassName: 'text-dossier-approved-state',
    textClassName: 'text-dossier-approved-state',
  },
  [APPLICATION_STATUS_VALUES.DRAFT]: {
    ...DOSSIER_STATUS_TOKENS[APPLICATION_STATUS_VALUES.DRAFT],
    buttonClassName:
      'border-dossier-draft-btn-border bg-dossier-draft-btn-bg',
    buttonTextClassName: 'text-dossier-draft-btn-text',
    containerClassName: 'bg-dossier-draft-pill-bg',
    helperTextClassName: 'text-dossier-draft-state',
    textClassName: 'text-dossier-draft-state',
  },
  [APPLICATION_STATUS_VALUES.PENDING]: {
    ...DOSSIER_STATUS_TOKENS[APPLICATION_STATUS_VALUES.PENDING],
    buttonClassName:
      'border-dossier-draft-btn-border bg-dossier-draft-btn-bg',
    buttonTextClassName: 'text-dossier-draft-btn-text',
    containerClassName: 'bg-dossier-pending-pill-bg',
    helperTextClassName: 'text-dossier-pending-state',
    textClassName: 'text-dossier-pending-state',
  },
  [APPLICATION_STATUS_VALUES.REJECTED]: {
    ...DOSSIER_STATUS_TOKENS[APPLICATION_STATUS_VALUES.REJECTED],
    buttonClassName:
      'border-dossier-rejected-btn-border bg-dossier-rejected-btn-bg',
    buttonTextClassName: 'text-dossier-rejected-btn-text',
    containerClassName: 'bg-dossier-rejected-pill-bg',
    helperTextClassName: 'text-dossier-rejected-state',
    textClassName: 'text-dossier-rejected-state',
  },
} as const;

export const DOSSIER_CARD_STYLES = {
  ACTION_BUTTON_BASE:
    'min-h-[48px] min-w-[48px] shrink-0 self-center flex-row items-center justify-center gap-1.5 rounded-xl border px-3 py-2',
  ACTION_BUTTON_TEXT:
    'min-w-0 flex-shrink text-center text-xs font-semibold',
  APPLICANT_NAME: 'text-base font-bold leading-snug text-text-primary',
  CARD_ROOT:
    'rounded-2xl border border-dossier-outer-border bg-dossier-outer-bg p-4',
  DETAILS_BOX:
    'mt-3 flex-row items-center justify-between gap-2 rounded-xl border border-dossier-inner-border bg-dossier-inner-bg px-3 py-2.5',
  DETAILS_LEFT_COLUMN: 'min-w-0 flex-1 gap-1.5',
  DETAILS_STATUS_ROW: 'min-w-0 flex-row items-center gap-1.5',
  DETAILS_STATUS_TEXT_BASE: 'min-w-0 flex-1 text-xs font-medium',
  DETAILS_VEHICLE_ROW: 'min-w-0 flex-row items-center gap-1.5',
  DETAILS_VEHICLE_TEXT:
    'min-w-0 flex-1 text-sm font-semibold text-text-primary',
  FOOTER_DATE_ROW: 'min-w-0 flex-shrink flex-row items-center gap-1.5',
  FOOTER_DATE_TEXT: 'min-w-0 flex-shrink text-xs text-text-secondary',
  FOOTER_ROW: 'mt-3 flex-row items-center justify-between gap-2',
  HEADER_INFO: 'min-w-0 flex-1 pr-3',
  HEADER_ROW: 'flex-row items-start justify-between gap-2',
  ID_SUBTITLE: 'mt-0.5 text-xs text-text-secondary',
  QUICK_PRINT_BUTTON_DISABLED: 'opacity-40',
  RETRY_BUTTON_DISABLED: 'opacity-40',
  SPINNER_CONTAINER:
    'h-5 w-5 shrink-0 items-center justify-center overflow-visible',
  STATUS_BADGE_BASE:
    'shrink-0 max-w-full flex-row items-center gap-1.5 rounded-full px-2.5 py-1',
  STATUS_BADGE_TEXT_BASE: 'min-w-0 flex-shrink text-xs font-bold uppercase',
  VIEW_DOSSIER_BUTTON:
    'shrink-0 min-h-[48px] min-w-[48px] flex-row items-center justify-center gap-1 rounded-xl px-2 py-2',
  VIEW_DOSSIER_TEXT: 'text-center text-sm font-semibold text-text-primary',
} as const;

export const DOSSIER_CARD_TEST_IDS = {
  CARD_ROOT: 'dossier-card-root',
  QUICK_PRINT_BUTTON: 'dossier-card-quick-print-button',
  RETRY_BUTTON: 'dossier-card-retry-button',
  STATUS_BADGE: 'dossier-card-status-badge',
  VIEW_DOSSIER_BUTTON: 'dossier-card-view-dossier-button',
} as const;
