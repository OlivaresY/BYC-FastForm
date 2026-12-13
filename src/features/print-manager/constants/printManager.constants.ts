import {
  APPLICATION_STATUS,
  SELECTED_BANK_CODES,
  type SelectedBankCode,
} from '@/features/credit-wizard/types';
import { esCR } from '@/shared/i18n';

export const PRINT_MANAGER_ANNEX_IDS = {
  LEGAL: {
    ACCOUNTING_CERTIFICATION: 'legal-accounting-certification',
    BANK_STATEMENTS: 'legal-bank-statements',
    CORPORATE_ID: 'legal-corporate-id',
    REPRESENTATIVE_ID: 'legal-representative-id',
    TAX_COMPLIANCE: 'legal-tax-compliance',
  },
  PHYSICAL: {
    BANK_STATEMENTS: 'physical-bank-statements',
    IDENTITY_DOCUMENT: 'physical-identity-document',
    INCOME_PROOF: 'physical-income-proof',
    SERVICE_RECEIPT: 'physical-service-receipt',
  },
} as const;

export const PRINT_MANAGER_APPLICATION_STATUSES = {
  APPROVED: APPLICATION_STATUS.APPROVED,
  DRAFT: APPLICATION_STATUS.DRAFT,
  PENDING: APPLICATION_STATUS.PENDING,
  REJECTED: APPLICATION_STATUS.REJECTED,
} as const;

export const PRINT_MANAGER_BANK_ORDER = [
  SELECTED_BANK_CODES.BAC,
  SELECTED_BANK_CODES.BNCR,
  SELECTED_BANK_CODES.SCOTIABANK,
  SELECTED_BANK_CODES.PROMERICA,
  SELECTED_BANK_CODES.CARRO_FACIL,
] as const;

export const PRINT_MANAGER_BANK_SHORT_CODES = {
  BAC: esCR.printManager.banks.bac.shortCode,
  BNC: esCR.printManager.banks.bncr.shortCode,
  CF: esCR.printManager.banks.carro_facil.shortCode,
  PRO: esCR.printManager.banks.promerica.shortCode,
  SCO: esCR.printManager.banks.scotiabank.shortCode,
} as const;

export const PRINT_MANAGER_PAGE_COUNTS = {
  SINGLE_PAGE_COUNT: 1,
  TOTAL_PAGES_COUNT: 4,
} as const;

export interface PrintManagerBankConfigEntry {
  code: SelectedBankCode;
  label: string;
  pageCount: number;
  shortCode: (typeof PRINT_MANAGER_BANK_SHORT_CODES)[keyof typeof PRINT_MANAGER_BANK_SHORT_CODES];
}

export const PRINT_MANAGER_BANK_CONFIG: Readonly<
  Record<SelectedBankCode, PrintManagerBankConfigEntry>
> = {
  [SELECTED_BANK_CODES.BAC]: {
    code: SELECTED_BANK_CODES.BAC,
    label: esCR.printManager.banks.bac.label,
    pageCount: PRINT_MANAGER_PAGE_COUNTS.TOTAL_PAGES_COUNT,
    shortCode: PRINT_MANAGER_BANK_SHORT_CODES.BAC,
  },
  [SELECTED_BANK_CODES.BNCR]: {
    code: SELECTED_BANK_CODES.BNCR,
    label: esCR.printManager.banks.bncr.label,
    pageCount: PRINT_MANAGER_PAGE_COUNTS.TOTAL_PAGES_COUNT,
    shortCode: PRINT_MANAGER_BANK_SHORT_CODES.BNC,
  },
  [SELECTED_BANK_CODES.CARRO_FACIL]: {
    code: SELECTED_BANK_CODES.CARRO_FACIL,
    label: esCR.printManager.banks.carro_facil.label,
    pageCount: PRINT_MANAGER_PAGE_COUNTS.TOTAL_PAGES_COUNT,
    shortCode: PRINT_MANAGER_BANK_SHORT_CODES.CF,
  },
  [SELECTED_BANK_CODES.PROMERICA]: {
    code: SELECTED_BANK_CODES.PROMERICA,
    label: esCR.printManager.banks.promerica.label,
    pageCount: PRINT_MANAGER_PAGE_COUNTS.TOTAL_PAGES_COUNT,
    shortCode: PRINT_MANAGER_BANK_SHORT_CODES.PRO,
  },
  [SELECTED_BANK_CODES.SCOTIABANK]: {
    code: SELECTED_BANK_CODES.SCOTIABANK,
    label: esCR.printManager.banks.scotiabank.label,
    pageCount: PRINT_MANAGER_PAGE_COUNTS.TOTAL_PAGES_COUNT,
    shortCode: PRINT_MANAGER_BANK_SHORT_CODES.SCO,
  },
} as const;

export const PRINT_MANAGER_CURRENCY_CODES = {
  CRC: 'CRC',
  USD: 'USD',
} as const;

export const PRINT_MANAGER_CURRENCY_SYMBOLS = {
  CRC: '₡',
  USD: '$',
} as const;

export const PRINT_MANAGER_DATE_LIMITS = {
  // America/Costa_Rica observes fixed UTC-6 year-round with no DST.
  COSTA_RICA_UTC_OFFSET_MS: -21600000,
  DATE_ONLY_PATTERN: /^(\d{4})-(\d{2})-(\d{2})$/,
  DD_MM_YYYY_PATTERN: /^(\d{2})[-/](\d{2})[-/](\d{4})$/,
  HOURS_PER_HALF_DAY: 12,
  MAX_CALENDAR_MONTH: 12,
  MAX_HOUR: 23,
  MAX_MINUTE_OR_SECOND: 59,
  MIDNIGHT_HOUR: 0,
  MIN_CALENDAR_DAY: 1,
  MIN_CALENDAR_MONTH: 1,
  MIN_TIME_VALUE: 0,
  PAD_WIDTH_CHARS: 2,
  PAD_ZERO_CHAR: '0',
  STRICT_ISO_TIMESTAMP_PATTERN:
    /^(\d{4})-(\d{2})-(\d{2})[Tt ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?(?:([Zz])|([+-])(\d{2})(?::?(\d{2}))?)?$/,
  UTC_EPOCH_ZERO_MS: 0,
} as const;

export const PRINT_MANAGER_DB_COLUMNS = {
  CREATED_AT: 'created_at',
  ID: 'id',
  PAYLOAD: 'payload',
  REGIME: 'regime',
  SELECTED_BANKS: 'selected_banks',
  STATUS: 'status',
  TEMPLATE_VERSION: 'template_version',
  USER_ID: 'user_id',
} as const;

export const PRINT_MANAGER_DB_TABLES = {
  CREDIT_APPLICATIONS: 'credit_applications',
} as const;

export const PRINT_MANAGER_ERROR_CLASSIFICATION = {
  AUTH_CODES: ['PGRST301', 'PGRST302'] as readonly string[],
  AUTH_HTTP_STATUSES: [401, 403] as readonly number[],
  AUTH_MESSAGE_PATTERNS: [
    'auth session missing',
    'invalid jwt',
    'invalid token',
    'jwt',
    'not authenticated',
    'refresh token',
    'session expired',
    'session missing',
    'token expired',
    'unauthorized',
  ] as readonly string[],
  AUTH_NAMES: ['AuthApiError', 'AuthSessionMissingError'] as readonly string[],
  ERROR_NAME: 'PrintManagerServiceError',
  NETWORK_CODES: [
    'ECONNABORTED',
    'ECONNREFUSED',
    'ECONNRESET',
    'EHOSTUNREACH',
    'ENETUNREACH',
    'ENOTFOUND',
    'ERR_NETWORK',
    'ETIMEDOUT',
  ] as readonly string[],
  NETWORK_MESSAGE_PATTERNS: [
    'econnrefused',
    'econnreset',
    'enotfound',
    'err_network',
    'etimedout',
    'failed to fetch',
    'network error',
    'network request failed',
    'offline',
    'socket hang up',
  ] as readonly string[],
  NETWORK_NAMES: ['FetchError'] as readonly string[],
  NOT_FOUND_CODES: ['PGRST116'] as readonly string[],
  NOT_FOUND_HTTP_STATUSES: [404, 406] as readonly number[],
  NOT_FOUND_MESSAGE_PATTERNS: [
    '0 rows',
    'multiple (or no) rows returned',
    'no rows',
    'not found',
  ] as readonly string[],
} as const;

export const PRINT_MANAGER_ERROR_CODES = {
  AUTH_REQUIRED: 'AUTH_REQUIRED',
  INVALID_DOSSIER_ID: 'INVALID_DOSSIER_ID',
  LOAD_FAILED: 'LOAD_FAILED',
  NETWORK_ERROR: 'NETWORK_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  PRINT_BLOCKED: 'PRINT_BLOCKED',
  PRINT_FAILED: 'PRINT_FAILED',
  TIMEOUT: 'TIMEOUT',
} as const;

export const PRINT_MANAGER_EVENT_NAMES = {
  ABORT: 'abort',
} as const;

export const PRINT_MANAGER_FETCH_MODES = {
  INITIAL: 'initial',
  REFRESH: 'refresh',
  RETRY: 'retry',
} as const;

export const PRINT_MANAGER_FORMATTING_NUMBERS = {
  CURRENCY_DECIMAL_PLACES: 2,
  DOWN_PAYMENT_DECIMAL_SCALE: 10,
  EMPTY_COUNT: 0,
  IBAN_GROUP_SIZE_CHARS: 4,
  MIN_POSITIVE_VALUE: 0,
  PERCENT_MULTIPLIER: 100,
  REQUEST_TIMEOUT_MS: 15000,
  SINGULAR_COUNT: 1,
} as const;

export const PRINT_MANAGER_INTERNAL_STRINGS = {
  ABORT_ERROR_NAME: 'AbortError',
  COMMA_CHAR: ',',
  DATE_DELIMITER: '-',
  DATE_TIME_SEPARATOR: ', ',
  DEFAULT_MINUTE_PADDING: '00',
  DEFAULT_SECOND_PART: '00',
  DOT_CHAR: '.',
  EMPTY: '',
  FALLBACK_REGIME_KEY: 'default',
  FRACTIONAL_PREFIX: '.',
  IBAN_GROUP_SEPARATOR: ' ',
  LOG_DOSSIER_NOT_FOUND:
    '[printManager.service] Credit application dossier not found for id:',
  LOG_FETCH_FAILED:
    '[printManager.service] Handled error fetching dossier for print manager:',
  LOG_FETCH_UNEXPECTED:
    '[printManager.service] Unexpected error fetching dossier for print manager:',
  LOG_PRINT_FAILED: '[usePrintManagerViewModel] Print execution failed:',
  MINUS_SIGN: '-',
  PERCENT_SUFFIX: '%',
  SPACE: ' ',
  THOUSANDS_DOT: '.',
  TIME_SEPARATOR: ':',
  UTC_TIME_SEPARATOR: 'T',
  UTC_ZULU_SUFFIX: 'Z',
} as const;

export const PRINT_MANAGER_PAGE_NUMBERS = {
  MAX_PAGE: 4,
  MIN_PAGE: 1,
  PAGE_1: 1,
  PAGE_2: 2,
  PAGE_3: 3,
  PAGE_4: 4,
} as const;

export const PRINT_MANAGER_PATTERNS = {
  IBAN_CHUNK_REGEX: /.{1,4}/g,
  IBAN_STRIP_SEPARATORS_REGEX: /[\s-]+/g,
  LEADING_ZEROS_REGEX: /^0+(?=\d)/,
  NUMERIC_ONLY_REGEX: /^\d+$/,
  SINGLE_DOT_FLOAT_REGEX: /^\d+\.\d{1,2}$/,
  THOUSANDS_GROUP_REGEX: /\B(?=(\d{3})+(?!\d))/g,
} as const;

export const PRINT_MANAGER_REGIMES = {
  LEGAL: 'legal',
  PHYSICAL: 'physical',
} as const;

export const PRINT_MANAGER_SELECT_COLUMNS =
  'id, user_id, regime, status, template_version, selected_banks, payload, created_at' as const;

export const PRINT_MANAGER_TEMPLATE_TOKENS = {
  COUNT: '{{count}}',
  CURRENT: '{{current}}',
  TOTAL: '{{total}}',
} as const;

export const PRINT_MANAGER_WIZARD_SPECIAL_VALUES = {
  ECONOMIC_SECTOR_OTHER: 'Otro',
  NATIONALITY_OTHER: 'other',
  VEHICLE_BENEFICIARY_SAME_HOLDER: 'same_holder',
  VEHICLE_BENEFICIARY_THIRD_PARTY: 'third_party',
} as const;
