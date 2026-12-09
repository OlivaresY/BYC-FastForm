import type { SupabaseClient } from '@supabase/supabase-js';
import { SELECTED_BANK_CODES } from '@/features/credit-wizard/types';
import { esCR } from '@/shared/i18n';
import { supabase } from '@/shared/lib/supabaseClient';
import {
  APPLICATION_STATUS_VALUES,
  CREDIT_APPLICATION_REGIMES,
  HISTORY_DATE_LIMITS,
  HISTORY_DB_COLUMNS,
  HISTORY_DB_TABLES,
  HISTORY_ERROR_CLASSIFICATION,
  HISTORY_ERROR_CODES,
  HISTORY_EVENT_NAMES,
  HISTORY_INTERNAL_STRINGS,
  HISTORY_QUERY_LIMITS,
  HISTORY_SELECT_COLUMNS,
  HISTORY_TEMPLATE_TOKENS,
  HISTORY_TIME_UNITS_MS,
} from '../constants';
import type {
  CreditApplicationRow,
  DossierNotificationItem,
  FetchAdvisorCreditApplicationsPage,
  HistoryDossierItem,
  HistoryErrorCode,
  MasterCreditApplicationPayload,
  SelectedBankCode,
} from '../types';

export type HistoryCopy = typeof esCR.history;

export interface FetchAdvisorCreditApplicationsOptions {
  limit?: number;
  offset?: number;
  pageSize?: number;
  signal?: AbortSignal;
}

interface SelectApplicationsQueryResponse {
  data: unknown;
  error: unknown;
}

interface AbortableSelectQuery
  extends PromiseLike<SelectApplicationsQueryResponse> {
  abortSignal?: (
    signal: AbortSignal,
  ) => PromiseLike<SelectApplicationsQueryResponse>;
}

interface RangeableOrderedQuery {
  limit?: (count: number) => AbortableSelectQuery;
  range?: (from: number, to: number) => AbortableSelectQuery;
}

const resolveErrorMessageForCode = (
  code: HistoryErrorCode,
  copy: HistoryCopy = esCR.history,
): string => {
  switch (code) {
    case HISTORY_ERROR_CODES.AUTH_REQUIRED:
      return copy.errors.authRequired;
    case HISTORY_ERROR_CODES.NETWORK_ERROR:
      return copy.errors.networkError;
    case HISTORY_ERROR_CODES.TIMEOUT:
      return copy.errors.timeoutError;
    case HISTORY_ERROR_CODES.LOAD_FAILED:
    default:
      return copy.errors.loadFailed;
  }
};

export class HistoryServiceError extends Error {
  public readonly code: HistoryErrorCode;

  public constructor(code: HistoryErrorCode, message?: string) {
    super(message ?? resolveErrorMessageForCode(code));
    this.name = HISTORY_ERROR_CLASSIFICATION.ERROR_NAME;
    this.code = code;
    Object.setPrototypeOf(this, HistoryServiceError.prototype);
  }
}

export const isHistoryServiceError = (
  error: unknown,
): error is HistoryServiceError =>
  error instanceof HistoryServiceError ||
  (error instanceof Error &&
    error.name === HISTORY_ERROR_CLASSIFICATION.ERROR_NAME &&
    'code' in error);

const createAbortError = (): Error => {
  const abortError = new Error(HISTORY_INTERNAL_STRINGS.ABORT_ERROR_NAME);
  abortError.name = HISTORY_INTERNAL_STRINGS.ABORT_ERROR_NAME;
  return abortError;
};

const isAbortError = (error: unknown): boolean =>
  (error instanceof Error &&
    error.name === HISTORY_INTERNAL_STRINGS.ABORT_ERROR_NAME) ||
  (isPlainObject(error) &&
    error.name === HISTORY_INTERNAL_STRINGS.ABORT_ERROR_NAME);

const isPlainObject = (
  value: unknown,
): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const extractErrorDetails = (
  rawError: unknown,
): { code: string; message: string; name: string; status: number | null } => {
  if (rawError instanceof Error) {
    const errorRecord = rawError as Error & { code?: unknown; status?: unknown };
    return {
      code:
        typeof errorRecord.code === 'string'
          ? errorRecord.code.trim()
          : HISTORY_INTERNAL_STRINGS.EMPTY,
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
          : HISTORY_INTERNAL_STRINGS.EMPTY,
      message:
        typeof rawError.message === 'string'
          ? rawError.message
          : typeof rawError.details === 'string'
            ? rawError.details
            : HISTORY_INTERNAL_STRINGS.EMPTY,
      name:
        typeof rawError.name === 'string'
          ? rawError.name
          : HISTORY_INTERNAL_STRINGS.EMPTY,
      status,
    };
  }

  return {
    code: HISTORY_INTERNAL_STRINGS.EMPTY,
    message: HISTORY_INTERNAL_STRINGS.EMPTY,
    name: HISTORY_INTERNAL_STRINGS.EMPTY,
    status: null,
  };
};

const classifySupabaseError = (rawError: unknown): HistoryServiceError => {
  if (isHistoryServiceError(rawError)) {
    return rawError;
  }

  const details = extractErrorDetails(rawError);
  const normalizedCode = details.code.toUpperCase();
  const normalizedMessage = details.message.toLowerCase();

  const isAuthError =
    (details.status !== null &&
      HISTORY_ERROR_CLASSIFICATION.AUTH_HTTP_STATUSES.includes(
        details.status,
      )) ||
    HISTORY_ERROR_CLASSIFICATION.AUTH_NAMES.includes(details.name) ||
    HISTORY_ERROR_CLASSIFICATION.AUTH_CODES.includes(normalizedCode) ||
    HISTORY_ERROR_CLASSIFICATION.AUTH_MESSAGE_PATTERNS.some((pattern) =>
      normalizedMessage.includes(pattern),
    );

  if (isAuthError) {
    return new HistoryServiceError(HISTORY_ERROR_CODES.AUTH_REQUIRED);
  }

  const isNetworkError =
    HISTORY_ERROR_CLASSIFICATION.NETWORK_NAMES.includes(details.name) ||
    HISTORY_ERROR_CLASSIFICATION.NETWORK_CODES.includes(normalizedCode) ||
    HISTORY_ERROR_CLASSIFICATION.NETWORK_MESSAGE_PATTERNS.some((pattern) =>
      normalizedMessage.includes(pattern),
    );

  if (isNetworkError) {
    return new HistoryServiceError(HISTORY_ERROR_CODES.NETWORK_ERROR);
  }

  return new HistoryServiceError(HISTORY_ERROR_CODES.LOAD_FAILED);
};

const joinNonEmptySegments = (
  segments: readonly (string | undefined | null)[],
  fallback: string,
): string => {
  const cleaned = segments
    .map((segment) =>
      typeof segment === 'string'
        ? segment.trim()
        : HISTORY_INTERNAL_STRINGS.EMPTY,
    )
    .filter((segment) => segment.length > 0);

  return cleaned.length > 0
    ? cleaned.join(HISTORY_INTERNAL_STRINGS.SPACE)
    : fallback;
};

const extractApplicantIdentity = (
  row: CreditApplicationRow,
  copy: HistoryCopy,
): { applicantName: string; identificationNumber: string } => {
  const rawPayload = isPlainObject(row.payload)
    ? (row.payload as Partial<MasterCreditApplicationPayload>)
    : undefined;
  const resolvedRegime = row.regime ?? rawPayload?.regime;
  const applicantSection = isPlainObject(rawPayload?.applicant)
    ? rawPayload.applicant
    : undefined;
  const applicantRegime = applicantSection?.regime;
  const rawValues = isPlainObject(applicantSection?.values)
    ? applicantSection.values
    : undefined;

  if (resolvedRegime === CREDIT_APPLICATION_REGIMES.LEGAL) {
    const canReadLegal =
      applicantRegime === undefined ||
      applicantRegime === CREDIT_APPLICATION_REGIMES.LEGAL;
    const legalValues = canReadLegal
      ? (rawValues as
          | Partial<
              Extract<
                MasterCreditApplicationPayload,
                { regime: 'legal' }
              >['applicant']['values']
            >
          | undefined)
      : undefined;

    return {
      applicantName: joinNonEmptySegments(
        [legalValues?.legalName],
        copy.cards.applicantFallback,
      ),
      identificationNumber: joinNonEmptySegments(
        [legalValues?.identificationNumber],
        copy.cards.identificationFallback,
      ),
    };
  }

  const canReadPhysical =
    applicantRegime === undefined ||
    applicantRegime === CREDIT_APPLICATION_REGIMES.PHYSICAL;
  const physicalValues = canReadPhysical
    ? (rawValues as
        | Partial<
            Extract<
              MasterCreditApplicationPayload,
              { regime: 'physical' }
            >['applicant']['values']
          >
        | undefined)
    : undefined;

  return {
    applicantName: joinNonEmptySegments(
      [
        physicalValues?.firstName,
        physicalValues?.middleName,
        physicalValues?.firstLastName,
        physicalValues?.secondLastName,
      ],
      copy.cards.applicantFallback,
    ),
    identificationNumber: joinNonEmptySegments(
      [physicalValues?.identificationNumber],
      copy.cards.identificationFallback,
    ),
  };
};

const extractVehicleSummary = (
  payload: unknown,
  copy: HistoryCopy,
): string => {
  const safePayload = isPlainObject(payload)
    ? (payload as Partial<MasterCreditApplicationPayload>)
    : undefined;
  const vehicle = isPlainObject(safePayload?.vehicleCredit)
    ? safePayload.vehicleCredit
    : undefined;

  return joinNonEmptySegments(
    [vehicle?.marca, vehicle?.modelo, vehicle?.anio],
    copy.cards.vehicleFallback,
  );
};

const resolveSelectedBanks = (row: CreditApplicationRow): SelectedBankCode[] => {
  const rowBanks =
    Array.isArray(row.selected_banks) && row.selected_banks.length > 0
      ? row.selected_banks
      : undefined;
  const payloadBanks =
    isPlainObject(row.payload) && Array.isArray(row.payload.selectedBanks)
      ? row.payload.selectedBanks
      : [];
  const rawBanks: unknown[] = rowBanks ?? payloadBanks;

  const uniqueBanks = new Set<SelectedBankCode>();
  rawBanks.forEach((candidate) => {
    if (typeof candidate === 'string') {
      const normalized = candidate.trim();
      if (normalized.length > 0) {
        uniqueBanks.add(normalized as SelectedBankCode);
      }
    }
  });

  return Array.from(uniqueBanks);
};

const resolveBankDisplayLabels = (
  copy: HistoryCopy,
): Readonly<Record<SelectedBankCode, string>> => ({
  [SELECTED_BANK_CODES.BAC]: copy.banks.bac,
  [SELECTED_BANK_CODES.BNCR]: copy.banks.bncr,
  [SELECTED_BANK_CODES.CARRO_FACIL]: copy.banks.carroFacil,
  [SELECTED_BANK_CODES.PROMERICA]: copy.banks.promerica,
  [SELECTED_BANK_CODES.SCOTIABANK]: copy.banks.scotiabank,
});

const resolvePrimaryBankLabel = (
  selectedBanks: readonly SelectedBankCode[],
  copy: HistoryCopy,
): string => {
  const labelsByCode = resolveBankDisplayLabels(copy);
  const recognizedLabels = selectedBanks
    .filter((bankCode) =>
      Object.prototype.hasOwnProperty.call(labelsByCode, bankCode),
    )
    .map((bankCode) => labelsByCode[bankCode]);

  const primaryLabel = recognizedLabels[0];
  if (!primaryLabel) {
    return copy.cards.bankFallback;
  }

  if (recognizedLabels.length === 1) {
    return primaryLabel;
  }

  const extraCountText = copy.cards.additionalBanksTemplate.replace(
    HISTORY_TEMPLATE_TOKENS.COUNT,
    String(recognizedLabels.length - 1),
  );

  return `${primaryLabel}${HISTORY_INTERNAL_STRINGS.SPACE}${extraCountText}`;
};

const ISO_TIMESTAMP_CONSTANTS = {
  DATE_DELIMITER: '-',
  DEFAULT_MINUTE_PADDING: '00',
  DEFAULT_SECOND_PART: '00',
  FRACTIONAL_PREFIX: '.',
  MAX_CALENDAR_MONTH: 12,
  MAX_HOUR: 23,
  MAX_MINUTE_OR_SECOND: 59,
  MIN_CALENDAR_DAY: 1,
  MIN_CALENDAR_MONTH: 1,
  MIN_TIME_VALUE: 0,
  STRICT_ISO_TIMESTAMP_PATTERN:
    /^(\d{4})-(\d{2})-(\d{2})[Tt ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?(?:([Zz])|([+-])(\d{2})(?::?(\d{2}))?)?$/,
  UTC_EPOCH_ZERO_MS: 0,
  UTC_TIME_SEPARATOR: 'T',
  UTC_ZULU_SUFFIX: 'Z',
} as const;

const isValidCalendarDate = (
  year: number,
  month: number,
  day: number,
): boolean => {
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < ISO_TIMESTAMP_CONSTANTS.MIN_CALENDAR_MONTH ||
    month > ISO_TIMESTAMP_CONSTANTS.MAX_CALENDAR_MONTH ||
    day < ISO_TIMESTAMP_CONSTANTS.MIN_CALENDAR_DAY
  ) {
    return false;
  }

  const monthIndex = month - HISTORY_DATE_LIMITS.MIN_MONTH_NUMBER;
  const validatedDate = new Date(ISO_TIMESTAMP_CONSTANTS.UTC_EPOCH_ZERO_MS);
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
  copy: HistoryCopy,
): string => {
  const monthShort = copy.dates.monthsShort[monthIndex];
  if (!monthShort || !Number.isInteger(year) || !Number.isInteger(day)) {
    return copy.cards.dateFallback;
  }

  const paddedDay = String(day).padStart(
    HISTORY_DATE_LIMITS.PAD_WIDTH_CHARS,
    HISTORY_DATE_LIMITS.PAD_ZERO_CHAR,
  );

  return `${paddedDay}${HISTORY_INTERNAL_STRINGS.SPACE}${monthShort}${HISTORY_INTERNAL_STRINGS.SPACE}${year}`;
};

const parseTimestampToCostaRicaDate = (trimmedDate: string): Date | null => {
  const match =
    ISO_TIMESTAMP_CONSTANTS.STRICT_ISO_TIMESTAMP_PATTERN.exec(trimmedDate);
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
    : ISO_TIMESTAMP_CONSTANTS.MIN_TIME_VALUE;

  if (
    !isValidCalendarDate(year, month, day) ||
    hour > ISO_TIMESTAMP_CONSTANTS.MAX_HOUR ||
    minute > ISO_TIMESTAMP_CONSTANTS.MAX_MINUTE_OR_SECOND ||
    second > ISO_TIMESTAMP_CONSTANTS.MAX_MINUTE_OR_SECOND
  ) {
    return null;
  }

  let timezoneSuffix: string = ISO_TIMESTAMP_CONSTANTS.UTC_ZULU_SUFFIX;
  if (!zuluIndicator && offsetSign && offsetHourStr) {
    const offsetHour = Number(offsetHourStr);
    const resolvedOffsetMinuteStr =
      offsetMinuteStr ?? ISO_TIMESTAMP_CONSTANTS.DEFAULT_MINUTE_PADDING;
    const offsetMinute = Number(resolvedOffsetMinuteStr);

    if (
      offsetHour > ISO_TIMESTAMP_CONSTANTS.MAX_HOUR ||
      offsetMinute > ISO_TIMESTAMP_CONSTANTS.MAX_MINUTE_OR_SECOND
    ) {
      return null;
    }

    timezoneSuffix = `${offsetSign}${offsetHourStr}${HISTORY_INTERNAL_STRINGS.TIME_SEPARATOR}${resolvedOffsetMinuteStr}`;
  }

  const resolvedSecondStr =
    secondStr ?? ISO_TIMESTAMP_CONSTANTS.DEFAULT_SECOND_PART;
  const fractionalSuffix = fractionalDigits
    ? `${ISO_TIMESTAMP_CONSTANTS.FRACTIONAL_PREFIX}${fractionalDigits}`
    : HISTORY_INTERNAL_STRINGS.EMPTY;

  const normalizedIsoTimestamp = `${yearStr}${ISO_TIMESTAMP_CONSTANTS.DATE_DELIMITER}${monthStr}${ISO_TIMESTAMP_CONSTANTS.DATE_DELIMITER}${dayStr}${ISO_TIMESTAMP_CONSTANTS.UTC_TIME_SEPARATOR}${hourStr}${HISTORY_INTERNAL_STRINGS.TIME_SEPARATOR}${minuteStr}${HISTORY_INTERNAL_STRINGS.TIME_SEPARATOR}${resolvedSecondStr}${fractionalSuffix}${timezoneSuffix}`;

  const parsedTimestampMs = Date.parse(normalizedIsoTimestamp);
  if (Number.isNaN(parsedTimestampMs)) {
    return null;
  }

  const costaRicaDate = new Date(
    parsedTimestampMs + HISTORY_DATE_LIMITS.COSTA_RICA_UTC_OFFSET_MS,
  );
  return Number.isNaN(costaRicaDate.getTime()) ? null : costaRicaDate;
};

export const formatDossierDate = (
  isoDate: string,
  copy: HistoryCopy = esCR.history,
): string => {
  if (typeof isoDate !== 'string') {
    return copy.cards.dateFallback;
  }

  const trimmedDate = isoDate.trim();
  if (trimmedDate.length === 0) {
    return copy.cards.dateFallback;
  }

  // Date-only strings (YYYY-MM-DD) represent calendar dates rather than UTC midnight.
  const dateOnlyMatch =
    HISTORY_DATE_LIMITS.DATE_ONLY_PATTERN.exec(trimmedDate);
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]);
    const day = Number(dateOnlyMatch[3]);

    if (!isValidCalendarDate(year, month, day)) {
      return copy.cards.dateFallback;
    }

    return formatDateComponents(
      year,
      month - HISTORY_DATE_LIMITS.MIN_MONTH_NUMBER,
      day,
      copy,
    );
  }

  const costaRicaDate = parseTimestampToCostaRicaDate(trimmedDate);
  if (!costaRicaDate) {
    return copy.cards.dateFallback;
  }

  return formatDateComponents(
    costaRicaDate.getUTCFullYear(),
    costaRicaDate.getUTCMonth(),
    costaRicaDate.getUTCDate(),
    copy,
  );
};

/**
 * Formats an ISO-8601 date or timestamp in Costa Rica standard time (`UTC-6`).
 *
 * Offset-less ISO timestamps (`YYYY-MM-DDTHH:mm[:ss[.sss]]` or space-separated)
 * are deterministically normalized as UTC (`Z`) before converting to `UTC-6`
 * to prevent device-local timezone drift. Date-only strings (`YYYY-MM-DD`)
 * preserve the calendar day without fabricating a clock time.
 */
export const formatDossierDateTime = (
  isoDate: string,
  copy: HistoryCopy = esCR.history,
): string => {
  if (typeof isoDate !== 'string') {
    return copy.cards.dateFallback;
  }

  const trimmedDate = isoDate.trim();
  if (trimmedDate.length === 0) {
    return copy.cards.dateFallback;
  }

  if (HISTORY_DATE_LIMITS.DATE_ONLY_PATTERN.test(trimmedDate)) {
    return formatDossierDate(trimmedDate, copy);
  }

  const costaRicaDate = parseTimestampToCostaRicaDate(trimmedDate);
  if (!costaRicaDate) {
    return copy.cards.dateFallback;
  }

  const formattedDate = formatDateComponents(
    costaRicaDate.getUTCFullYear(),
    costaRicaDate.getUTCMonth(),
    costaRicaDate.getUTCDate(),
    copy,
  );

  if (formattedDate === copy.cards.dateFallback) {
    return copy.cards.dateFallback;
  }

  const hours24 = costaRicaDate.getUTCHours();
  const minutes = costaRicaDate.getUTCMinutes();
  const periodLabel =
    hours24 >= HISTORY_DATE_LIMITS.HOURS_PER_HALF_DAY
      ? copy.dates.pmLabel
      : copy.dates.amLabel;
  const remainderHour = hours24 % HISTORY_DATE_LIMITS.HOURS_PER_HALF_DAY;
  const hour12 =
    remainderHour === HISTORY_DATE_LIMITS.MIDNIGHT_HOUR
      ? HISTORY_DATE_LIMITS.HOURS_PER_HALF_DAY
      : remainderHour;
  const paddedHour = String(hour12).padStart(
    HISTORY_DATE_LIMITS.PAD_WIDTH_CHARS,
    HISTORY_DATE_LIMITS.PAD_ZERO_CHAR,
  );
  const paddedMinute = String(minutes).padStart(
    HISTORY_DATE_LIMITS.PAD_WIDTH_CHARS,
    HISTORY_DATE_LIMITS.PAD_ZERO_CHAR,
  );

  return `${formattedDate}${HISTORY_INTERNAL_STRINGS.DATE_TIME_SEPARATOR}${paddedHour}${HISTORY_INTERNAL_STRINGS.TIME_SEPARATOR}${paddedMinute}${HISTORY_INTERNAL_STRINGS.SPACE}${periodLabel}`;
};

export const formatNotificationRelativeTime = (
  isoDate: string,
  copy: HistoryCopy = esCR.history,
  referenceMs: number = Date.now(),
): string => {
  if (typeof isoDate !== 'string' || isoDate.trim().length === 0) {
    return copy.cards.dateFallback;
  }

  const createdMs = Date.parse(isoDate);
  if (Number.isNaN(createdMs)) {
    return copy.cards.dateFallback;
  }

  const safeReferenceMs = Number.isFinite(referenceMs)
    ? referenceMs
    : Date.now();
  const elapsedMs = Math.max(0, safeReferenceMs - createdMs);

  if (elapsedMs < HISTORY_TIME_UNITS_MS.MINUTE_MS) {
    return copy.relativeTime.justNow;
  }

  if (elapsedMs < HISTORY_TIME_UNITS_MS.HOUR_MS) {
    const minutes = Math.floor(elapsedMs / HISTORY_TIME_UNITS_MS.MINUTE_MS);
    return copy.relativeTime.minutesAgo.replace(
      HISTORY_TEMPLATE_TOKENS.COUNT,
      String(minutes),
    );
  }

  if (elapsedMs < HISTORY_TIME_UNITS_MS.DAY_MS) {
    const hours = Math.floor(elapsedMs / HISTORY_TIME_UNITS_MS.HOUR_MS);
    return copy.relativeTime.hoursAgo.replace(
      HISTORY_TEMPLATE_TOKENS.COUNT,
      String(hours),
    );
  }

  const days = Math.floor(elapsedMs / HISTORY_TIME_UNITS_MS.DAY_MS);
  if (days <= HISTORY_DATE_LIMITS.MAX_RELATIVE_DAYS) {
    return copy.relativeTime.daysAgo.replace(
      HISTORY_TEMPLATE_TOKENS.COUNT,
      String(days),
    );
  }

  return formatDossierDate(isoDate, copy);
};

export const mapCreditApplicationRowToDossierItem = (
  row: CreditApplicationRow,
  copy: HistoryCopy = esCR.history,
): HistoryDossierItem => {
  const { applicantName, identificationNumber } = extractApplicantIdentity(
    row,
    copy,
  );
  const selectedBanks = resolveSelectedBanks(row);
  const createdAt =
    typeof row.created_at === 'string'
      ? row.created_at
      : HISTORY_INTERNAL_STRINGS.EMPTY;

  return {
    applicantName,
    canQuickPrint: row.status === APPLICATION_STATUS_VALUES.APPROVED,
    createdAt,
    formattedDate: formatDossierDate(createdAt, copy),
    id:
      typeof row.id === 'string'
        ? row.id.trim()
        : HISTORY_INTERNAL_STRINGS.EMPTY,
    identificationNumber,
    primaryBankLabel: resolvePrimaryBankLabel(selectedBanks, copy),
    rawPayload: row.payload,
    regime: row.regime ?? CREDIT_APPLICATION_REGIMES.PHYSICAL,
    selectedBanks,
    status: row.status,
    templateVersion:
      typeof row.template_version === 'string'
        ? row.template_version
        : HISTORY_INTERNAL_STRINGS.EMPTY,
    vehicleSummary: extractVehicleSummary(row.payload, copy),
  };
};

export const isValidDossierNotificationItem = (
  candidate: unknown,
): candidate is DossierNotificationItem =>
  isPlainObject(candidate) &&
  typeof candidate.id === 'string' &&
  candidate.id.trim().length > 0 &&
  typeof candidate.dossierId === 'string' &&
  candidate.dossierId.trim().length > 0 &&
  typeof candidate.isRead === 'boolean';

export const sanitizeDossierNotifications = (
  notifications: readonly unknown[] | null | undefined,
  copy: HistoryCopy = esCR.history,
): DossierNotificationItem[] => {
  if (!Array.isArray(notifications)) {
    return [];
  }

  const seenIds = new Set<string>();
  const sanitized: DossierNotificationItem[] = [];

  notifications.forEach((candidate) => {
    if (!isValidDossierNotificationItem(candidate)) {
      return;
    }

    const normalizedId = candidate.id.trim();
    const normalizedDossierId = candidate.dossierId.trim();
    if (seenIds.has(normalizedId)) {
      return;
    }
    seenIds.add(normalizedId);

    const isApproved = candidate.status === APPLICATION_STATUS_VALUES.APPROVED;
    const isRejected = candidate.status === APPLICATION_STATUS_VALUES.REJECTED;
    const fallbackTitle = isApproved
      ? copy.notifications.approvedTitle
      : isRejected
        ? copy.notifications.rejectedTitle
        : copy.notifications.unknownStatusLabel;

    sanitized.push({
      applicantName: joinNonEmptySegments(
        [candidate.applicantName],
        copy.cards.applicantFallback,
      ),
      description: joinNonEmptySegments(
        [candidate.description],
        copy.notifications.unknownStatusMessage,
      ),
      dossierId: normalizedDossierId,
      id: normalizedId,
      isRead: candidate.isRead,
      relativeTime: joinNonEmptySegments(
        [candidate.relativeTime],
        copy.cards.dateFallback,
      ),
      status: candidate.status,
      title: joinNonEmptySegments([candidate.title], fallbackTitle),
    });
  });

  return sanitized;
};

export const mapDossiersToNotifications = (
  dossiers: readonly HistoryDossierItem[],
  copy: HistoryCopy = esCR.history,
  referenceMs: number = Date.now(),
): DossierNotificationItem[] => {
  if (!Array.isArray(dossiers)) {
    return [];
  }

  const mappedNotifications = dossiers
    .filter(
      (dossier): dossier is HistoryDossierItem =>
        isPlainObject(dossier) &&
        typeof dossier.id === 'string' &&
        dossier.id.trim().length > 0 &&
        (dossier.status === APPLICATION_STATUS_VALUES.APPROVED ||
          dossier.status === APPLICATION_STATUS_VALUES.REJECTED),
    )
    .slice()
    .sort((dossierA, dossierB) => {
      const timeA =
        typeof dossierA.createdAt === 'string'
          ? Date.parse(dossierA.createdAt)
          : Number.NaN;
      const timeB =
        typeof dossierB.createdAt === 'string'
          ? Date.parse(dossierB.createdAt)
          : Number.NaN;
      const safeTimeA = Number.isNaN(timeA) ? 0 : timeA;
      const safeTimeB = Number.isNaN(timeB) ? 0 : timeB;
      return safeTimeB - safeTimeA;
    })
    .slice(0, HISTORY_QUERY_LIMITS.MAX_NOTIFICATIONS_COUNT)
    .map((dossier) => {
      const normalizedDossierId = dossier.id.trim();
      const applicantName = joinNonEmptySegments(
        [dossier.applicantName],
        copy.cards.applicantFallback,
      );
      const vehicleSummary = joinNonEmptySegments(
        [dossier.vehicleSummary],
        copy.cards.vehicleFallback,
      );
      const isApproved = dossier.status === APPLICATION_STATUS_VALUES.APPROVED;
      const descriptionTemplate = isApproved
        ? copy.notifications.approvedDescription
        : copy.notifications.rejectedDescription;

      return {
        applicantName,
        description: descriptionTemplate
          .replace(HISTORY_TEMPLATE_TOKENS.APPLICANT, applicantName)
          .replace(HISTORY_TEMPLATE_TOKENS.VEHICLE, vehicleSummary),
        dossierId: normalizedDossierId,
        id: normalizedDossierId,
        isRead: false,
        relativeTime: formatNotificationRelativeTime(
          dossier.createdAt,
          copy,
          referenceMs,
        ),
        status: isApproved
          ? APPLICATION_STATUS_VALUES.APPROVED
          : APPLICATION_STATUS_VALUES.REJECTED,
        title: isApproved
          ? copy.notifications.approvedTitle
          : copy.notifications.rejectedTitle,
      };
    });

  return sanitizeDossierNotifications(mappedNotifications, copy);
};

const sanitizePageSize = (
  requestedPageSize?: number,
  legacyLimit?: number,
): number => {
  const candidate = requestedPageSize ?? legacyLimit;
  if (typeof candidate !== 'number' || !Number.isFinite(candidate)) {
    return HISTORY_QUERY_LIMITS.DEFAULT_DOSSIERS_PAGE_SIZE;
  }

  const floored = Math.floor(candidate);
  return floored >= HISTORY_QUERY_LIMITS.MIN_PAGE_SIZE
    ? floored
    : HISTORY_QUERY_LIMITS.DEFAULT_DOSSIERS_PAGE_SIZE;
};

const sanitizeOffset = (requestedOffset?: number): number => {
  if (typeof requestedOffset !== 'number' || !Number.isFinite(requestedOffset)) {
    return HISTORY_QUERY_LIMITS.DEFAULT_OFFSET;
  }

  const floored = Math.floor(requestedOffset);
  return floored >= HISTORY_QUERY_LIMITS.DEFAULT_OFFSET
    ? floored
    : HISTORY_QUERY_LIMITS.DEFAULT_OFFSET;
};

export const fetchAdvisorCreditApplications = async (
  client: SupabaseClient = supabase,
  options?: FetchAdvisorCreditApplicationsOptions,
): Promise<FetchAdvisorCreditApplicationsPage> => {
  const callerSignal = options?.signal;
  if (callerSignal?.aborted) {
    throw createAbortError();
  }

  const pageSize = sanitizePageSize(options?.pageSize, options?.limit);
  const offset = sanitizeOffset(options?.offset);
  const requestController = new AbortController();

  let didTimeout = false;
  let didCallerAbort = false;
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  let callerAbortListener: (() => void) | undefined;
  let requestAbortListener: (() => void) | undefined;

  if (callerSignal) {
    callerAbortListener = (): void => {
      didCallerAbort = true;
      requestController.abort();
    };
    callerSignal.addEventListener(
      HISTORY_EVENT_NAMES.ABORT,
      callerAbortListener,
      { once: true },
    );
  }

  try {
    const abortPromise = new Promise<never>((_, reject) => {
      requestAbortListener = (): void => {
        if (didTimeout) {
          reject(new HistoryServiceError(HISTORY_ERROR_CODES.TIMEOUT));
          return;
        }
        reject(createAbortError());
      };

      requestController.signal.addEventListener(
        HISTORY_EVENT_NAMES.ABORT,
        requestAbortListener,
        { once: true },
      );
    });

    timeoutId = setTimeout(() => {
      if (!requestController.signal.aborted) {
        didTimeout = true;
        requestController.abort();
      }
    }, HISTORY_QUERY_LIMITS.REQUEST_TIMEOUT_MS);

    const orderedQuery = client
      .from(HISTORY_DB_TABLES.CREDIT_APPLICATIONS)
      .select(HISTORY_SELECT_COLUMNS)
      .order(HISTORY_DB_COLUMNS.CREATED_AT, {
        ascending: false,
      }) as unknown as RangeableOrderedQuery;

    const rangedQuery =
      typeof orderedQuery.range === 'function'
        ? orderedQuery.range(offset, offset + pageSize)
        : orderedQuery.limit?.(pageSize + 1);

    const executableQuery: PromiseLike<SelectApplicationsQueryResponse> =
      rangedQuery && typeof rangedQuery.abortSignal === 'function'
        ? rangedQuery.abortSignal(requestController.signal)
        : (rangedQuery as unknown as PromiseLike<SelectApplicationsQueryResponse>);

    const { data, error } = await Promise.race([
      Promise.resolve(executableQuery),
      abortPromise,
    ]);

    if (didCallerAbort || callerSignal?.aborted) {
      throw createAbortError();
    }

    if (didTimeout) {
      throw new HistoryServiceError(HISTORY_ERROR_CODES.TIMEOUT);
    }

    if (error) {
      if (isAbortError(error)) {
        throw createAbortError();
      }
      console.error(HISTORY_INTERNAL_STRINGS.LOG_FETCH_FAILED, error);
      throw classifySupabaseError(error);
    }

    const fetchedRows = Array.isArray(data)
      ? (data as CreditApplicationRow[])
      : [];
    const hasMore = fetchedRows.length > pageSize;
    const rows = hasMore ? fetchedRows.slice(0, pageSize) : fetchedRows;

    return {
      hasMore,
      nextOffset: offset + pageSize,
      rows,
    };
  } catch (caughtError) {
    if (didCallerAbort || callerSignal?.aborted) {
      throw createAbortError();
    }

    if (didTimeout) {
      throw new HistoryServiceError(HISTORY_ERROR_CODES.TIMEOUT);
    }

    if (isAbortError(caughtError)) {
      throw createAbortError();
    }

    if (isHistoryServiceError(caughtError)) {
      throw caughtError;
    }

    console.error(HISTORY_INTERNAL_STRINGS.LOG_FETCH_UNEXPECTED, caughtError);
    throw classifySupabaseError(caughtError);
  } finally {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
    if (callerSignal && callerAbortListener) {
      callerSignal.removeEventListener(
        HISTORY_EVENT_NAMES.ABORT,
        callerAbortListener,
      );
    }
    if (requestAbortListener) {
      requestController.signal.removeEventListener(
        HISTORY_EVENT_NAMES.ABORT,
        requestAbortListener,
      );
    }
  }
};
