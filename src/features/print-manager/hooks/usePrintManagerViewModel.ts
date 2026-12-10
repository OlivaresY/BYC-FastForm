import type { SupabaseClient } from '@supabase/supabase-js';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { esCR } from '@/shared/i18n';
import {
  PRINT_MANAGER_APPLICATION_STATUSES,
  PRINT_MANAGER_ERROR_CODES,
  PRINT_MANAGER_FETCH_MODES,
  PRINT_MANAGER_FORMATTING_NUMBERS,
  PRINT_MANAGER_INTERNAL_STRINGS,
  PRINT_MANAGER_PAGE_COUNTS,
  PRINT_MANAGER_PAGE_NUMBERS,
  PRINT_MANAGER_REGIMES,
  PRINT_MANAGER_TEMPLATE_TOKENS,
} from '../constants';
import {
  fetchDossierForPrintManagerById,
  isPrintManagerServiceError,
} from '../services';
import type {
  CreditApplicationRegime,
  PrintManagerBankId,
  PrintManagerBankOption,
  PrintManagerDossierDetail,
  PrintManagerErrorCode,
  PrintManagerPageNumber,
  UsePrintManagerViewModelOptions,
  UsePrintManagerViewModelResult,
} from '../types';

const ERROR_MESSAGES_BY_CODE: Readonly<Record<PrintManagerErrorCode, string>> =
  {
    [PRINT_MANAGER_ERROR_CODES.AUTH_REQUIRED]:
      esCR.printManager.errors.authRequired,
    [PRINT_MANAGER_ERROR_CODES.INVALID_DOSSIER_ID]:
      esCR.printManager.errors.invalidDossierId,
    [PRINT_MANAGER_ERROR_CODES.LOAD_FAILED]: esCR.printManager.errors.loadFailed,
    [PRINT_MANAGER_ERROR_CODES.NETWORK_ERROR]:
      esCR.printManager.errors.networkError,
    [PRINT_MANAGER_ERROR_CODES.NOT_FOUND]: esCR.printManager.errors.notFound,
    [PRINT_MANAGER_ERROR_CODES.PRINT_BLOCKED]:
      esCR.printManager.errors.printBlocked,
    [PRINT_MANAGER_ERROR_CODES.PRINT_FAILED]:
      esCR.printManager.errors.printFailed,
    [PRINT_MANAGER_ERROR_CODES.TIMEOUT]: esCR.printManager.errors.timeoutError,
  };

const PAGE_TITLES_BY_REGIME: Readonly<
  Record<
    CreditApplicationRegime | typeof PRINT_MANAGER_INTERNAL_STRINGS.FALLBACK_REGIME_KEY,
    Readonly<Record<PrintManagerPageNumber, string>>
  >
> = {
  [PRINT_MANAGER_INTERNAL_STRINGS.FALLBACK_REGIME_KEY]: {
    [PRINT_MANAGER_PAGE_NUMBERS.PAGE_1]: esCR.printManager.pages.page1,
    [PRINT_MANAGER_PAGE_NUMBERS.PAGE_2]: esCR.printManager.pages.page2,
    [PRINT_MANAGER_PAGE_NUMBERS.PAGE_3]: esCR.printManager.pages.page3,
    [PRINT_MANAGER_PAGE_NUMBERS.PAGE_4]: esCR.printManager.pages.page4,
  },
  [PRINT_MANAGER_REGIMES.LEGAL]: {
    [PRINT_MANAGER_PAGE_NUMBERS.PAGE_1]: esCR.printManager.pages.legal.page1,
    [PRINT_MANAGER_PAGE_NUMBERS.PAGE_2]: esCR.printManager.pages.legal.page2,
    [PRINT_MANAGER_PAGE_NUMBERS.PAGE_3]: esCR.printManager.pages.legal.page3,
    [PRINT_MANAGER_PAGE_NUMBERS.PAGE_4]: esCR.printManager.pages.legal.page4,
  },
  [PRINT_MANAGER_REGIMES.PHYSICAL]: {
    [PRINT_MANAGER_PAGE_NUMBERS.PAGE_1]: esCR.printManager.pages.physical.page1,
    [PRINT_MANAGER_PAGE_NUMBERS.PAGE_2]: esCR.printManager.pages.physical.page2,
    [PRINT_MANAGER_PAGE_NUMBERS.PAGE_3]: esCR.printManager.pages.physical.page3,
    [PRINT_MANAGER_PAGE_NUMBERS.PAGE_4]: esCR.printManager.pages.physical.page4,
  },
};

const isAbortError = (error: unknown): boolean =>
  error instanceof Error &&
  error.name === PRINT_MANAGER_INTERNAL_STRINGS.ABORT_ERROR_NAME;

const formatSelectedBanksBadgeLabel = (count: number): string => {
  if (count === PRINT_MANAGER_FORMATTING_NUMBERS.EMPTY_COUNT) {
    return esCR.printManager.badges.selectedBanksZero;
  }
  if (count === PRINT_MANAGER_FORMATTING_NUMBERS.SINGULAR_COUNT) {
    return esCR.printManager.badges.selectedBanksSingular;
  }
  return esCR.printManager.badges.selectedBanksPlural.replace(
    PRINT_MANAGER_TEMPLATE_TOKENS.COUNT,
    String(count),
  );
};

const formatTotalPagesBadgeLabel = (count: number): string => {
  if (count === PRINT_MANAGER_FORMATTING_NUMBERS.EMPTY_COUNT) {
    return esCR.printManager.badges.totalPagesZero;
  }
  if (count === PRINT_MANAGER_FORMATTING_NUMBERS.SINGULAR_COUNT) {
    return esCR.printManager.badges.totalPagesSingular;
  }
  return esCR.printManager.badges.totalPagesPlural.replace(
    PRINT_MANAGER_TEMPLATE_TOKENS.COUNT,
    String(count),
  );
};

const resolveBoundedPageNumber = (page: number): PrintManagerPageNumber => {
  const truncated = Math.trunc(page);
  const bounded = Math.min(
    PRINT_MANAGER_PAGE_NUMBERS.MAX_PAGE,
    Math.max(PRINT_MANAGER_PAGE_NUMBERS.MIN_PAGE, truncated),
  );
  return bounded as PrintManagerPageNumber;
};

interface FetchContext {
  client: SupabaseClient | undefined;
  dossierId: string;
}

type FetchMode =
  (typeof PRINT_MANAGER_FETCH_MODES)[keyof typeof PRINT_MANAGER_FETCH_MODES];

export const usePrintManagerViewModel = (
  options: UsePrintManagerViewModelOptions,
): UsePrintManagerViewModelResult => {
  const { client, dossierId, onPrint } = options;

  const [trackedContext, setTrackedContext] = useState<FetchContext>({
    client,
    dossierId,
  });
  const [settledContext, setSettledContext] = useState<FetchContext>({
    client,
    dossierId,
  });
  const [detail, setDetail] = useState<PrintManagerDossierDetail | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedBankIds, setSelectedBankIds] = useState<
    readonly PrintManagerBankId[]
  >([]);
  const [currentPage, setCurrentPage] = useState<PrintManagerPageNumber>(
    PRINT_MANAGER_PAGE_NUMBERS.MIN_PAGE,
  );
  const [printCurrentPageOnly, setPrintCurrentPageOnly] =
    useState<boolean>(false);
  const [isPrinting, setIsPrinting] = useState<boolean>(false);
  const [printError, setPrintError] = useState<string | null>(null);

  if (
    trackedContext.client !== client ||
    trackedContext.dossierId !== dossierId
  ) {
    setTrackedContext({ client, dossierId });
    setDetail(null);
    setError(null);
    setSelectedBankIds([]);
    setCurrentPage(PRINT_MANAGER_PAGE_NUMBERS.MIN_PAGE);
    setPrintCurrentPageOnly(false);
    setPrintError(null);
    setIsPrinting(false);
    setIsRefreshing(false);
    setIsLoading(true);
  }

  const isSyncedToContext =
    settledContext.client === client && settledContext.dossierId === dossierId;

  const effectiveDetail = isSyncedToContext ? detail : null;
  const effectiveIsLoading = isSyncedToContext ? isLoading : true;
  const effectiveIsRefreshing = isSyncedToContext ? isRefreshing : false;
  const effectiveError = isSyncedToContext ? error : null;
  const effectiveSelectedBankIds = useMemo<readonly PrintManagerBankId[]>(
    () => (isSyncedToContext ? selectedBankIds : []),
    [isSyncedToContext, selectedBankIds],
  );
  const effectiveCurrentPage: PrintManagerPageNumber = isSyncedToContext
    ? currentPage
    : PRINT_MANAGER_PAGE_NUMBERS.MIN_PAGE;
  const effectivePrintCurrentPageOnly = isSyncedToContext
    ? printCurrentPageOnly
    : false;
  const effectiveIsPrinting = isSyncedToContext ? isPrinting : false;
  const effectivePrintError = isSyncedToContext ? printError : null;

  const isMountedRef = useRef<boolean>(true);
  const requestSequenceRef = useRef<number>(0);
  const activeAbortControllerRef = useRef<AbortController | null>(null);
  const isPrintingRef = useRef<boolean>(false);

  const applyFetchSuccess = useCallback(
    (
      fetchedDetail: PrintManagerDossierDetail,
      mode: FetchMode,
      controller: AbortController,
      currentRequestId: number,
    ): void => {
      if (
        !isMountedRef.current ||
        controller.signal.aborted ||
        currentRequestId !== requestSequenceRef.current
      ) {
        return;
      }

      setDetail(fetchedDetail);
      setSelectedBankIds(
        fetchedDetail.availableBanks.map((bank) => bank.code),
      );
      if (mode === PRINT_MANAGER_FETCH_MODES.INITIAL) {
        setCurrentPage(PRINT_MANAGER_PAGE_NUMBERS.MIN_PAGE);
        setPrintCurrentPageOnly(false);
        setPrintError(null);
        setIsPrinting(false);
      }
      setError(null);
      setSettledContext({ client, dossierId });
    },
    [client, dossierId],
  );

  const applyFetchError = useCallback(
    (
      caughtError: unknown,
      mode: FetchMode,
      controller: AbortController,
      currentRequestId: number,
    ): void => {
      if (
        !isMountedRef.current ||
        controller.signal.aborted ||
        isAbortError(caughtError) ||
        currentRequestId !== requestSequenceRef.current
      ) {
        return;
      }

      const resolvedError = isPrintManagerServiceError(caughtError)
        ? ERROR_MESSAGES_BY_CODE[caughtError.code]
        : esCR.printManager.errors.loadFailed;

      if (mode !== PRINT_MANAGER_FETCH_MODES.REFRESH) {
        setDetail(null);
        setSelectedBankIds([]);
      }
      if (mode === PRINT_MANAGER_FETCH_MODES.INITIAL) {
        setCurrentPage(PRINT_MANAGER_PAGE_NUMBERS.MIN_PAGE);
        setPrintCurrentPageOnly(false);
        setPrintError(null);
        setIsPrinting(false);
      }
      setError(resolvedError);
      setSettledContext({ client, dossierId });
    },
    [client, dossierId],
  );

  const finalizeFetch = useCallback(
    (controller: AbortController, currentRequestId: number): void => {
      if (activeAbortControllerRef.current === controller) {
        activeAbortControllerRef.current = null;
      }

      if (
        isMountedRef.current &&
        currentRequestId === requestSequenceRef.current
      ) {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [],
  );

  const executeFetch = useCallback(
    async (mode: FetchMode): Promise<void> => {
      activeAbortControllerRef.current?.abort();

      const controller = new AbortController();
      activeAbortControllerRef.current = controller;
      requestSequenceRef.current += 1;
      const currentRequestId = requestSequenceRef.current;

      try {
        const fetchedDetail = await fetchDossierForPrintManagerById(
          dossierId,
          client,
          controller.signal,
        );
        applyFetchSuccess(fetchedDetail, mode, controller, currentRequestId);
      } catch (caughtError) {
        applyFetchError(caughtError, mode, controller, currentRequestId);
      } finally {
        finalizeFetch(controller, currentRequestId);
      }
    },
    [applyFetchError, applyFetchSuccess, client, dossierId, finalizeFetch],
  );

  useEffect(() => {
    isMountedRef.current = true;

    return (): void => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    isPrintingRef.current = false;
    void executeFetch(PRINT_MANAGER_FETCH_MODES.INITIAL);

    return (): void => {
      requestSequenceRef.current += 1;
      activeAbortControllerRef.current?.abort();
      activeAbortControllerRef.current = null;
      isPrintingRef.current = false;
    };
  }, [executeFetch]);

  const retry = useCallback((): void => {
    if (!isMountedRef.current) {
      return;
    }

    setDetail(null);
    setSelectedBankIds([]);
    setError(null);
    setPrintError(null);
    setIsRefreshing(false);
    setIsLoading(true);
    void executeFetch(PRINT_MANAGER_FETCH_MODES.RETRY);
  }, [executeFetch]);

  const refresh = useCallback((): void => {
    if (!isMountedRef.current) {
      return;
    }

    setError(null);
    setPrintError(null);
    setIsRefreshing(true);
    void executeFetch(PRINT_MANAGER_FETCH_MODES.REFRESH);
  }, [executeFetch]);

  const availableBanks = useMemo<readonly PrintManagerBankOption[]>(
    () => effectiveDetail?.availableBanks ?? [],
    [effectiveDetail],
  );

  const selectedBankIdSet = useMemo<ReadonlySet<PrintManagerBankId>>(
    () => new Set(effectiveSelectedBankIds),
    [effectiveSelectedBankIds],
  );

  const isBankSelected = useCallback(
    (bankId: PrintManagerBankId): boolean => selectedBankIdSet.has(bankId),
    [selectedBankIdSet],
  );

  const toggleBankSelection = useCallback(
    (bankId: PrintManagerBankId): void => {
      if (!isMountedRef.current || !effectiveDetail) {
        return;
      }

      const isKnownAvailableBank = effectiveDetail.availableBanks.some(
        (bank) => bank.code === bankId,
      );
      if (!isKnownAvailableBank) {
        return;
      }

      setPrintError(null);
      setSelectedBankIds((previousIds) => {
        const nextSet = new Set(previousIds);
        if (nextSet.has(bankId)) {
          nextSet.delete(bankId);
        } else {
          nextSet.add(bankId);
        }

        return effectiveDetail.availableBanks
          .filter((bank) => nextSet.has(bank.code))
          .map((bank) => bank.code);
      });
    },
    [effectiveDetail],
  );

  const selectedBanksCount = effectiveSelectedBankIds.length;

  const selectedBanksBadgeLabel = useMemo<string>(
    () => formatSelectedBanksBadgeLabel(selectedBanksCount),
    [selectedBanksCount],
  );

  const totalPagesToPrint = useMemo<number>(() => {
    if (effectivePrintCurrentPageOnly) {
      return selectedBanksCount * PRINT_MANAGER_PAGE_COUNTS.SINGLE_PAGE_COUNT;
    }

    return availableBanks.reduce<number>(
      (sum, bank) =>
        selectedBankIdSet.has(bank.code) ? sum + bank.pageCount : sum,
      PRINT_MANAGER_FORMATTING_NUMBERS.EMPTY_COUNT,
    );
  }, [
    availableBanks,
    effectivePrintCurrentPageOnly,
    selectedBankIdSet,
    selectedBanksCount,
  ]);

  const totalPagesBadgeLabel = useMemo<string>(
    () => formatTotalPagesBadgeLabel(totalPagesToPrint),
    [totalPagesToPrint],
  );

  const totalPages = PRINT_MANAGER_PAGE_COUNTS.TOTAL_PAGES_COUNT;
  const canGoPrevious =
    effectiveCurrentPage > PRINT_MANAGER_PAGE_NUMBERS.MIN_PAGE;
  const canGoNext = effectiveCurrentPage < PRINT_MANAGER_PAGE_NUMBERS.MAX_PAGE;

  const currentPageTitle = useMemo<string>(() => {
    const regimeKey =
      effectiveDetail?.regime ??
      PRINT_MANAGER_INTERNAL_STRINGS.FALLBACK_REGIME_KEY;
    return PAGE_TITLES_BY_REGIME[regimeKey][effectiveCurrentPage];
  }, [effectiveCurrentPage, effectiveDetail?.regime]);

  const pageCounterLabel = useMemo<string>(
    () =>
      esCR.printManager.header.pageCounterTemplate
        .replace(
          PRINT_MANAGER_TEMPLATE_TOKENS.CURRENT,
          String(effectiveCurrentPage),
        )
        .replace(PRINT_MANAGER_TEMPLATE_TOKENS.TOTAL, String(totalPages)),
    [effectiveCurrentPage, totalPages],
  );

  const goToPreviousPage = useCallback((): void => {
    if (!isMountedRef.current) {
      return;
    }

    setPrintError(null);
    setCurrentPage((previousPage) =>
      resolveBoundedPageNumber(
        previousPage - PRINT_MANAGER_PAGE_COUNTS.SINGLE_PAGE_COUNT,
      ),
    );
  }, []);

  const goToNextPage = useCallback((): void => {
    if (!isMountedRef.current) {
      return;
    }

    setPrintError(null);
    setCurrentPage((previousPage) =>
      resolveBoundedPageNumber(
        previousPage + PRINT_MANAGER_PAGE_COUNTS.SINGLE_PAGE_COUNT,
      ),
    );
  }, []);

  const goToPage = useCallback((page: PrintManagerPageNumber): void => {
    if (!isMountedRef.current || !Number.isFinite(page)) {
      return;
    }

    setPrintError(null);
    setCurrentPage(resolveBoundedPageNumber(page));
  }, []);

  const togglePrintCurrentPageOnly = useCallback((): void => {
    if (!isMountedRef.current) {
      return;
    }

    setPrintError(null);
    setPrintCurrentPageOnly((previousValue) => !previousValue);
  }, []);

  const clearPrintError = useCallback((): void => {
    if (!isMountedRef.current) {
      return;
    }

    setPrintError(null);
  }, []);

  const canExecutePrint = Boolean(
    effectiveDetail &&
      effectiveDetail.status === PRINT_MANAGER_APPLICATION_STATUSES.APPROVED &&
      effectiveDetail.canPrint &&
      selectedBanksCount > PRINT_MANAGER_FORMATTING_NUMBERS.EMPTY_COUNT &&
      !effectiveIsPrinting,
  );

  const requestPrint = useCallback(async (): Promise<boolean> => {
    if (!isMountedRef.current || !isSyncedToContext || isPrintingRef.current) {
      return false;
    }

    if (
      !effectiveDetail ||
      effectiveDetail.status !== PRINT_MANAGER_APPLICATION_STATUSES.APPROVED ||
      !effectiveDetail.canPrint
    ) {
      setPrintError(
        effectiveDetail?.approvalLockReason ??
          esCR.printManager.errors.printBlocked,
      );
      return false;
    }

    if (
      effectiveSelectedBankIds.length ===
      PRINT_MANAGER_FORMATTING_NUMBERS.EMPTY_COUNT
    ) {
      setPrintError(esCR.printManager.errors.noBanksSelected);
      return false;
    }

    const capturedRequestSequence = requestSequenceRef.current;
    isPrintingRef.current = true;
    setIsPrinting(true);
    setPrintError(null);

    try {
      await onPrint?.({
        currentPage: effectiveCurrentPage,
        detail: effectiveDetail,
        printCurrentPageOnly: effectivePrintCurrentPageOnly,
        selectedBankIds: effectiveSelectedBankIds,
        totalPagesToPrint,
      });
      return true;
    } catch (caughtPrintError) {
      console.warn(
        PRINT_MANAGER_INTERNAL_STRINGS.LOG_PRINT_FAILED,
        caughtPrintError,
      );

      if (
        isMountedRef.current &&
        capturedRequestSequence === requestSequenceRef.current
      ) {
        const errorMessage =
          caughtPrintError instanceof Error &&
          caughtPrintError.message.trim().length >
            PRINT_MANAGER_FORMATTING_NUMBERS.EMPTY_COUNT
            ? caughtPrintError.message.trim()
            : esCR.printManager.errors.printFailed;
        setPrintError(errorMessage);
      }

      return false;
    } finally {
      isPrintingRef.current = false;
      if (
        isMountedRef.current &&
        capturedRequestSequence === requestSequenceRef.current
      ) {
        setIsPrinting(false);
      }
    }
  }, [
    effectiveCurrentPage,
    effectiveDetail,
    effectivePrintCurrentPageOnly,
    effectiveSelectedBankIds,
    isSyncedToContext,
    onPrint,
    totalPagesToPrint,
  ]);

  return {
    availableBanks,
    canExecutePrint,
    canGoNext,
    canGoPrevious,
    clearPrintError,
    currentPage: effectiveCurrentPage,
    currentPageTitle,
    detail: effectiveDetail,
    error: effectiveError,
    goToNextPage,
    goToPage,
    goToPreviousPage,
    isBankSelected,
    isLoading: effectiveIsLoading,
    isPrinting: effectiveIsPrinting,
    isRefreshing: effectiveIsRefreshing,
    pageCounterLabel,
    printCurrentPageOnly: effectivePrintCurrentPageOnly,
    printError: effectivePrintError,
    refresh,
    requestPrint,
    retry,
    selectedBankIds: effectiveSelectedBankIds,
    selectedBanksBadgeLabel,
    selectedBanksCount,
    toggleBankSelection,
    togglePrintCurrentPageOnly,
    totalPages,
    totalPagesBadgeLabel,
    totalPagesToPrint,
  };
};
