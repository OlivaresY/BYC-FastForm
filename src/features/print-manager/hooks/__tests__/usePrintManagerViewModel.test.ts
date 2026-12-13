import type { SupabaseClient } from '@supabase/supabase-js';
import { SELECTED_BANK_CODES } from '@/features/credit-wizard/types';
import { esCR } from '@/shared/i18n';
import {
  PRINT_MANAGER_APPLICATION_STATUSES,
  PRINT_MANAGER_ERROR_CODES,
  PRINT_MANAGER_PAGE_COUNTS,
  PRINT_MANAGER_PAGE_NUMBERS,
  PRINT_MANAGER_REGIMES,
  PRINT_MANAGER_TEMPLATE_TOKENS,
} from '../../constants';
import {
  mapCreditApplicationRowToPrintManagerDetail,
  PrintManagerServiceError,
} from '../../services';
import * as printManagerService from '../../services/printManager.service';
import type {
  ApplicationStatus,
  MasterCreditApplicationPayload,
  PrintManagerBankId,
  PrintManagerCreditApplicationRow,
  PrintManagerDossierDetail,
  PrintManagerPageNumber,
  PrintManagerPrintRequestPayload,
} from '../../types';
import { PrintManagerViewModelPageObject } from './usePrintManagerViewModel.po';

const FIXTURE_USER_ID = '550e8400-e29b-41d4-a716-446655440000' as const;
const MIDDAY_AUGUST_ISO = '2026-08-15T18:00:00.000Z' as const;

const buildPhysicalRow = (options?: {
  id?: string;
  selectedBanks?: PrintManagerBankId[];
  status?: ApplicationStatus;
}): PrintManagerCreditApplicationRow => {
  const selectedBanks = options?.selectedBanks ?? [
    SELECTED_BANK_CODES.BAC,
    SELECTED_BANK_CODES.BNCR,
  ];
  const status = options?.status ?? PRINT_MANAGER_APPLICATION_STATUSES.APPROVED;

  const payload: Extract<MasterCreditApplicationPayload, { regime: 'physical' }> =
    {
      applicant: {
        regime: 'physical',
        values: {
          birthDate: '15-08-1988',
          firstLastName: 'Rodríguez',
          firstName: 'Carlos',
          gender: 'male',
          identificationNumber: '1-1234-0567',
          identificationType: 'national_id',
          maritalStatus: 'single',
          middleName: 'Alberto',
          nationality: 'CR',
          nationalityOther: '',
          secondLastName: 'Castro',
        },
        vehicleBeneficiary: 'same_holder',
      },
      bankAuthorizations: {
        autoriza_buros_credito: true,
        autoriza_sugef_cic: true,
        banco_bac: selectedBanks.includes(SELECTED_BANK_CODES.BAC),
        banco_bncr: selectedBanks.includes(SELECTED_BANK_CODES.BNCR),
        banco_carro_facil: selectedBanks.includes(
          SELECTED_BANK_CODES.CARRO_FACIL,
        ),
        banco_promerica: selectedBanks.includes(SELECTED_BANK_CODES.PROMERICA),
        banco_scotiabank: selectedBanks.includes(
          SELECTED_BANK_CODES.SCOTIABANK,
        ),
      },
      contact: {
        commercialReference: {
          companyReference: 'Corporación CoriMotors S.A.',
          ibanAccount: 'CR05015202001026284066',
          referencePhone: '+506 2200-0000',
        },
        contactInfo: {
          cellPhone: '+506 8888-8888',
          email: 'carlos.rodriguez@correo.cr',
          homePhone: '+506 2222-2222',
        },
        employmentData: {
          employer: 'Tech Solutions CR',
          employmentStatus: 'salaried_private',
          entryDate: '01-03-2020',
          officePhone: '+506 2210-1010',
          profession: 'Ingeniero de Sistemas',
        },
        financialCapacity: {
          currency: 'CRC',
          grossIncome: 2500000,
          netIncome: 2100000,
          otherIncomes: 150000,
        },
        residentialAddress: {
          canton: 'Alajuela',
          district: 'Alajuela',
          exactAddress: '200m norte del parque central',
          province: 'Alajuela',
        },
      },
      regime: 'physical',
      selectedBanks,
      status,
      templateVersion: 'v1',
      userId: FIXTURE_USER_ID,
      vehicleCredit: {
        anio: '2026',
        color: 'Blanco',
        marca: 'BYD',
        modelo: 'Song Plus',
        moneda: 'USD',
        monto_financiar: 32000,
        monto_prima: 8000,
        plazo_meses: 60,
        valor_vehiculo: 40000,
      },
    };

  return {
    created_at: MIDDAY_AUGUST_ISO,
    id: options?.id ?? 'dossier-001',
    payload,
    regime: PRINT_MANAGER_REGIMES.PHYSICAL,
    selected_banks: selectedBanks,
    status,
    template_version: 'v1',
    user_id: FIXTURE_USER_ID,
  };
};

const buildLegalRow = (options?: {
  id?: string;
  selectedBanks?: PrintManagerBankId[];
  status?: ApplicationStatus;
}): PrintManagerCreditApplicationRow => {
  const selectedBanks = options?.selectedBanks ?? [
    SELECTED_BANK_CODES.BAC,
    SELECTED_BANK_CODES.PROMERICA,
    SELECTED_BANK_CODES.CARRO_FACIL,
  ];
  const status = options?.status ?? PRINT_MANAGER_APPLICATION_STATUSES.APPROVED;

  const payload: Extract<MasterCreditApplicationPayload, { regime: 'legal' }> = {
    applicant: {
      regime: 'legal',
      values: {
        identificationNumber: '3-101-123456',
        identificationType: 'legal_id',
        legalName: 'Transportes del Valle S.A.',
        representativeIdentification: '1-1150-0222',
        representativeName: 'María Fernanda Solís Rojas',
      },
      vehicleBeneficiary: 'same_holder',
    },
    bankAuthorizations: {
      autoriza_buros_credito: true,
      autoriza_sugef_cic: true,
      banco_bac: selectedBanks.includes(SELECTED_BANK_CODES.BAC),
      banco_bncr: selectedBanks.includes(SELECTED_BANK_CODES.BNCR),
      banco_carro_facil: selectedBanks.includes(
        SELECTED_BANK_CODES.CARRO_FACIL,
      ),
      banco_promerica: selectedBanks.includes(SELECTED_BANK_CODES.PROMERICA),
      banco_scotiabank: selectedBanks.includes(SELECTED_BANK_CODES.SCOTIABANK),
    },
    contact: {
      commercialActivity: {
        accountingPhone: '+506 2200-1111',
        constitutionDate: '10-05-2015',
        economicSector: 'Comercio',
        economicSectorOther: '',
        employeesCount: 25,
        mainActivity: 'Transporte comercial',
      },
      commercialAddress: {
        canton: 'Central',
        district: 'Carmen',
        exactAddress: 'Paseo Colón, Edificio Centro',
        province: 'San José',
      },
      commercialReference: {
        companyReference: 'Distribuidora Automotriz S.A.',
        ibanAccount: 'CR05015202001026284066',
        referencePhone: '+506 2299-9999',
      },
      contactInfo: {
        cellPhone: '+506 8888-1234',
        email: 'finanzas@valle.cr',
        officePhone: '+506 2200-2222',
      },
      financialStatements: {
        currency: 'USD',
        grossSales: 500000,
        netProfit: 120000,
        otherIncomes: 0,
      },
    },
    regime: 'legal',
    selectedBanks,
    status,
    templateVersion: 'v1',
    userId: FIXTURE_USER_ID,
    vehicleCredit: {
      anio: '2025',
      color: 'Gris Grafito',
      marca: 'BYD',
      modelo: 'Yuan Pro',
      moneda: 'USD',
      monto_financiar: 25000,
      monto_prima: 7000,
      plazo_meses: 60,
      valor_vehiculo: 32000,
    },
  };

  return {
    created_at: MIDDAY_AUGUST_ISO,
    id: options?.id ?? 'dossier-legal-001',
    payload,
    regime: PRINT_MANAGER_REGIMES.LEGAL,
    selected_banks: selectedBanks,
    status,
    template_version: 'v1',
    user_id: FIXTURE_USER_ID,
  };
};

interface DeferredPromise<T> {
  promise: Promise<T>;
  reject: (reason?: unknown) => void;
  resolve: (value: T) => void;
}

const createDeferred = <T>(): DeferredPromise<T> => {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, reject, resolve };
};

const createMockSupabaseClientForDetail = (
  detail: PrintManagerDossierDetail,
): SupabaseClient => {
  const row: PrintManagerCreditApplicationRow = {
    created_at: detail.createdAt,
    id: detail.id,
    payload: detail.rawPayload,
    regime: detail.regime,
    selected_banks: [...detail.selectedBanks],
    status: detail.status,
    template_version: detail.templateVersion,
    user_id: detail.userId,
  };

  return {
    from: jest.fn().mockReturnValue({
      select: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          maybeSingle: jest.fn().mockReturnValue({
            abortSignal: jest.fn().mockResolvedValue({ data: row, error: null }),
          }),
        }),
      }),
    }),
  } as unknown as SupabaseClient;
};

const formatExpectedCounter = (current: number): string =>
  esCR.printManager.header.pageCounterTemplate
    .replace(PRINT_MANAGER_TEMPLATE_TOKENS.CURRENT, String(current))
    .replace(
      PRINT_MANAGER_TEMPLATE_TOKENS.TOTAL,
      String(PRINT_MANAGER_PAGE_COUNTS.TOTAL_PAGES_COUNT),
    );

describe('usePrintManagerViewModel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('transitions from initial loading to resolved dossier with all banks pre-selected and accurate badge totals', async () => {
    // Arrange
    const detail = mapCreditApplicationRowToPrintManagerDetail(buildPhysicalRow());
    const deferred = createDeferred<PrintManagerDossierDetail>();
    const fetchSpy = jest
      .spyOn(printManagerService, 'fetchDossierForPrintManagerById')
      .mockReturnValueOnce(deferred.promise);

    // Act: Initial loading frame
    const po = PrintManagerViewModelPageObject.render({
      dossierId: 'dossier-001',
    });

    expect(po.current.isLoading).toBe(true);
    expect(po.current.detail).toBeNull();
    expect(po.current.selectedBanksCount).toBe(0);
    expect(po.current.selectedBanksBadgeLabel).toBe(
      esCR.printManager.badges.selectedBanksZero,
    );
    expect(po.current.totalPagesToPrint).toBe(0);
    expect(po.current.totalPagesBadgeLabel).toBe(
      esCR.printManager.badges.totalPagesZero,
    );
    expect(po.current.canExecutePrint).toBe(false);
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    // Act: Resolve fetch
    await po.settle(async () => {
      deferred.resolve(detail);
    });

    // Assert
    await po.waitForState(() => {
      expect(po.current.isLoading).toBe(false);
    });
    expect(po.current.error).toBeNull();
    expect(po.current.detail).toEqual(detail);
    expect(po.current.availableBanks).toEqual(detail.availableBanks);
    expect(po.current.selectedBankIds).toEqual([
      SELECTED_BANK_CODES.BAC,
      SELECTED_BANK_CODES.BNCR,
    ]);
    expect(po.current.selectedBanksCount).toBe(2);
    expect(po.current.selectedBanksBadgeLabel).toBe(
      esCR.printManager.badges.selectedBanksPlural.replace(
        PRINT_MANAGER_TEMPLATE_TOKENS.COUNT,
        '2',
      ),
    );
    expect(po.current.totalPagesToPrint).toBe(8);
    expect(po.current.totalPagesBadgeLabel).toBe(
      esCR.printManager.badges.totalPagesPlural.replace(
        PRINT_MANAGER_TEMPLATE_TOKENS.COUNT,
        '8',
      ),
    );
    expect(po.current.canExecutePrint).toBe(true);
  });

  it('toggles individual banks on/off, updates counts and totals, preserves bank order, and ignores invalid bank IDs', async () => {
    // Arrange
    const detail = mapCreditApplicationRowToPrintManagerDetail(buildPhysicalRow());
    jest
      .spyOn(printManagerService, 'fetchDossierForPrintManagerById')
      .mockResolvedValueOnce(detail);

    const po = PrintManagerViewModelPageObject.render({
      dossierId: 'dossier-001',
    });

    await po.waitForState(() => {
      expect(po.current.isLoading).toBe(false);
    });

    // Act 1: Deselect BAC -> singular bank (BNCR = 4 pages)
    po.toggleBankSelection(SELECTED_BANK_CODES.BAC);

    expect(po.current.isBankSelected(SELECTED_BANK_CODES.BAC)).toBe(false);
    expect(po.current.isBankSelected(SELECTED_BANK_CODES.BNCR)).toBe(true);
    expect(po.current.selectedBankIds).toEqual([SELECTED_BANK_CODES.BNCR]);
    expect(po.current.selectedBanksCount).toBe(1);
    expect(po.current.selectedBanksBadgeLabel).toBe(
      esCR.printManager.badges.selectedBanksSingular,
    );
    expect(po.current.totalPagesToPrint).toBe(4);

    // Act 2: Ignore invalid / non-available bank ID
    po.toggleBankSelection(SELECTED_BANK_CODES.SCOTIABANK);
    po.toggleBankSelection('invalid-bank' as PrintManagerBankId);

    expect(po.current.selectedBankIds).toEqual([SELECTED_BANK_CODES.BNCR]);
    expect(po.current.selectedBanksCount).toBe(1);

    // Act 3: Deselect BNCR -> zero banks
    po.toggleBankSelection(SELECTED_BANK_CODES.BNCR);

    expect(po.current.selectedBankIds).toEqual([]);
    expect(po.current.selectedBanksCount).toBe(0);
    expect(po.current.selectedBanksBadgeLabel).toBe(
      esCR.printManager.badges.selectedBanksZero,
    );
    expect(po.current.totalPagesToPrint).toBe(0);
    expect(po.current.canExecutePrint).toBe(false);

    // Act 4: Re-select BNCR then BAC -> canonical availableBanks order preserved
    po.toggleBankSelection(SELECTED_BANK_CODES.BNCR);
    po.toggleBankSelection(SELECTED_BANK_CODES.BAC);

    expect(po.current.selectedBankIds).toEqual([
      SELECTED_BANK_CODES.BAC,
      SELECTED_BANK_CODES.BNCR,
    ]);
    expect(po.current.totalPagesToPrint).toBe(8);
  });

  it('toggles printCurrentPageOnly to calculate 1 page per selected bank and restores full bank page sum when disabled', async () => {
    // Arrange
    const detail = mapCreditApplicationRowToPrintManagerDetail(buildPhysicalRow());
    jest
      .spyOn(printManagerService, 'fetchDossierForPrintManagerById')
      .mockResolvedValueOnce(detail);

    const po = PrintManagerViewModelPageObject.render({
      dossierId: 'dossier-001',
    });

    await po.waitForState(() => {
      expect(po.current.isLoading).toBe(false);
    });

    // Act 1: Enable single-page mode with 2 banks selected -> 2 * 1 = 2 pages
    po.togglePrintCurrentPageOnly();

    expect(po.current.printCurrentPageOnly).toBe(true);
    expect(po.current.totalPagesToPrint).toBe(2);
    expect(po.current.totalPagesBadgeLabel).toBe(
      esCR.printManager.badges.totalPagesPlural.replace(
        PRINT_MANAGER_TEMPLATE_TOKENS.COUNT,
        '2',
      ),
    );

    // Act 2: Deselect 1 bank while in single-page mode -> 1 * 1 = 1 page (singular badge)
    po.toggleBankSelection(SELECTED_BANK_CODES.BAC);

    expect(po.current.totalPagesToPrint).toBe(1);
    expect(po.current.totalPagesBadgeLabel).toBe(
      esCR.printManager.badges.totalPagesSingular,
    );

    // Act 3: Disable single-page mode -> restores full bank pageCount (4 pages)
    po.togglePrintCurrentPageOnly();

    expect(po.current.printCurrentPageOnly).toBe(false);
    expect(po.current.totalPagesToPrint).toBe(4);
    expect(po.current.totalPagesBadgeLabel).toBe(
      esCR.printManager.badges.totalPagesPlural.replace(
        PRINT_MANAGER_TEMPLATE_TOKENS.COUNT,
        '4',
      ),
    );
  });

  it('navigates cleanly across Pages 1-4 with boundary guards and adapts Physical vs Legal currentPageTitle strings', async () => {
    // Arrange 1: Physical dossier
    const physicalDetail =
      mapCreditApplicationRowToPrintManagerDetail(buildPhysicalRow());
    const legalDetail =
      mapCreditApplicationRowToPrintManagerDetail(buildLegalRow());

    const fetchSpy = jest
      .spyOn(printManagerService, 'fetchDossierForPrintManagerById')
      .mockResolvedValueOnce(physicalDetail)
      .mockResolvedValueOnce(legalDetail);

    const po = PrintManagerViewModelPageObject.render({
      dossierId: 'dossier-001',
    });

    await po.waitForState(() => {
      expect(po.current.isLoading).toBe(false);
    });

    // Assert Page 1 boundaries & Physical titles
    expect(po.current.totalPages).toBe(PRINT_MANAGER_PAGE_COUNTS.TOTAL_PAGES_COUNT);
    expect(po.current.currentPage).toBe(PRINT_MANAGER_PAGE_NUMBERS.PAGE_1);
    expect(po.current.canGoPrevious).toBe(false);
    expect(po.current.canGoNext).toBe(true);
    expect(po.current.currentPageTitle).toBe(esCR.printManager.pages.physical.page1);
    expect(po.current.pageCounterLabel).toBe(formatExpectedCounter(1));

    // Clamp below min on previous
    po.goToPreviousPage();
    expect(po.current.currentPage).toBe(PRINT_MANAGER_PAGE_NUMBERS.PAGE_1);

    // Step forward through Pages 2, 3, 4
    po.goToNextPage();
    expect(po.current.currentPage).toBe(PRINT_MANAGER_PAGE_NUMBERS.PAGE_2);
    expect(po.current.canGoPrevious).toBe(true);
    expect(po.current.canGoNext).toBe(true);
    expect(po.current.currentPageTitle).toBe(esCR.printManager.pages.physical.page2);
    expect(po.current.pageCounterLabel).toBe(formatExpectedCounter(2));

    po.goToNextPage();
    expect(po.current.currentPage).toBe(PRINT_MANAGER_PAGE_NUMBERS.PAGE_3);
    expect(po.current.currentPageTitle).toBe(esCR.printManager.pages.physical.page3);
    expect(po.current.pageCounterLabel).toBe(formatExpectedCounter(3));

    po.goToNextPage();
    expect(po.current.currentPage).toBe(PRINT_MANAGER_PAGE_NUMBERS.PAGE_4);
    expect(po.current.canGoPrevious).toBe(true);
    expect(po.current.canGoNext).toBe(false);
    expect(po.current.currentPageTitle).toBe(esCR.printManager.pages.physical.page4);
    expect(po.current.pageCounterLabel).toBe(formatExpectedCounter(4));

    // Clamp above max on next & out-of-range goToPage
    po.goToNextPage();
    expect(po.current.currentPage).toBe(PRINT_MANAGER_PAGE_NUMBERS.PAGE_4);

    po.goToPage(0 as PrintManagerPageNumber);
    expect(po.current.currentPage).toBe(PRINT_MANAGER_PAGE_NUMBERS.PAGE_1);

    po.goToPage(99 as PrintManagerPageNumber);
    expect(po.current.currentPage).toBe(PRINT_MANAGER_PAGE_NUMBERS.PAGE_4);

    po.goToPage(Number.NaN as PrintManagerPageNumber);
    expect(po.current.currentPage).toBe(PRINT_MANAGER_PAGE_NUMBERS.PAGE_4);

    // Arrange 2: Switch to Legal dossier -> verify reset + dynamic Legal page titles
    po.rerender({ dossierId: 'dossier-legal-001' });

    await po.waitForState(() => {
      expect(po.current.isLoading).toBe(false);
      expect(po.current.detail?.id).toBe('dossier-legal-001');
    });

    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(po.current.currentPage).toBe(PRINT_MANAGER_PAGE_NUMBERS.PAGE_1);
    expect(po.current.currentPageTitle).toBe(esCR.printManager.pages.legal.page1);

    po.goToPage(PRINT_MANAGER_PAGE_NUMBERS.PAGE_2);
    expect(po.current.currentPageTitle).toBe(esCR.printManager.pages.legal.page2);

    po.goToPage(PRINT_MANAGER_PAGE_NUMBERS.PAGE_3);
    expect(po.current.currentPageTitle).toBe(esCR.printManager.pages.legal.page3);

    po.goToPage(PRINT_MANAGER_PAGE_NUMBERS.PAGE_4);
    expect(po.current.currentPageTitle).toBe(esCR.printManager.pages.legal.page4);
  });

  it('enforces the Core Business Rule by blocking requestPrint for Pending, Rejected, and Draft dossiers', async () => {
    const blockedStatuses = [
      {
        expectedError: esCR.printManager.approvalLock.pendingMessage,
        status: PRINT_MANAGER_APPLICATION_STATUSES.PENDING,
      },
      {
        expectedError: esCR.printManager.approvalLock.rejectedMessage,
        status: PRINT_MANAGER_APPLICATION_STATUSES.REJECTED,
      },
      {
        expectedError: esCR.printManager.approvalLock.draftMessage,
        status: PRINT_MANAGER_APPLICATION_STATUSES.DRAFT,
      },
    ] as const;

    for (const testCase of blockedStatuses) {
      // Arrange
      const onPrintMock = jest.fn().mockResolvedValue(undefined);
      const blockedDetail = mapCreditApplicationRowToPrintManagerDetail(
        buildPhysicalRow({ status: testCase.status }),
      );
      jest
        .spyOn(printManagerService, 'fetchDossierForPrintManagerById')
        .mockResolvedValueOnce(blockedDetail);

      const po = PrintManagerViewModelPageObject.render({
        dossierId: `dossier-${testCase.status}`,
        onPrint: onPrintMock,
      });

      await po.waitForState(() => {
        expect(po.current.isLoading).toBe(false);
      });

      // Assert pre-state
      expect(po.current.canExecutePrint).toBe(false);

      // Act
      const didPrint = await po.requestPrint();

      // Assert blocked execution
      expect(didPrint).toBe(false);
      expect(onPrintMock).not.toHaveBeenCalled();
      expect(po.current.printError).toBe(testCase.expectedError);
      expect(po.current.isPrinting).toBe(false);

      po.unmount();
      jest.restoreAllMocks();
    }

    // Defense-in-depth: even if canPrint were spoofed true on a non-Approved status, execution stays blocked
    const spoofedOnPrint = jest.fn().mockResolvedValue(undefined);
    const spoofedDetail: PrintManagerDossierDetail = {
      ...mapCreditApplicationRowToPrintManagerDetail(
        buildPhysicalRow({ status: PRINT_MANAGER_APPLICATION_STATUSES.PENDING }),
      ),
      canPrint: true,
    };
    jest
      .spyOn(printManagerService, 'fetchDossierForPrintManagerById')
      .mockResolvedValueOnce(spoofedDetail);

    const spoofedPo = PrintManagerViewModelPageObject.render({
      dossierId: 'dossier-spoofed',
      onPrint: spoofedOnPrint,
    });
    await spoofedPo.waitForState(() => {
      expect(spoofedPo.current.isLoading).toBe(false);
    });

    expect(spoofedPo.current.canExecutePrint).toBe(false);
    expect(await spoofedPo.requestPrint()).toBe(false);
    expect(spoofedOnPrint).not.toHaveBeenCalled();
    expect(spoofedPo.current.printError).toBe(
      esCR.printManager.approvalLock.pendingMessage,
    );
  });

  it('blocks requestPrint with zero banks, executes onPrint with full payload when Approved, guards concurrent prints, and handles errors', async () => {
    // Arrange
    const detail = mapCreditApplicationRowToPrintManagerDetail(buildPhysicalRow());
    const deferredPrint = createDeferred<void>();
    const onPrintMock = jest
      .fn<Promise<void>, [PrintManagerPrintRequestPayload]>()
      .mockImplementationOnce(() => deferredPrint.promise)
      .mockRejectedValueOnce(new Error('Fallo generando PDF'))
      .mockRejectedValueOnce(new Error('   '));

    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(jest.fn());
    jest
      .spyOn(printManagerService, 'fetchDossierForPrintManagerById')
      .mockResolvedValueOnce(detail);

    const po = PrintManagerViewModelPageObject.render({
      dossierId: 'dossier-001',
      onPrint: onPrintMock,
    });

    await po.waitForState(() => {
      expect(po.current.isLoading).toBe(false);
    });

    // Act 1: Deselect all banks -> requestPrint blocked with localized error
    po.toggleBankSelection(SELECTED_BANK_CODES.BAC);
    po.toggleBankSelection(SELECTED_BANK_CODES.BNCR);

    const blockedZeroBanks = await po.requestPrint();
    expect(blockedZeroBanks).toBe(false);
    expect(onPrintMock).not.toHaveBeenCalled();
    expect(po.current.printError).toBe(esCR.printManager.errors.noBanksSelected);

    // Act 2: Re-select BAC, go to Page 3, enable single-page mode, execute print
    po.toggleBankSelection(SELECTED_BANK_CODES.BAC);
    po.goToPage(PRINT_MANAGER_PAGE_NUMBERS.PAGE_3);
    po.togglePrintCurrentPageOnly();
    expect(po.current.printError).toBeNull();

    const pendingFirstPrint = po.startRequestPrint();
    expect(po.current.isPrinting).toBe(true);
    expect(po.current.canExecutePrint).toBe(false);

    // Concurrent call while isPrinting=true is ignored cleanly
    const concurrentResult = await po.requestPrint();
    expect(concurrentResult).toBe(false);
    expect(onPrintMock).toHaveBeenCalledTimes(1);
    expect(onPrintMock).toHaveBeenCalledWith({
      currentPage: PRINT_MANAGER_PAGE_NUMBERS.PAGE_3,
      detail,
      printCurrentPageOnly: true,
      selectedBankIds: [SELECTED_BANK_CODES.BAC],
      totalPagesToPrint: 1,
    });

    let firstResult = false;
    await po.settle(async () => {
      deferredPrint.resolve();
      firstResult = await pendingFirstPrint;
    });

    expect(firstResult).toBe(true);
    expect(po.current.isPrinting).toBe(false);
    expect(po.current.printError).toBeNull();

    // Act 3: onPrint rejection captures error message & clearPrintError clears it
    const failedPrintResult = await po.requestPrint();
    expect(failedPrintResult).toBe(false);
    expect(po.current.isPrinting).toBe(false);
    expect(po.current.printError).toBe('Fallo generando PDF');
    expect(warnSpy).toHaveBeenCalledTimes(1);

    po.clearPrintError();
    expect(po.current.printError).toBeNull();

    // Act 4: Empty-message Error falls back to localized esCR.printManager.errors.printFailed
    const fallbackErrorResult = await po.requestPrint();
    expect(fallbackErrorResult).toBe(false);
    expect(po.current.printError).toBe(esCR.printManager.errors.printFailed);
  });

  it('supports retry(), refresh(), dossierId change reset, and AbortController unmount safety', async () => {
    // Arrange 1: Initial error -> retry() recovers -> refresh() updates data
    const initialDetail = mapCreditApplicationRowToPrintManagerDetail(
      buildPhysicalRow({
        id: 'dossier-retry',
        selectedBanks: [SELECTED_BANK_CODES.BAC],
      }),
    );
    const refreshedDetail = mapCreditApplicationRowToPrintManagerDetail(
      buildPhysicalRow({
        id: 'dossier-retry',
        selectedBanks: [SELECTED_BANK_CODES.BAC, SELECTED_BANK_CODES.BNCR],
      }),
    );
    const mockClient = createMockSupabaseClientForDetail(initialDetail);

    const fetchSpy = jest
      .spyOn(printManagerService, 'fetchDossierForPrintManagerById')
      .mockRejectedValueOnce(
        new PrintManagerServiceError(PRINT_MANAGER_ERROR_CODES.NETWORK_ERROR),
      )
      .mockResolvedValueOnce(initialDetail)
      .mockResolvedValueOnce(refreshedDetail);

    const po = PrintManagerViewModelPageObject.render({
      client: mockClient,
      dossierId: 'dossier-retry',
    });

    await po.waitForState(() => {
      expect(po.current.isLoading).toBe(false);
    });
    expect(po.current.error).toBe(esCR.printManager.errors.networkError);
    expect(po.current.detail).toBeNull();

    // Act: retry()
    po.retry();
    expect(po.current.isLoading).toBe(true);
    expect(po.current.error).toBeNull();

    await po.waitForState(() => {
      expect(po.current.isLoading).toBe(false);
    });
    expect(po.current.detail).toEqual(initialDetail);
    expect(po.current.selectedBankIds).toEqual([SELECTED_BANK_CODES.BAC]);

    // Navigate to Page 2 and turn on single-page mode before switching dossierId
    po.goToPage(PRINT_MANAGER_PAGE_NUMBERS.PAGE_2);
    po.togglePrintCurrentPageOnly();

    // Act: refresh() preserves UI page navigation while refreshing dossier banks
    po.refresh();
    expect(po.current.isRefreshing).toBe(true);

    await po.waitForState(() => {
      expect(po.current.isRefreshing).toBe(false);
    });
    expect(po.current.detail).toEqual(refreshedDetail);
    expect(po.current.selectedBankIds).toEqual([
      SELECTED_BANK_CODES.BAC,
      SELECTED_BANK_CODES.BNCR,
    ]);

    // Arrange 2: Switching dossierId aborts earlier fetch and resets page/single-page/error state
    const firstSwitchDeferred = createDeferred<PrintManagerDossierDetail>();
    const secondSwitchDeferred = createDeferred<PrintManagerDossierDetail>();
    let capturedSignals: AbortSignal[] = [];

    fetchSpy.mockImplementation((_id, _clientArg, signal) => {
      if (signal) {
        capturedSignals.push(signal);
      }
      if (capturedSignals.length === 1) {
        return firstSwitchDeferred.promise;
      }
      return secondSwitchDeferred.promise;
    });

    po.rerender({ client: mockClient, dossierId: 'dossier-next-a' });
    expect(po.current.isLoading).toBe(true);
    expect(po.current.detail).toBeNull();
    expect(po.current.currentPage).toBe(PRINT_MANAGER_PAGE_NUMBERS.PAGE_1);
    expect(po.current.printCurrentPageOnly).toBe(false);
    expect(po.current.printError).toBeNull();
    expect(capturedSignals[0]?.aborted).toBe(false);

    // Rerender immediately to dossier-next-b -> aborts dossier-next-a request
    po.rerender({ client: mockClient, dossierId: 'dossier-next-b' });
    expect(capturedSignals[0]?.aborted).toBe(true);
    expect(capturedSignals[1]?.aborted).toBe(false);

    // Late resolution of aborted dossier-next-a must not overwrite active state
    await po.settle(async () => {
      firstSwitchDeferred.resolve(initialDetail);
    });
    expect(po.current.detail).toBeNull();
    expect(po.current.isLoading).toBe(true);

    // Unmount aborts dossier-next-b request and ignores late resolution
    po.unmount();
    expect(capturedSignals[1]?.aborted).toBe(true);

    await po.settle(async () => {
      secondSwitchDeferred.resolve(refreshedDetail);
    });
  });
});
