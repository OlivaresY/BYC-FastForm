import type { SupabaseClient } from '@supabase/supabase-js';
import {
  BANK_KEY_TO_CODE_MAP,
  type MasterCreditApplicationPayload,
  type SelectedBankCode,
} from '@/features/credit-wizard/types';
import { esCR } from '@/shared/i18n';
import { supabase } from '@/shared/lib/supabaseClient';
import {
  PRINT_MANAGER_ANNEX_IDS,
  PRINT_MANAGER_APPLICATION_STATUSES,
  PRINT_MANAGER_BANK_CONFIG,
  PRINT_MANAGER_BANK_ORDER,
  PRINT_MANAGER_CURRENCY_CODES,
  PRINT_MANAGER_CURRENCY_SYMBOLS,
  PRINT_MANAGER_DATE_LIMITS,
  PRINT_MANAGER_DB_COLUMNS,
  PRINT_MANAGER_DB_TABLES,
  PRINT_MANAGER_ERROR_CLASSIFICATION,
  PRINT_MANAGER_ERROR_CODES,
  PRINT_MANAGER_EVENT_NAMES,
  PRINT_MANAGER_FORMATTING_NUMBERS,
  PRINT_MANAGER_INTERNAL_STRINGS,
  PRINT_MANAGER_PATTERNS,
  PRINT_MANAGER_REGIMES,
  PRINT_MANAGER_SELECT_COLUMNS,
  PRINT_MANAGER_WIZARD_SPECIAL_VALUES,
} from '../constants';
import type {
  ApplicationStatus,
  CreditApplicationRegime,
  PrintManagerAnnexItem,
  PrintManagerBankOption,
  PrintManagerCreditApplicationRow,
  PrintManagerDeclarationsSummary,
  PrintManagerDossierDetail,
  PrintManagerErrorCode,
  PrintManagerVehicleFinancingSummary,
} from '../types';

export type PrintManagerCopy = typeof esCR.printManager;

type PhysicalPayload = Extract<
  MasterCreditApplicationPayload,
  { regime: 'physical' }
>;
type LegalPayload = Extract<
  MasterCreditApplicationPayload,
  { regime: 'legal' }
>;
type BankAuthorizationsFormValues =
  MasterCreditApplicationPayload['bankAuthorizations'];
type VehicleCreditFormValues = MasterCreditApplicationPayload['vehicleCredit'];
type PhysicalApplicantStepData = PhysicalPayload['applicant'];
type LegalApplicantStepData = LegalPayload['applicant'];
type PhysicalPersonContact = PhysicalPayload['contact'];
type LegalEntityContact = LegalPayload['contact'];

interface SelectSingleApplicationQueryResponse {
  data: unknown;
  error: unknown;
}

interface AbortableSingleQuery
  extends PromiseLike<SelectSingleApplicationQueryResponse> {
  abortSignal?: (
    signal: AbortSignal,
  ) => PromiseLike<SelectSingleApplicationQueryResponse>;
}

interface SingleRowFilterQuery {
  maybeSingle?: () => AbortableSingleQuery;
  single?: () => AbortableSingleQuery;
}

const isPlainObject = (
  value: unknown,
): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const resolveErrorMessageForCode = (
  code: PrintManagerErrorCode,
  copy: PrintManagerCopy = esCR.printManager,
): string => {
  switch (code) {
    case PRINT_MANAGER_ERROR_CODES.AUTH_REQUIRED:
      return copy.errors.authRequired;
    case PRINT_MANAGER_ERROR_CODES.INVALID_DOSSIER_ID:
      return copy.errors.invalidDossierId;
    case PRINT_MANAGER_ERROR_CODES.NETWORK_ERROR:
      return copy.errors.networkError;
    case PRINT_MANAGER_ERROR_CODES.NOT_FOUND:
      return copy.errors.notFound;
    case PRINT_MANAGER_ERROR_CODES.PRINT_BLOCKED:
      return copy.errors.printBlocked;
    case PRINT_MANAGER_ERROR_CODES.PRINT_FAILED:
      return copy.errors.printFailed;
    case PRINT_MANAGER_ERROR_CODES.TIMEOUT:
      return copy.errors.timeoutError;
    case PRINT_MANAGER_ERROR_CODES.LOAD_FAILED:
    default:
      return copy.errors.loadFailed;
  }
};

export class PrintManagerServiceError extends Error {
  public readonly code: PrintManagerErrorCode;

  public constructor(code: PrintManagerErrorCode, message?: string) {
    super(message ?? resolveErrorMessageForCode(code));
    this.name = PRINT_MANAGER_ERROR_CLASSIFICATION.ERROR_NAME;
    this.code = code;
    Object.setPrototypeOf(this, PrintManagerServiceError.prototype);
  }
}

export const isPrintManagerServiceError = (
  error: unknown,
): error is PrintManagerServiceError =>
  error instanceof PrintManagerServiceError ||
  (error instanceof Error &&
    error.name === PRINT_MANAGER_ERROR_CLASSIFICATION.ERROR_NAME &&
    'code' in error);

const createAbortError = (): Error => {
  const abortError = new Error(PRINT_MANAGER_INTERNAL_STRINGS.ABORT_ERROR_NAME);
  abortError.name = PRINT_MANAGER_INTERNAL_STRINGS.ABORT_ERROR_NAME;
  return abortError;
};

const isAbortError = (error: unknown): boolean =>
  (error instanceof Error &&
    error.name === PRINT_MANAGER_INTERNAL_STRINGS.ABORT_ERROR_NAME) ||
  (isPlainObject(error) &&
    error.name === PRINT_MANAGER_INTERNAL_STRINGS.ABORT_ERROR_NAME);

const extractErrorDetails = (
  rawError: unknown,
): { code: string; message: string; name: string; status: number | null } => {
  if (rawError instanceof Error) {
    const errorRecord = rawError as Error & { code?: unknown; status?: unknown };
    return {
      code:
        typeof errorRecord.code === 'string'
          ? errorRecord.code.trim()
          : PRINT_MANAGER_INTERNAL_STRINGS.EMPTY,
      message: rawError.message,
      name: rawError.name,
      status: typeof errorRecord.status === 'number' ? errorRecord.status : null,
    };
  }

  if (isPlainObject(rawError)) {
    const status =
      typeof rawError.status === 'number'
        ? rawError.status
        : typeof rawError.statusCode === 'number'
          ? rawError.statusCode
          : null;

    return {
      code:
        typeof rawError.code === 'string'
          ? rawError.code.trim()
          : PRINT_MANAGER_INTERNAL_STRINGS.EMPTY,
      message:
        typeof rawError.message === 'string'
          ? rawError.message
          : typeof rawError.details === 'string'
            ? rawError.details
            : PRINT_MANAGER_INTERNAL_STRINGS.EMPTY,
      name:
        typeof rawError.name === 'string'
          ? rawError.name
          : PRINT_MANAGER_INTERNAL_STRINGS.EMPTY,
      status,
    };
  }

  return {
    code: PRINT_MANAGER_INTERNAL_STRINGS.EMPTY,
    message: PRINT_MANAGER_INTERNAL_STRINGS.EMPTY,
    name: PRINT_MANAGER_INTERNAL_STRINGS.EMPTY,
    status: null,
  };
};

const classifySupabaseError = (rawError: unknown): PrintManagerServiceError => {
  if (isPrintManagerServiceError(rawError)) {
    return rawError;
  }

  const details = extractErrorDetails(rawError);
  const normalizedCode = details.code.toUpperCase();
  const normalizedMessage = details.message.toLowerCase();

  const isAuthError =
    (details.status !== null &&
      PRINT_MANAGER_ERROR_CLASSIFICATION.AUTH_HTTP_STATUSES.includes(
        details.status,
      )) ||
    PRINT_MANAGER_ERROR_CLASSIFICATION.AUTH_NAMES.includes(details.name) ||
    PRINT_MANAGER_ERROR_CLASSIFICATION.AUTH_CODES.includes(normalizedCode) ||
    PRINT_MANAGER_ERROR_CLASSIFICATION.AUTH_MESSAGE_PATTERNS.some((pattern) =>
      normalizedMessage.includes(pattern),
    );

  if (isAuthError) {
    return new PrintManagerServiceError(
      PRINT_MANAGER_ERROR_CODES.AUTH_REQUIRED,
    );
  }

  const isNotFoundError =
    (details.status !== null &&
      PRINT_MANAGER_ERROR_CLASSIFICATION.NOT_FOUND_HTTP_STATUSES.includes(
        details.status,
      )) ||
    PRINT_MANAGER_ERROR_CLASSIFICATION.NOT_FOUND_CODES.includes(
      normalizedCode,
    ) ||
    PRINT_MANAGER_ERROR_CLASSIFICATION.NOT_FOUND_MESSAGE_PATTERNS.some(
      (pattern) => normalizedMessage.includes(pattern),
    );

  if (isNotFoundError) {
    return new PrintManagerServiceError(PRINT_MANAGER_ERROR_CODES.NOT_FOUND);
  }

  const isNetworkError =
    PRINT_MANAGER_ERROR_CLASSIFICATION.NETWORK_NAMES.includes(details.name) ||
    PRINT_MANAGER_ERROR_CLASSIFICATION.NETWORK_CODES.includes(normalizedCode) ||
    PRINT_MANAGER_ERROR_CLASSIFICATION.NETWORK_MESSAGE_PATTERNS.some(
      (pattern) => normalizedMessage.includes(pattern),
    );

  if (isNetworkError) {
    return new PrintManagerServiceError(
      PRINT_MANAGER_ERROR_CODES.NETWORK_ERROR,
    );
  }

  return new PrintManagerServiceError(PRINT_MANAGER_ERROR_CODES.LOAD_FAILED);
};

const readNonEmptyString = (value: unknown, fallback: string): string => {
  if (typeof value !== 'string') {
    return fallback;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : fallback;
};

const joinNonEmptySegments = (
  segments: readonly unknown[],
  fallback: string,
): string => {
  const cleaned = segments
    .map((segment) =>
      typeof segment === 'string'
        ? segment.trim()
        : PRINT_MANAGER_INTERNAL_STRINGS.EMPTY,
    )
    .filter((segment) => segment.length > 0);

  return cleaned.length > 0
    ? cleaned.join(PRINT_MANAGER_INTERNAL_STRINGS.SPACE)
    : fallback;
};

const resolveMappedLabel = (
  rawValue: unknown,
  labelMap: Readonly<Record<string, string>>,
  fallback: string,
): string => {
  const trimmed = readNonEmptyString(
    rawValue,
    PRINT_MANAGER_INTERNAL_STRINGS.EMPTY,
  );
  if (trimmed.length === 0) {
    return fallback;
  }

  if (Object.prototype.hasOwnProperty.call(labelMap, trimmed)) {
    return labelMap[trimmed];
  }

  return trimmed;
};

const isValidCalendarDate = (
  year: number,
  month: number,
  day: number,
): boolean => {
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < PRINT_MANAGER_DATE_LIMITS.MIN_CALENDAR_MONTH ||
    month > PRINT_MANAGER_DATE_LIMITS.MAX_CALENDAR_MONTH ||
    day < PRINT_MANAGER_DATE_LIMITS.MIN_CALENDAR_DAY
  ) {
    return false;
  }

  const monthIndex = month - PRINT_MANAGER_DATE_LIMITS.MIN_CALENDAR_MONTH;
  const validatedDate = new Date(PRINT_MANAGER_DATE_LIMITS.UTC_EPOCH_ZERO_MS);
  validatedDate.setUTCFullYear(year, monthIndex, day);

  return (
    validatedDate.getUTCFullYear() === year &&
    validatedDate.getUTCMonth() === monthIndex &&
    validatedDate.getUTCDate() === day
  );
};

const formatDateComponents = (
  year: number,
  monthIndex: number,
  day: number,
  copy: PrintManagerCopy,
): string => {
  const monthShort = copy.dates.monthsShort[monthIndex];
  if (!monthShort || !Number.isInteger(year) || !Number.isInteger(day)) {
    return copy.empty.notRegistered;
  }

  const paddedDay = String(day).padStart(
    PRINT_MANAGER_DATE_LIMITS.PAD_WIDTH_CHARS,
    PRINT_MANAGER_DATE_LIMITS.PAD_ZERO_CHAR,
  );

  return `${paddedDay}${PRINT_MANAGER_INTERNAL_STRINGS.SPACE}${monthShort}${PRINT_MANAGER_INTERNAL_STRINGS.SPACE}${year}`;
};

const parseTimestampToCostaRicaDate = (trimmedDate: string): Date | null => {
  const match =
    PRINT_MANAGER_DATE_LIMITS.STRICT_ISO_TIMESTAMP_PATTERN.exec(trimmedDate);
  if (!match) {
    return null;
  }

  const [
    ,
    yearStr,
    monthStr,
    dayStr,
    hourStr,
    minuteStr,
    secondStr,
    fractionalDigits,
    zuluIndicator,
    offsetSign,
    offsetHourStr,
    offsetMinuteStr,
  ] = match;

  if (!yearStr || !monthStr || !dayStr || !hourStr || !minuteStr) {
    return null;
  }

  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const hour = Number(hourStr);
  const minute = Number(minuteStr);
  const second = secondStr
    ? Number(secondStr)
    : PRINT_MANAGER_DATE_LIMITS.MIN_TIME_VALUE;

  if (
    !isValidCalendarDate(year, month, day) ||
    hour > PRINT_MANAGER_DATE_LIMITS.MAX_HOUR ||
    minute > PRINT_MANAGER_DATE_LIMITS.MAX_MINUTE_OR_SECOND ||
    second > PRINT_MANAGER_DATE_LIMITS.MAX_MINUTE_OR_SECOND
  ) {
    return null;
  }

  let timezoneSuffix: string = PRINT_MANAGER_INTERNAL_STRINGS.UTC_ZULU_SUFFIX;
  if (!zuluIndicator && offsetSign && offsetHourStr) {
    const offsetHour = Number(offsetHourStr);
    const resolvedOffsetMinuteStr =
      offsetMinuteStr ?? PRINT_MANAGER_INTERNAL_STRINGS.DEFAULT_MINUTE_PADDING;
    const offsetMinute = Number(resolvedOffsetMinuteStr);

    if (
      offsetHour > PRINT_MANAGER_DATE_LIMITS.MAX_HOUR ||
      offsetMinute > PRINT_MANAGER_DATE_LIMITS.MAX_MINUTE_OR_SECOND
    ) {
      return null;
    }

    timezoneSuffix = `${offsetSign}${offsetHourStr}${PRINT_MANAGER_INTERNAL_STRINGS.TIME_SEPARATOR}${resolvedOffsetMinuteStr}`;
  }

  const resolvedSecondStr =
    secondStr ?? PRINT_MANAGER_INTERNAL_STRINGS.DEFAULT_SECOND_PART;
  const fractionalSuffix = fractionalDigits
    ? `${PRINT_MANAGER_INTERNAL_STRINGS.FRACTIONAL_PREFIX}${fractionalDigits}`
    : PRINT_MANAGER_INTERNAL_STRINGS.EMPTY;

  const normalizedIsoTimestamp = `${yearStr}${PRINT_MANAGER_INTERNAL_STRINGS.DATE_DELIMITER}${monthStr}${PRINT_MANAGER_INTERNAL_STRINGS.DATE_DELIMITER}${dayStr}${PRINT_MANAGER_INTERNAL_STRINGS.UTC_TIME_SEPARATOR}${hourStr}${PRINT_MANAGER_INTERNAL_STRINGS.TIME_SEPARATOR}${minuteStr}${PRINT_MANAGER_INTERNAL_STRINGS.TIME_SEPARATOR}${resolvedSecondStr}${fractionalSuffix}${timezoneSuffix}`;

  const parsedTimestampMs = Date.parse(normalizedIsoTimestamp);
  if (Number.isNaN(parsedTimestampMs)) {
    return null;
  }

  const costaRicaDate = new Date(
    parsedTimestampMs + PRINT_MANAGER_DATE_LIMITS.COSTA_RICA_UTC_OFFSET_MS,
  );
  return Number.isNaN(costaRicaDate.getTime()) ? null : costaRicaDate;
};

export const formatPrintManagerDate = (
  rawDate: unknown,
  copy: PrintManagerCopy = esCR.printManager,
): string => {
  if (typeof rawDate !== 'string') {
    return copy.empty.notRegistered;
  }

  const trimmedDate = rawDate.trim();
  if (trimmedDate.length === 0) {
    return copy.empty.notRegistered;
  }

  const ddMmYyyyMatch =
    PRINT_MANAGER_DATE_LIMITS.DD_MM_YYYY_PATTERN.exec(trimmedDate);
  if (ddMmYyyyMatch) {
    const day = Number(ddMmYyyyMatch[1]);
    const month = Number(ddMmYyyyMatch[2]);
    const year = Number(ddMmYyyyMatch[3]);

    if (!isValidCalendarDate(year, month, day)) {
      return copy.empty.notRegistered;
    }

    return formatDateComponents(
      year,
      month - PRINT_MANAGER_DATE_LIMITS.MIN_CALENDAR_MONTH,
      day,
      copy,
    );
  }

  const dateOnlyMatch =
    PRINT_MANAGER_DATE_LIMITS.DATE_ONLY_PATTERN.exec(trimmedDate);
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]);
    const day = Number(dateOnlyMatch[3]);

    if (!isValidCalendarDate(year, month, day)) {
      return copy.empty.notRegistered;
    }

    return formatDateComponents(
      year,
      month - PRINT_MANAGER_DATE_LIMITS.MIN_CALENDAR_MONTH,
      day,
      copy,
    );
  }

  const costaRicaDate = parseTimestampToCostaRicaDate(trimmedDate);
  if (!costaRicaDate) {
    return copy.empty.notRegistered;
  }

  return formatDateComponents(
    costaRicaDate.getUTCFullYear(),
    costaRicaDate.getUTCMonth(),
    costaRicaDate.getUTCDate(),
    copy,
  );
};

export const formatPrintManagerDateTime = (
  rawDate: unknown,
  copy: PrintManagerCopy = esCR.printManager,
): string => {
  if (typeof rawDate !== 'string') {
    return copy.empty.notRegistered;
  }

  const trimmedDate = rawDate.trim();
  if (trimmedDate.length === 0) {
    return copy.empty.notRegistered;
  }

  if (
    PRINT_MANAGER_DATE_LIMITS.DATE_ONLY_PATTERN.test(trimmedDate) ||
    PRINT_MANAGER_DATE_LIMITS.DD_MM_YYYY_PATTERN.test(trimmedDate)
  ) {
    return formatPrintManagerDate(trimmedDate, copy);
  }

  const costaRicaDate = parseTimestampToCostaRicaDate(trimmedDate);
  if (!costaRicaDate) {
    return copy.empty.notRegistered;
  }

  const formattedDate = formatDateComponents(
    costaRicaDate.getUTCFullYear(),
    costaRicaDate.getUTCMonth(),
    costaRicaDate.getUTCDate(),
    copy,
  );

  if (formattedDate === copy.empty.notRegistered) {
    return copy.empty.notRegistered;
  }

  const hours24 = costaRicaDate.getUTCHours();
  const minutes = costaRicaDate.getUTCMinutes();
  const periodLabel =
    hours24 >= PRINT_MANAGER_DATE_LIMITS.HOURS_PER_HALF_DAY
      ? copy.dates.pmLabel
      : copy.dates.amLabel;
  const remainderHour = hours24 % PRINT_MANAGER_DATE_LIMITS.HOURS_PER_HALF_DAY;
  const hour12 =
    remainderHour === PRINT_MANAGER_DATE_LIMITS.MIDNIGHT_HOUR
      ? PRINT_MANAGER_DATE_LIMITS.HOURS_PER_HALF_DAY
      : remainderHour;
  const paddedHour = String(hour12).padStart(
    PRINT_MANAGER_DATE_LIMITS.PAD_WIDTH_CHARS,
    PRINT_MANAGER_DATE_LIMITS.PAD_ZERO_CHAR,
  );
  const paddedMinute = String(minutes).padStart(
    PRINT_MANAGER_DATE_LIMITS.PAD_WIDTH_CHARS,
    PRINT_MANAGER_DATE_LIMITS.PAD_ZERO_CHAR,
  );

  return `${formattedDate}${PRINT_MANAGER_INTERNAL_STRINGS.DATE_TIME_SEPARATOR}${paddedHour}${PRINT_MANAGER_INTERNAL_STRINGS.TIME_SEPARATOR}${paddedMinute}${PRINT_MANAGER_INTERNAL_STRINGS.SPACE}${periodLabel}`;
};

const parseNumericValue = (rawValue: unknown): number | null => {
  if (typeof rawValue === 'number') {
    return Number.isFinite(rawValue) ? rawValue : null;
  }

  if (typeof rawValue !== 'string') {
    return null;
  }

  const trimmed = rawValue.trim();
  if (trimmed.length === 0) {
    return null;
  }

  if (trimmed.includes(PRINT_MANAGER_INTERNAL_STRINGS.COMMA_CHAR)) {
    const clean = trimmed
      .split(PRINT_MANAGER_INTERNAL_STRINGS.DOT_CHAR)
      .join(PRINT_MANAGER_INTERNAL_STRINGS.EMPTY)
      .replace(
        PRINT_MANAGER_INTERNAL_STRINGS.COMMA_CHAR,
        PRINT_MANAGER_INTERNAL_STRINGS.DOT_CHAR,
      );
    const parsed = Number(clean);
    return Number.isFinite(parsed) ? parsed : null;
  }

  if (PRINT_MANAGER_PATTERNS.NUMERIC_ONLY_REGEX.test(trimmed)) {
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
  }

  if (PRINT_MANAGER_PATTERNS.SINGLE_DOT_FLOAT_REGEX.test(trimmed)) {
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
  }

  const strippedDots = trimmed
    .split(PRINT_MANAGER_INTERNAL_STRINGS.DOT_CHAR)
    .join(PRINT_MANAGER_INTERNAL_STRINGS.EMPTY);

  if (PRINT_MANAGER_PATTERNS.NUMERIC_ONLY_REGEX.test(strippedDots)) {
    const parsed = Number(strippedDots);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
};

const resolveCurrencySymbol = (rawCurrency: unknown): string => {
  if (rawCurrency === PRINT_MANAGER_CURRENCY_CODES.USD) {
    return PRINT_MANAGER_CURRENCY_SYMBOLS.USD;
  }
  if (rawCurrency === PRINT_MANAGER_CURRENCY_CODES.CRC) {
    return PRINT_MANAGER_CURRENCY_SYMBOLS.CRC;
  }
  return PRINT_MANAGER_INTERNAL_STRINGS.EMPTY;
};

const formatCurrencyLabel = (
  rawCurrency: unknown,
  copy: PrintManagerCopy,
): string => {
  if (rawCurrency === PRINT_MANAGER_CURRENCY_CODES.USD) {
    return esCR.common.catalogs.currencies.USD;
  }
  if (rawCurrency === PRINT_MANAGER_CURRENCY_CODES.CRC) {
    return esCR.common.catalogs.currencies.CRC;
  }
  return readNonEmptyString(rawCurrency, copy.empty.notRegistered);
};

export const formatPrintManagerCurrency = (
  rawValue: unknown,
  rawCurrency: unknown,
  copy: PrintManagerCopy = esCR.printManager,
): string => {
  const parsed = parseNumericValue(rawValue);
  if (parsed === null) {
    return copy.empty.notRegistered;
  }

  const sign =
    parsed < PRINT_MANAGER_FORMATTING_NUMBERS.MIN_POSITIVE_VALUE
      ? PRINT_MANAGER_INTERNAL_STRINGS.MINUS_SIGN
      : PRINT_MANAGER_INTERNAL_STRINGS.EMPTY;
  const symbol = resolveCurrencySymbol(rawCurrency);
  const absoluteValue = Math.abs(parsed);

  if (Number.isInteger(absoluteValue)) {
    const formattedInt = String(absoluteValue).replace(
      PRINT_MANAGER_PATTERNS.THOUSANDS_GROUP_REGEX,
      PRINT_MANAGER_INTERNAL_STRINGS.THOUSANDS_DOT,
    );
    return `${sign}${symbol}${formattedInt}`;
  }

  const [integerPart, decimalPart] = absoluteValue
    .toFixed(PRINT_MANAGER_FORMATTING_NUMBERS.CURRENCY_DECIMAL_PLACES)
    .split(PRINT_MANAGER_INTERNAL_STRINGS.DOT_CHAR);
  const formattedInt = (integerPart ?? PRINT_MANAGER_INTERNAL_STRINGS.EMPTY)
    .replace(
      PRINT_MANAGER_PATTERNS.LEADING_ZEROS_REGEX,
      PRINT_MANAGER_INTERNAL_STRINGS.EMPTY,
    )
    .replace(
      PRINT_MANAGER_PATTERNS.THOUSANDS_GROUP_REGEX,
      PRINT_MANAGER_INTERNAL_STRINGS.THOUSANDS_DOT,
    );

  return `${sign}${symbol}${formattedInt}${PRINT_MANAGER_INTERNAL_STRINGS.COMMA_CHAR}${decimalPart ?? PRINT_MANAGER_INTERNAL_STRINGS.EMPTY}`;
};

export const formatPrintManagerDownPaymentPercent = (
  rawVehicleValue: unknown,
  rawDownPayment: unknown,
  copy: PrintManagerCopy = esCR.printManager,
): string => {
  const vehicleValue = parseNumericValue(rawVehicleValue);
  const downPayment = parseNumericValue(rawDownPayment);

  if (
    vehicleValue === null ||
    downPayment === null ||
    vehicleValue <= PRINT_MANAGER_FORMATTING_NUMBERS.MIN_POSITIVE_VALUE ||
    downPayment < PRINT_MANAGER_FORMATTING_NUMBERS.MIN_POSITIVE_VALUE
  ) {
    return copy.empty.notRegistered;
  }

  const rawPercent =
    (downPayment / vehicleValue) *
    PRINT_MANAGER_FORMATTING_NUMBERS.PERCENT_MULTIPLIER;
  const roundedPercent =
    Math.round(
      rawPercent * PRINT_MANAGER_FORMATTING_NUMBERS.DOWN_PAYMENT_DECIMAL_SCALE,
    ) / PRINT_MANAGER_FORMATTING_NUMBERS.DOWN_PAYMENT_DECIMAL_SCALE;

  const formattedPercent = Number.isInteger(roundedPercent)
    ? String(roundedPercent)
    : String(roundedPercent).replace(
        PRINT_MANAGER_INTERNAL_STRINGS.DOT_CHAR,
        PRINT_MANAGER_INTERNAL_STRINGS.COMMA_CHAR,
      );

  return `${formattedPercent}${PRINT_MANAGER_INTERNAL_STRINGS.PERCENT_SUFFIX}`;
};

export const formatPrintManagerIban = (
  rawIban: unknown,
  fallback: string = esCR.printManager.empty.notRegistered,
): string => {
  if (typeof rawIban !== 'string') {
    return fallback;
  }

  const normalized = rawIban
    .replace(
      PRINT_MANAGER_PATTERNS.IBAN_STRIP_SEPARATORS_REGEX,
      PRINT_MANAGER_INTERNAL_STRINGS.EMPTY,
    )
    .toUpperCase();

  if (normalized.length === 0) {
    return fallback;
  }

  const chunks = normalized.match(PRINT_MANAGER_PATTERNS.IBAN_CHUNK_REGEX);
  return chunks
    ? chunks.join(PRINT_MANAGER_INTERNAL_STRINGS.IBAN_GROUP_SEPARATOR)
    : normalized;
};

const formatTermMonths = (
  rawTerm: unknown,
  copy: PrintManagerCopy,
): string => {
  if (typeof rawTerm === 'number') {
    if (
      Number.isFinite(rawTerm) &&
      rawTerm > PRINT_MANAGER_FORMATTING_NUMBERS.MIN_POSITIVE_VALUE
    ) {
      return `${Math.floor(rawTerm)}${PRINT_MANAGER_INTERNAL_STRINGS.SPACE}${copy.fields.monthsUnit}`;
    }
    return copy.empty.notRegistered;
  }

  if (typeof rawTerm === 'string') {
    const trimmed = rawTerm.trim();
    if (trimmed.length === 0) {
      return copy.empty.notRegistered;
    }

    if (PRINT_MANAGER_PATTERNS.NUMERIC_ONLY_REGEX.test(trimmed)) {
      const months = Number(trimmed);
      return months > PRINT_MANAGER_FORMATTING_NUMBERS.MIN_POSITIVE_VALUE
        ? `${months}${PRINT_MANAGER_INTERNAL_STRINGS.SPACE}${copy.fields.monthsUnit}`
        : copy.empty.notRegistered;
    }

    return trimmed;
  }

  return copy.empty.notRegistered;
};

const resolveEmployeesCount = (
  rawCount: unknown,
  fallback: string,
): string => {
  const parsed = parseNumericValue(rawCount);
  if (
    parsed === null ||
    parsed <= PRINT_MANAGER_FORMATTING_NUMBERS.MIN_POSITIVE_VALUE
  ) {
    return fallback;
  }

  return String(Math.floor(parsed));
};

const resolvePhysicalNationality = (
  rawNationality: unknown,
  rawNationalityOther: unknown,
  copy: PrintManagerCopy,
): string => {
  const trimmedNationality = readNonEmptyString(
    rawNationality,
    PRINT_MANAGER_INTERNAL_STRINGS.EMPTY,
  );

  if (trimmedNationality.length === 0) {
    return copy.empty.notRegistered;
  }

  if (
    trimmedNationality ===
    PRINT_MANAGER_WIZARD_SPECIAL_VALUES.NATIONALITY_OTHER
  ) {
    return readNonEmptyString(
      rawNationalityOther,
      copy.labels.nationalities.other,
    );
  }

  return resolveMappedLabel(
    trimmedNationality,
    copy.labels.nationalities,
    copy.empty.notRegistered,
  );
};

const resolveEconomicSector = (
  rawSector: unknown,
  rawSectorOther: unknown,
  copy: PrintManagerCopy,
): string => {
  const trimmedSector = readNonEmptyString(
    rawSector,
    PRINT_MANAGER_INTERNAL_STRINGS.EMPTY,
  );

  if (trimmedSector.length === 0) {
    return copy.empty.notRegistered;
  }

  if (
    trimmedSector ===
    PRINT_MANAGER_WIZARD_SPECIAL_VALUES.ECONOMIC_SECTOR_OTHER
  ) {
    return readNonEmptyString(
      rawSectorOther,
      PRINT_MANAGER_WIZARD_SPECIAL_VALUES.ECONOMIC_SECTOR_OTHER,
    );
  }

  return resolveMappedLabel(
    trimmedSector,
    esCR.common.catalogs.economicSectors,
    copy.empty.notRegistered,
  );
};

const resolveRegime = (
  row: PrintManagerCreditApplicationRow,
  rawPayload?: Partial<MasterCreditApplicationPayload>,
): CreditApplicationRegime => {
  const candidate =
    row.regime ??
    rawPayload?.regime ??
    (isPlainObject(rawPayload?.applicant)
      ? rawPayload.applicant.regime
      : undefined);

  return candidate === PRINT_MANAGER_REGIMES.LEGAL
    ? PRINT_MANAGER_REGIMES.LEGAL
    : PRINT_MANAGER_REGIMES.PHYSICAL;
};

const resolveApplicationStatus = (
  row: PrintManagerCreditApplicationRow,
  rawPayload?: Partial<MasterCreditApplicationPayload>,
): ApplicationStatus => {
  const validStatuses = new Set<string>(
    Object.values(PRINT_MANAGER_APPLICATION_STATUSES),
  );
  if (typeof row.status === 'string' && validStatuses.has(row.status)) {
    return row.status;
  }
  if (
    typeof rawPayload?.status === 'string' &&
    validStatuses.has(rawPayload.status)
  ) {
    return rawPayload.status;
  }
  return PRINT_MANAGER_APPLICATION_STATUSES.PENDING;
};

const resolveApprovalLockReason = (
  status: ApplicationStatus,
  copy: PrintManagerCopy,
): string | null => {
  switch (status) {
    case PRINT_MANAGER_APPLICATION_STATUSES.APPROVED:
      return null;
    case PRINT_MANAGER_APPLICATION_STATUSES.REJECTED:
      return copy.approvalLock.rejectedMessage;
    case PRINT_MANAGER_APPLICATION_STATUSES.DRAFT:
      return copy.approvalLock.draftMessage;
    case PRINT_MANAGER_APPLICATION_STATUSES.PENDING:
    default:
      return copy.approvalLock.pendingMessage;
  }
};

const resolveSelectedBanks = (
  row: PrintManagerCreditApplicationRow,
  rawPayload?: Partial<MasterCreditApplicationPayload>,
): SelectedBankCode[] => {
  const rowBanks =
    Array.isArray(row.selected_banks) && row.selected_banks.length > 0
      ? row.selected_banks
      : undefined;
  const payloadBanks =
    rawPayload &&
    Array.isArray(rawPayload.selectedBanks) &&
    rawPayload.selectedBanks.length > 0
      ? rawPayload.selectedBanks
      : undefined;

  const uniqueBanks = new Set<SelectedBankCode>();
  const sourceBanks: unknown[] | undefined = rowBanks ?? payloadBanks;

  if (sourceBanks) {
    sourceBanks.forEach((candidate) => {
      if (typeof candidate === 'string') {
        const normalized = candidate.trim();
        if (
          normalized.length > 0 &&
          Object.prototype.hasOwnProperty.call(
            PRINT_MANAGER_BANK_CONFIG,
            normalized,
          )
        ) {
          uniqueBanks.add(normalized as SelectedBankCode);
        }
      }
    });
  }

  if (uniqueBanks.size === 0 && isPlainObject(rawPayload?.bankAuthorizations)) {
    const authFlags =
      rawPayload.bankAuthorizations as Partial<BankAuthorizationsFormValues>;
    const orderedFlagEntries = Object.entries(BANK_KEY_TO_CODE_MAP).sort(
      ([, codeA], [, codeB]) =>
        PRINT_MANAGER_BANK_ORDER.indexOf(codeA) -
        PRINT_MANAGER_BANK_ORDER.indexOf(codeB),
    );

    orderedFlagEntries.forEach(([flagKey, bankCode]) => {
      if (authFlags[flagKey as keyof BankAuthorizationsFormValues] === true) {
        uniqueBanks.add(bankCode);
      }
    });
  }

  return Array.from(uniqueBanks);
};

const buildBankOptions = (
  selectedBanks: readonly SelectedBankCode[],
): PrintManagerBankOption[] =>
  selectedBanks
    .filter((bankCode) =>
      Object.prototype.hasOwnProperty.call(PRINT_MANAGER_BANK_CONFIG, bankCode),
    )
    .map((bankCode) => {
      const config = PRINT_MANAGER_BANK_CONFIG[bankCode];
      return {
        code: config.code,
        label: config.label,
        pageCount: config.pageCount,
        shortCode: config.shortCode,
      };
    });

const buildVehicleFinancingSummary = (
  rawPayload: Partial<MasterCreditApplicationPayload> | undefined,
  copy: PrintManagerCopy,
): {
  vehicle: PrintManagerVehicleFinancingSummary;
  vehicleSummary: string;
} => {
  const vehicleCredit = isPlainObject(rawPayload?.vehicleCredit)
    ? (rawPayload.vehicleCredit as Partial<VehicleCreditFormValues>)
    : undefined;

  const marca = readNonEmptyString(
    vehicleCredit?.marca,
    copy.empty.notRegistered,
  );
  const modelo = readNonEmptyString(
    vehicleCredit?.modelo,
    copy.empty.notRegistered,
  );
  const anio = readNonEmptyString(
    vehicleCredit?.anio,
    copy.empty.notRegistered,
  );
  const color = readNonEmptyString(
    vehicleCredit?.color,
    copy.empty.notRegistered,
  );

  const currencyCode = readNonEmptyString(
    vehicleCredit?.moneda,
    copy.empty.notRegistered,
  );

  const vehicleSummary = joinNonEmptySegments(
    [vehicleCredit?.marca, vehicleCredit?.modelo, vehicleCredit?.anio],
    copy.empty.notRegistered,
  );

  return {
    vehicle: {
      anio,
      color,
      currencyCode,
      downPaymentPercent: formatPrintManagerDownPaymentPercent(
        vehicleCredit?.valor_vehiculo,
        vehicleCredit?.monto_prima,
        copy,
      ),
      marca,
      modelo,
      moneda: formatCurrencyLabel(vehicleCredit?.moneda, copy),
      montoFinanciar: formatPrintManagerCurrency(
        vehicleCredit?.monto_financiar,
        vehicleCredit?.moneda,
        copy,
      ),
      montoPrima: formatPrintManagerCurrency(
        vehicleCredit?.monto_prima,
        vehicleCredit?.moneda,
        copy,
      ),
      plazoMeses: formatTermMonths(vehicleCredit?.plazo_meses, copy),
      valorVehiculo: formatPrintManagerCurrency(
        vehicleCredit?.valor_vehiculo,
        vehicleCredit?.moneda,
        copy,
      ),
    },
    vehicleSummary,
  };
};

const buildDeclarationsSummary = (
  rawPayload: Partial<MasterCreditApplicationPayload> | undefined,
  copy: PrintManagerCopy,
): PrintManagerDeclarationsSummary => {
  const authorizations = isPlainObject(rawPayload?.bankAuthorizations)
    ? (rawPayload.bankAuthorizations as Partial<BankAuthorizationsFormValues>)
    : undefined;

  const autorizaSugefCic = authorizations?.autoriza_sugef_cic === true;
  const autorizaBurosCredito = authorizations?.autoriza_buros_credito === true;

  return {
    autorizaBurosCredito,
    autorizaSugefCic,
    burosCreditoLabel: autorizaBurosCredito
      ? copy.declarations.acceptedLabel
      : copy.declarations.declinedLabel,
    sugefCicLabel: autorizaSugefCic
      ? copy.declarations.acceptedLabel
      : copy.declarations.declinedLabel,
  };
};

const buildBeneficiarySummary = (
  applicantSection: Record<string, unknown> | undefined,
  copy: PrintManagerCopy,
) => {
  const isThirdParty =
    applicantSection?.vehicleBeneficiary ===
    PRINT_MANAGER_WIZARD_SPECIAL_VALUES.VEHICLE_BENEFICIARY_THIRD_PARTY;
  const isSelfBeneficiary = !isThirdParty;

  if (isSelfBeneficiary) {
    return {
      isSelfBeneficiary: true,
      summaryLabel: copy.beneficiary.selfHolderLabel,
      thirdPartyBirthDate: copy.empty.notApplicable,
      thirdPartyDocNumber: copy.empty.notApplicable,
      thirdPartyDocType: copy.empty.notApplicable,
      thirdPartyEmail: copy.empty.notApplicable,
      thirdPartyFullName: copy.empty.notApplicable,
      thirdPartyNationality: copy.empty.notApplicable,
      thirdPartyPhone: copy.empty.notApplicable,
      thirdPartyRelationship: copy.empty.notApplicable,
    };
  }

  return {
    isSelfBeneficiary: false,
    summaryLabel: copy.beneficiary.thirdPartyLabel,
    thirdPartyBirthDate: formatPrintManagerDate(
      applicantSection?.thirdPartyBirthDate,
      copy,
    ),
    thirdPartyDocNumber: readNonEmptyString(
      applicantSection?.thirdPartyDocNumber,
      copy.empty.notRegistered,
    ),
    thirdPartyDocType: resolveMappedLabel(
      applicantSection?.thirdPartyDocType,
      copy.labels.identificationTypes,
      copy.empty.notRegistered,
    ),
    thirdPartyEmail: readNonEmptyString(
      applicantSection?.thirdPartyEmail,
      copy.empty.notRegistered,
    ),
    thirdPartyFullName: readNonEmptyString(
      applicantSection?.thirdPartyFullName,
      copy.empty.notRegistered,
    ),
    thirdPartyNationality: resolveMappedLabel(
      applicantSection?.thirdPartyNationality,
      copy.labels.nationalities,
      copy.empty.notRegistered,
    ),
    thirdPartyPhone: readNonEmptyString(
      applicantSection?.thirdPartyPhone,
      copy.empty.notRegistered,
    ),
    thirdPartyRelationship: resolveMappedLabel(
      applicantSection?.thirdPartyRelationship,
      copy.labels.relationships,
      copy.empty.notRegistered,
    ),
  };
};

const buildAnnexChecklist = (
  regime: CreditApplicationRegime,
  copy: PrintManagerCopy,
): readonly PrintManagerAnnexItem[] => {
  if (regime === PRINT_MANAGER_REGIMES.LEGAL) {
    return [
      {
        id: PRINT_MANAGER_ANNEX_IDS.LEGAL.CORPORATE_ID,
        isRequired: true,
        label: copy.annexes.legal.corporateId,
      },
      {
        id: PRINT_MANAGER_ANNEX_IDS.LEGAL.REPRESENTATIVE_ID,
        isRequired: true,
        label: copy.annexes.legal.representativeId,
      },
      {
        id: PRINT_MANAGER_ANNEX_IDS.LEGAL.ACCOUNTING_CERTIFICATION,
        isRequired: true,
        label: copy.annexes.legal.accountingCertification,
      },
      {
        id: PRINT_MANAGER_ANNEX_IDS.LEGAL.BANK_STATEMENTS,
        isRequired: true,
        label: copy.annexes.legal.bankStatements,
      },
      {
        id: PRINT_MANAGER_ANNEX_IDS.LEGAL.TAX_COMPLIANCE,
        isRequired: true,
        label: copy.annexes.legal.taxCompliance,
      },
    ];
  }

  return [
    {
      id: PRINT_MANAGER_ANNEX_IDS.PHYSICAL.IDENTITY_DOCUMENT,
      isRequired: true,
      label: copy.annexes.physical.identityDocument,
    },
    {
      id: PRINT_MANAGER_ANNEX_IDS.PHYSICAL.INCOME_PROOF,
      isRequired: true,
      label: copy.annexes.physical.incomeProof,
    },
    {
      id: PRINT_MANAGER_ANNEX_IDS.PHYSICAL.BANK_STATEMENTS,
      isRequired: true,
      label: copy.annexes.physical.bankStatements,
    },
    {
      id: PRINT_MANAGER_ANNEX_IDS.PHYSICAL.SERVICE_RECEIPT,
      isRequired: true,
      label: copy.annexes.physical.serviceReceipt,
    },
  ];
};

export const mapCreditApplicationRowToPrintManagerDetail = (
  row: PrintManagerCreditApplicationRow,
  copy: PrintManagerCopy = esCR.printManager,
): PrintManagerDossierDetail => {
  const rawPayload = isPlainObject(row.payload)
    ? (row.payload as Partial<MasterCreditApplicationPayload>)
    : undefined;
  const resolvedRegime = resolveRegime(row, rawPayload);
  const status = resolveApplicationStatus(row, rawPayload);
  const canPrint = status === PRINT_MANAGER_APPLICATION_STATUSES.APPROVED;
  const approvalLockReason = resolveApprovalLockReason(status, copy);
  const createdAt =
    typeof row.created_at === 'string'
      ? row.created_at
      : PRINT_MANAGER_INTERNAL_STRINGS.EMPTY;
  const formattedCreatedAt = formatPrintManagerDateTime(createdAt, copy);
  const selectedBanks = resolveSelectedBanks(row, rawPayload);
  const availableBanks = buildBankOptions(selectedBanks);
  const defaultBankCode = availableBanks[0]?.code ?? null;

  const applicantSection = isPlainObject(rawPayload?.applicant)
    ? (rawPayload.applicant as unknown as Record<string, unknown>)
    : undefined;
  const applicantRegime =
    typeof applicantSection?.regime === 'string'
      ? applicantSection.regime
      : undefined;
  const rawApplicantValues = isPlainObject(applicantSection?.values)
    ? applicantSection.values
    : undefined;
  const rawContact = isPlainObject(rawPayload?.contact)
    ? rawPayload.contact
    : undefined;

  const { vehicle, vehicleSummary } = buildVehicleFinancingSummary(
    rawPayload,
    copy,
  );
  const declarations = buildDeclarationsSummary(rawPayload, copy);
  const beneficiary = buildBeneficiarySummary(applicantSection, copy);
  const annexes = buildAnnexChecklist(resolvedRegime, copy);
  const ley8204Accepted =
    declarations.autorizaSugefCic && declarations.autorizaBurosCredito;

  if (resolvedRegime === PRINT_MANAGER_REGIMES.LEGAL) {
    const canReadLegalValues =
      applicantRegime === undefined ||
      applicantRegime === PRINT_MANAGER_REGIMES.LEGAL;
    const legalValues = canReadLegalValues
      ? (rawApplicantValues as Partial<LegalApplicantStepData['values']> | undefined)
      : undefined;
    const legalContact = rawContact as Partial<LegalEntityContact> | undefined;
    const contactInfo = isPlainObject(legalContact?.contactInfo)
      ? legalContact.contactInfo
      : undefined;
    const commercialAddress = isPlainObject(legalContact?.commercialAddress)
      ? legalContact.commercialAddress
      : undefined;
    const commercialActivity = isPlainObject(legalContact?.commercialActivity)
      ? legalContact.commercialActivity
      : undefined;
    const financialStatements = isPlainObject(legalContact?.financialStatements)
      ? legalContact.financialStatements
      : undefined;
    const commercialReference = isPlainObject(legalContact?.commercialReference)
      ? legalContact.commercialReference
      : undefined;

    const legalName = readNonEmptyString(
      legalValues?.legalName,
      copy.empty.notRegistered,
    );
    const identificationNumber = readNonEmptyString(
      legalValues?.identificationNumber,
      copy.empty.notRegistered,
    );
    const economicSector = resolveEconomicSector(
      commercialActivity?.economicSector,
      commercialActivity?.economicSectorOther,
      copy,
    );
    const financialCurrencyCode = financialStatements?.currency;
    const formattedFinancialCurrency = formatCurrencyLabel(
      financialCurrencyCode,
      copy,
    );
    const formattedGrossSales = formatPrintManagerCurrency(
      financialStatements?.grossSales,
      financialCurrencyCode,
      copy,
    );

    return {
      applicantName: legalName,
      approvalLockReason,
      availableBanks,
      canPrint,
      createdAt,
      defaultBankCode,
      documentData: {
        page1: {
          applicant: {
            cellPhone: readNonEmptyString(
              contactInfo?.cellPhone,
              copy.empty.notRegistered,
            ),
            economicSector,
            email: readNonEmptyString(
              contactInfo?.email,
              copy.empty.notRegistered,
            ),
            grossSales: formattedGrossSales,
            identificationNumber,
            identificationType: resolveMappedLabel(
              legalValues?.identificationType,
              copy.labels.identificationTypes,
              copy.empty.notRegistered,
            ),
            legalName,
            officePhone: readNonEmptyString(
              contactInfo?.officePhone,
              copy.empty.notRegistered,
            ),
            representativeIdentification: readNonEmptyString(
              legalValues?.representativeIdentification,
              copy.empty.notRegistered,
            ),
            representativeName: readNonEmptyString(
              legalValues?.representativeName,
              copy.empty.notRegistered,
            ),
          },
          declarations,
          vehicle,
        },
        page2: {
          address: {
            canton: readNonEmptyString(
              commercialAddress?.canton,
              copy.empty.notRegistered,
            ),
            district: readNonEmptyString(
              commercialAddress?.district,
              copy.empty.notRegistered,
            ),
            exactAddress: readNonEmptyString(
              commercialAddress?.exactAddress,
              copy.empty.notRegistered,
            ),
            province: readNonEmptyString(
              commercialAddress?.province,
              copy.empty.notRegistered,
            ),
          },
          commercialActivity: {
            accountingPhone: readNonEmptyString(
              commercialActivity?.accountingPhone,
              copy.empty.notRegistered,
            ),
            constitutionDate: formatPrintManagerDate(
              commercialActivity?.constitutionDate,
              copy,
            ),
            economicSector,
            employeesCount: resolveEmployeesCount(
              commercialActivity?.employeesCount,
              copy.empty.notRegistered,
            ),
            mainActivity: readNonEmptyString(
              commercialActivity?.mainActivity,
              copy.empty.notRegistered,
            ),
          },
          financial: {
            currency: formattedFinancialCurrency,
            grossSales: formattedGrossSales,
            netProfit: formatPrintManagerCurrency(
              financialStatements?.netProfit,
              financialCurrencyCode,
              copy,
            ),
            otherIncomes: formatPrintManagerCurrency(
              financialStatements?.otherIncomes,
              financialCurrencyCode,
              copy,
            ),
          },
        },
        page3: {
          account: {
            currency: formattedFinancialCurrency,
            ibanAccount: formatPrintManagerIban(
              commercialReference?.ibanAccount,
              copy.empty.notRegistered,
            ),
          },
          ley8204: {
            acceptedAtFormatted: formattedCreatedAt,
            declarationBody: copy.declarations.ley8204Body,
            declarationTitle: copy.declarations.ley8204Title,
            isAccepted: ley8204Accepted,
            lawReference: copy.declarations.ley8204LawReference,
          },
          reference: {
            companyReference: readNonEmptyString(
              commercialReference?.companyReference,
              copy.empty.notRegistered,
            ),
            referencePhone: readNonEmptyString(
              commercialReference?.referencePhone,
              copy.empty.notRegistered,
            ),
          },
        },
        page4: {
          annexes,
          beneficiary,
        },
        regime: PRINT_MANAGER_REGIMES.LEGAL,
      },
      formattedCreatedAt,
      id: readNonEmptyString(row.id, PRINT_MANAGER_INTERNAL_STRINGS.EMPTY),
      identificationNumber,
      rawPayload: row.payload,
      regime: PRINT_MANAGER_REGIMES.LEGAL,
      regimeLabel: copy.labels.regimes.legal,
      selectedBanks,
      status,
      templateVersion: readNonEmptyString(
        row.template_version,
        PRINT_MANAGER_INTERNAL_STRINGS.EMPTY,
      ),
      userId: readNonEmptyString(
        row.user_id,
        PRINT_MANAGER_INTERNAL_STRINGS.EMPTY,
      ),
      vehicleSummary,
    };
  }

  const canReadPhysicalValues =
    applicantRegime === undefined ||
    applicantRegime === PRINT_MANAGER_REGIMES.PHYSICAL;
  const physicalValues = canReadPhysicalValues
    ? (rawApplicantValues as
        | Partial<PhysicalApplicantStepData['values']>
        | undefined)
    : undefined;
  const physicalContact = rawContact as
    | Partial<PhysicalPersonContact>
    | undefined;
  const contactInfo = isPlainObject(physicalContact?.contactInfo)
    ? physicalContact.contactInfo
    : undefined;
  const residentialAddress = isPlainObject(physicalContact?.residentialAddress)
    ? physicalContact.residentialAddress
    : undefined;
  const employmentData = isPlainObject(physicalContact?.employmentData)
    ? physicalContact.employmentData
    : undefined;
  const financialCapacity = isPlainObject(physicalContact?.financialCapacity)
    ? physicalContact.financialCapacity
    : undefined;
  const commercialReference = isPlainObject(physicalContact?.commercialReference)
    ? physicalContact.commercialReference
    : undefined;

  const fullName = joinNonEmptySegments(
    [
      physicalValues?.firstName,
      physicalValues?.middleName,
      physicalValues?.firstLastName,
      physicalValues?.secondLastName,
    ],
    copy.empty.notRegistered,
  );
  const identificationNumber = readNonEmptyString(
    physicalValues?.identificationNumber,
    copy.empty.notRegistered,
  );
  const employmentStatus = resolveMappedLabel(
    employmentData?.employmentStatus,
    copy.labels.employmentStatuses,
    copy.empty.notRegistered,
  );
  const financialCurrencyCode = financialCapacity?.currency;
  const formattedFinancialCurrency = formatCurrencyLabel(
    financialCurrencyCode,
    copy,
  );
  const formattedGrossIncome = formatPrintManagerCurrency(
    financialCapacity?.grossIncome,
    financialCurrencyCode,
    copy,
  );

  return {
    applicantName: fullName,
    approvalLockReason,
    availableBanks,
    canPrint,
    createdAt,
    defaultBankCode,
    documentData: {
      page1: {
        applicant: {
          birthDate: formatPrintManagerDate(physicalValues?.birthDate, copy),
          cellPhone: readNonEmptyString(
            contactInfo?.cellPhone,
            copy.empty.notRegistered,
          ),
          email: readNonEmptyString(
            contactInfo?.email,
            copy.empty.notRegistered,
          ),
          employmentStatus,
          fullName,
          gender: resolveMappedLabel(
            physicalValues?.gender,
            copy.labels.genders,
            copy.empty.notRegistered,
          ),
          grossIncome: formattedGrossIncome,
          homePhone: readNonEmptyString(
            contactInfo?.homePhone,
            copy.empty.notRegistered,
          ),
          identificationNumber,
          identificationType: resolveMappedLabel(
            physicalValues?.identificationType,
            copy.labels.identificationTypes,
            copy.empty.notRegistered,
          ),
          maritalStatus: resolveMappedLabel(
            physicalValues?.maritalStatus,
            copy.labels.maritalStatuses,
            copy.empty.notRegistered,
          ),
          nationality: resolvePhysicalNationality(
            physicalValues?.nationality,
            physicalValues?.nationalityOther,
            copy,
          ),
        },
        declarations,
        vehicle,
      },
      page2: {
        address: {
          canton: readNonEmptyString(
            residentialAddress?.canton,
            copy.empty.notRegistered,
          ),
          district: readNonEmptyString(
            residentialAddress?.district,
            copy.empty.notRegistered,
          ),
          exactAddress: readNonEmptyString(
            residentialAddress?.exactAddress,
            copy.empty.notRegistered,
          ),
          province: readNonEmptyString(
            residentialAddress?.province,
            copy.empty.notRegistered,
          ),
        },
        employment: {
          employer: readNonEmptyString(
            employmentData?.employer,
            copy.empty.notRegistered,
          ),
          employmentStatus,
          entryDate: formatPrintManagerDate(employmentData?.entryDate, copy),
          officePhone: readNonEmptyString(
            employmentData?.officePhone,
            copy.empty.notRegistered,
          ),
          profession: readNonEmptyString(
            employmentData?.profession,
            copy.empty.notRegistered,
          ),
        },
        financial: {
          currency: formattedFinancialCurrency,
          grossIncome: formattedGrossIncome,
          netIncome: formatPrintManagerCurrency(
            financialCapacity?.netIncome,
            financialCurrencyCode,
            copy,
          ),
          otherIncomes: formatPrintManagerCurrency(
            financialCapacity?.otherIncomes,
            financialCurrencyCode,
            copy,
          ),
        },
      },
      page3: {
        account: {
          currency: formattedFinancialCurrency,
          ibanAccount: formatPrintManagerIban(
            commercialReference?.ibanAccount,
            copy.empty.notRegistered,
          ),
        },
        ley8204: {
          acceptedAtFormatted: formattedCreatedAt,
          declarationBody: copy.declarations.ley8204Body,
          declarationTitle: copy.declarations.ley8204Title,
          isAccepted: ley8204Accepted,
          lawReference: copy.declarations.ley8204LawReference,
        },
        reference: {
          companyReference: readNonEmptyString(
            commercialReference?.companyReference,
            copy.empty.notRegistered,
          ),
          referencePhone: readNonEmptyString(
            commercialReference?.referencePhone,
            copy.empty.notRegistered,
          ),
        },
      },
      page4: {
        annexes,
        beneficiary,
      },
      regime: PRINT_MANAGER_REGIMES.PHYSICAL,
    },
    formattedCreatedAt,
    id: readNonEmptyString(row.id, PRINT_MANAGER_INTERNAL_STRINGS.EMPTY),
    identificationNumber,
    rawPayload: row.payload,
    regime: PRINT_MANAGER_REGIMES.PHYSICAL,
    regimeLabel: copy.labels.regimes.physical,
    selectedBanks,
    status,
    templateVersion: readNonEmptyString(
      row.template_version,
      PRINT_MANAGER_INTERNAL_STRINGS.EMPTY,
    ),
    userId: readNonEmptyString(
      row.user_id,
      PRINT_MANAGER_INTERNAL_STRINGS.EMPTY,
    ),
    vehicleSummary,
  };
};

export const fetchDossierForPrintManagerById = async (
  dossierId: string,
  client: SupabaseClient = supabase,
  signal?: AbortSignal,
): Promise<PrintManagerDossierDetail> => {
  const normalizedDossierId =
    typeof dossierId === 'string'
      ? dossierId.trim()
      : PRINT_MANAGER_INTERNAL_STRINGS.EMPTY;

  if (normalizedDossierId.length === 0) {
    throw new PrintManagerServiceError(
      PRINT_MANAGER_ERROR_CODES.INVALID_DOSSIER_ID,
    );
  }

  if (signal?.aborted) {
    throw createAbortError();
  }

  const requestController = new AbortController();
  let didTimeout = false;
  let didCallerAbort = false;
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  let callerAbortListener: (() => void) | undefined;
  let requestAbortListener: (() => void) | undefined;

  if (signal) {
    callerAbortListener = (): void => {
      didCallerAbort = true;
      requestController.abort();
    };
    signal.addEventListener(
      PRINT_MANAGER_EVENT_NAMES.ABORT,
      callerAbortListener,
      { once: true },
    );
  }

  try {
    const abortPromise = new Promise<never>((_, reject) => {
      requestAbortListener = (): void => {
        if (didTimeout) {
          reject(
            new PrintManagerServiceError(PRINT_MANAGER_ERROR_CODES.TIMEOUT),
          );
          return;
        }
        reject(createAbortError());
      };

      requestController.signal.addEventListener(
        PRINT_MANAGER_EVENT_NAMES.ABORT,
        requestAbortListener,
        { once: true },
      );
    });

    timeoutId = setTimeout(() => {
      if (!requestController.signal.aborted) {
        didTimeout = true;
        requestController.abort();
      }
    }, PRINT_MANAGER_FORMATTING_NUMBERS.REQUEST_TIMEOUT_MS);

    const filteredQuery = client
      .from(PRINT_MANAGER_DB_TABLES.CREDIT_APPLICATIONS)
      .select(PRINT_MANAGER_SELECT_COLUMNS)
      .eq(
        PRINT_MANAGER_DB_COLUMNS.ID,
        normalizedDossierId,
      ) as unknown as SingleRowFilterQuery;

    const singleRowQuery =
      typeof filteredQuery.maybeSingle === 'function'
        ? filteredQuery.maybeSingle()
        : filteredQuery.single?.();

    const executableQuery: PromiseLike<SelectSingleApplicationQueryResponse> =
      singleRowQuery && typeof singleRowQuery.abortSignal === 'function'
        ? singleRowQuery.abortSignal(requestController.signal)
        : (singleRowQuery as unknown as PromiseLike<SelectSingleApplicationQueryResponse>);

    const { data, error } = await Promise.race([
      Promise.resolve(executableQuery),
      abortPromise,
    ]);

    if (didCallerAbort || signal?.aborted) {
      throw createAbortError();
    }

    if (didTimeout) {
      throw new PrintManagerServiceError(PRINT_MANAGER_ERROR_CODES.TIMEOUT);
    }

    if (error) {
      if (isAbortError(error)) {
        throw createAbortError();
      }
      console.warn(PRINT_MANAGER_INTERNAL_STRINGS.LOG_FETCH_FAILED, error);
      throw classifySupabaseError(error);
    }

    if (!isPlainObject(data)) {
      console.warn(
        PRINT_MANAGER_INTERNAL_STRINGS.LOG_DOSSIER_NOT_FOUND,
        normalizedDossierId,
      );
      throw new PrintManagerServiceError(PRINT_MANAGER_ERROR_CODES.NOT_FOUND);
    }

    return mapCreditApplicationRowToPrintManagerDetail(
      data as unknown as PrintManagerCreditApplicationRow,
    );
  } catch (caughtError) {
    if (didCallerAbort || signal?.aborted) {
      throw createAbortError();
    }

    if (didTimeout) {
      throw new PrintManagerServiceError(PRINT_MANAGER_ERROR_CODES.TIMEOUT);
    }

    if (isAbortError(caughtError)) {
      throw createAbortError();
    }

    if (isPrintManagerServiceError(caughtError)) {
      throw caughtError;
    }

    console.warn(
      PRINT_MANAGER_INTERNAL_STRINGS.LOG_FETCH_UNEXPECTED,
      caughtError,
    );
    throw classifySupabaseError(caughtError);
  } finally {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
    if (signal && callerAbortListener) {
      signal.removeEventListener(
        PRINT_MANAGER_EVENT_NAMES.ABORT,
        callerAbortListener,
      );
    }
    if (requestAbortListener) {
      requestController.signal.removeEventListener(
        PRINT_MANAGER_EVENT_NAMES.ABORT,
        requestAbortListener,
      );
    }
  }
};
