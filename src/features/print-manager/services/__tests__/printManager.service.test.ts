import type { SupabaseClient } from '@supabase/supabase-js';
import {
  BANK_KEY_TO_CODE_MAP,
  SELECTED_BANK_CODES,
} from '@/features/credit-wizard/types';
import { esCR } from '@/shared/i18n';
import {
  PRINT_MANAGER_ANNEX_IDS,
  PRINT_MANAGER_APPLICATION_STATUSES,
  PRINT_MANAGER_BANK_CONFIG,
  PRINT_MANAGER_BANK_SHORT_CODES,
  PRINT_MANAGER_DB_COLUMNS,
  PRINT_MANAGER_DB_TABLES,
  PRINT_MANAGER_ERROR_CODES,
  PRINT_MANAGER_FORMATTING_NUMBERS,
  PRINT_MANAGER_INTERNAL_STRINGS,
  PRINT_MANAGER_PAGE_COUNTS,
  PRINT_MANAGER_REGIMES,
  PRINT_MANAGER_SELECT_COLUMNS,
  PRINT_MANAGER_WIZARD_SPECIAL_VALUES,
} from '../../constants';
import type {
  MasterCreditApplicationPayload,
  PrintManagerCreditApplicationRow,
  SelectedBankCode,
} from '../../types';
import {
  fetchDossierForPrintManagerById,
  formatPrintManagerCurrency,
  formatPrintManagerDate,
  formatPrintManagerDateTime,
  formatPrintManagerDownPaymentPercent,
  formatPrintManagerIban,
  mapCreditApplicationRowToPrintManagerDetail,
  PrintManagerServiceError,
} from '../printManager.service';

const FIXTURE_USER_ID = '550e8400-e29b-41d4-a716-446655440000' as const;
const MIDDAY_AUGUST_ISO = '2026-08-15T18:00:00.000Z' as const;

const buildPhysicalPayload = (
  overrides?: Partial<
    Extract<MasterCreditApplicationPayload, { regime: 'physical' }>
  >,
): Extract<MasterCreditApplicationPayload, { regime: 'physical' }> => ({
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
    banco_bac: true,
    banco_bncr: true,
    banco_carro_facil: false,
    banco_promerica: false,
    banco_scotiabank: false,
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
  selectedBanks: [SELECTED_BANK_CODES.BAC, SELECTED_BANK_CODES.BNCR],
  status: PRINT_MANAGER_APPLICATION_STATUSES.APPROVED,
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
  ...overrides,
});

const buildLegalPayload = (
  overrides?: Partial<
    Extract<MasterCreditApplicationPayload, { regime: 'legal' }>
  >,
): Extract<MasterCreditApplicationPayload, { regime: 'legal' }> => ({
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
    banco_bac: true,
    banco_bncr: true,
    banco_carro_facil: true,
    banco_promerica: true,
    banco_scotiabank: true,
  },
  contact: {
    commercialActivity: {
      accountingPhone: '+506 2200-1111',
      constitutionDate: '10-05-2015',
      economicSector: PRINT_MANAGER_WIZARD_SPECIAL_VALUES.ECONOMIC_SECTOR_OTHER,
      economicSectorOther: 'Importación de Repuestos Eléctricos',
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
      ibanAccount: 'cr05-0152-0200-1026-2840-66',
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
  selectedBanks: [
    SELECTED_BANK_CODES.BAC,
    SELECTED_BANK_CODES.BNCR,
    SELECTED_BANK_CODES.PROMERICA,
    SELECTED_BANK_CODES.SCOTIABANK,
    SELECTED_BANK_CODES.CARRO_FACIL,
  ],
  status: PRINT_MANAGER_APPLICATION_STATUSES.APPROVED,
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
    plazo_meses: '60 Meses (5 Años)',
    valor_vehiculo: 32000,
  },
  ...overrides,
});

const buildRow = (
  overrides?: Partial<PrintManagerCreditApplicationRow>,
): PrintManagerCreditApplicationRow => ({
  created_at: MIDDAY_AUGUST_ISO,
  id: 'dossier-001',
  payload: buildPhysicalPayload(),
  regime: PRINT_MANAGER_REGIMES.PHYSICAL,
  selected_banks: [SELECTED_BANK_CODES.BAC, SELECTED_BANK_CODES.BNCR],
  status: PRINT_MANAGER_APPLICATION_STATUSES.APPROVED,
  template_version: 'v1',
  user_id: FIXTURE_USER_ID,
  ...overrides,
});

interface MockSupabaseSingleHarness {
  abortSignalMock: jest.Mock;
  client: SupabaseClient;
  eqMock: jest.Mock;
  fromMock: jest.Mock;
  maybeSingleMock: jest.Mock;
  selectMock: jest.Mock;
}

const createMockSupabaseClient = (
  result: { data: unknown; error: unknown } = { data: buildRow(), error: null },
): MockSupabaseSingleHarness => {
  const abortSignalMock = jest.fn().mockResolvedValue(result);
  const singleResultPromise = Object.assign(Promise.resolve(result), {
    abortSignal: abortSignalMock,
  });
  const maybeSingleMock = jest.fn().mockReturnValue(singleResultPromise);
  const eqMock = jest.fn().mockReturnValue({ maybeSingle: maybeSingleMock });
  const selectMock = jest.fn().mockReturnValue({ eq: eqMock });
  const fromMock = jest.fn().mockReturnValue({ select: selectMock });

  const client = {
    from: fromMock,
  } as unknown as SupabaseClient;

  return {
    abortSignalMock,
    client,
    eqMock,
    fromMock,
    maybeSingleMock,
    selectMock,
  };
};

describe('printManager.service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  describe('mapCreditApplicationRowToPrintManagerDetail', () => {
    it('maps all physical wizard fields across Pages 1-4 including nationalityOther and self beneficiary', () => {
      // Arrange
      const physicalPayload = buildPhysicalPayload();
      const row = buildRow({
        payload: {
          ...physicalPayload,
          applicant: {
            ...physicalPayload.applicant,
            values: {
              ...physicalPayload.applicant.values,
              nationality: PRINT_MANAGER_WIZARD_SPECIAL_VALUES.NATIONALITY_OTHER,
              nationalityOther: 'Canadiense',
            },
          },
        },
      });

      // Act
      const detail = mapCreditApplicationRowToPrintManagerDetail(row);

      // Assert
      expect(detail.id).toBe('dossier-001');
      expect(detail.regime).toBe(PRINT_MANAGER_REGIMES.PHYSICAL);
      expect(detail.regimeLabel).toBe(esCR.printManager.labels.regimes.physical);
      expect(detail.canPrint).toBe(true);
      expect(detail.approvalLockReason).toBeNull();
      expect(detail.applicantName).toBe('Carlos Alberto Rodríguez Castro');
      expect(detail.identificationNumber).toBe('1-1234-0567');
      expect(detail.vehicleSummary).toBe('BYD Song Plus 2026');
      expect(detail.formattedCreatedAt).toBe('15 ago 2026, 12:00 PM');
      expect(detail.defaultBankCode).toBe(SELECTED_BANK_CODES.BAC);
      expect(detail.availableBanks).toEqual([
        {
          code: SELECTED_BANK_CODES.BAC,
          label: esCR.printManager.banks.bac.label,
          pageCount: PRINT_MANAGER_PAGE_COUNTS.TOTAL_PAGES_COUNT,
          shortCode: PRINT_MANAGER_BANK_SHORT_CODES.BAC,
        },
        {
          code: SELECTED_BANK_CODES.BNCR,
          label: esCR.printManager.banks.bncr.label,
          pageCount: PRINT_MANAGER_PAGE_COUNTS.TOTAL_PAGES_COUNT,
          shortCode: PRINT_MANAGER_BANK_SHORT_CODES.BNC,
        },
      ]);

      expect(detail.documentData.regime).toBe(PRINT_MANAGER_REGIMES.PHYSICAL);
      if (detail.documentData.regime !== PRINT_MANAGER_REGIMES.PHYSICAL) {
        throw new Error('Expected physical regime documentData');
      }

      const { page1, page2, page3, page4 } = detail.documentData;

      // Page 1
      expect(page1.applicant).toEqual({
        birthDate: '15 ago 1988',
        cellPhone: '+506 8888-8888',
        email: 'carlos.rodriguez@correo.cr',
        employmentStatus:
          esCR.printManager.labels.employmentStatuses.salaried_private,
        fullName: 'Carlos Alberto Rodríguez Castro',
        gender: esCR.printManager.labels.genders.male,
        grossIncome: '₡2.500.000',
        homePhone: '+506 2222-2222',
        identificationNumber: '1-1234-0567',
        identificationType:
          esCR.printManager.labels.identificationTypes.national_id,
        maritalStatus: esCR.printManager.labels.maritalStatuses.single,
        nationality: 'Canadiense',
      });
      expect(page1.vehicle).toEqual({
        anio: '2026',
        color: 'Blanco',
        currencyCode: 'USD',
        downPaymentPercent: '20%',
        marca: 'BYD',
        modelo: 'Song Plus',
        moneda: esCR.common.catalogs.currencies.USD,
        montoFinanciar: '$32.000',
        montoPrima: '$8.000',
        plazoMeses: `60 ${esCR.printManager.fields.monthsUnit}`,
        valorVehiculo: '$40.000',
      });
      expect(page1.declarations).toEqual({
        autorizaBurosCredito: true,
        autorizaSugefCic: true,
        burosCreditoLabel: esCR.printManager.declarations.acceptedLabel,
        sugefCicLabel: esCR.printManager.declarations.acceptedLabel,
      });

      // Page 2
      expect(page2.address).toEqual({
        canton: 'Alajuela',
        district: 'Alajuela',
        exactAddress: '200m norte del parque central',
        province: 'Alajuela',
      });
      expect(page2.employment).toEqual({
        employer: 'Tech Solutions CR',
        employmentStatus:
          esCR.printManager.labels.employmentStatuses.salaried_private,
        entryDate: '01 mar 2020',
        officePhone: '+506 2210-1010',
        profession: 'Ingeniero de Sistemas',
      });
      expect(page2.financial).toEqual({
        currency: esCR.common.catalogs.currencies.CRC,
        grossIncome: '₡2.500.000',
        netIncome: '₡2.100.000',
        otherIncomes: '₡150.000',
      });

      // Page 3
      expect(page3.reference).toEqual({
        companyReference: 'Corporación CoriMotors S.A.',
        referencePhone: '+506 2200-0000',
      });
      expect(page3.account).toEqual({
        currency: esCR.common.catalogs.currencies.CRC,
        ibanAccount: 'CR05 0152 0200 1026 2840 66',
      });
      expect(page3.ley8204).toEqual({
        acceptedAtFormatted: '15 ago 2026, 12:00 PM',
        declarationBody: esCR.printManager.declarations.ley8204Body,
        declarationTitle: esCR.printManager.declarations.ley8204Title,
        isAccepted: true,
        lawReference: esCR.printManager.declarations.ley8204LawReference,
      });

      // Page 4
      expect(page4.beneficiary).toEqual({
        isSelfBeneficiary: true,
        summaryLabel: esCR.printManager.beneficiary.selfHolderLabel,
        thirdPartyBirthDate: esCR.printManager.empty.notApplicable,
        thirdPartyDocNumber: esCR.printManager.empty.notApplicable,
        thirdPartyDocType: esCR.printManager.empty.notApplicable,
        thirdPartyEmail: esCR.printManager.empty.notApplicable,
        thirdPartyFullName: esCR.printManager.empty.notApplicable,
        thirdPartyNationality: esCR.printManager.empty.notApplicable,
        thirdPartyPhone: esCR.printManager.empty.notApplicable,
        thirdPartyRelationship: esCR.printManager.empty.notApplicable,
      });
      expect(page4.annexes).toEqual([
        {
          id: PRINT_MANAGER_ANNEX_IDS.PHYSICAL.IDENTITY_DOCUMENT,
          isRequired: true,
          label: esCR.printManager.annexes.physical.identityDocument,
        },
        {
          id: PRINT_MANAGER_ANNEX_IDS.PHYSICAL.INCOME_PROOF,
          isRequired: true,
          label: esCR.printManager.annexes.physical.incomeProof,
        },
        {
          id: PRINT_MANAGER_ANNEX_IDS.PHYSICAL.BANK_STATEMENTS,
          isRequired: true,
          label: esCR.printManager.annexes.physical.bankStatements,
        },
        {
          id: PRINT_MANAGER_ANNEX_IDS.PHYSICAL.SERVICE_RECEIPT,
          isRequired: true,
          label: esCR.printManager.annexes.physical.serviceReceipt,
        },
      ]);
    });

    it('maps all legal wizard fields including representativeIdentification, economicSectorOther, all 5 banks, and legal annexes', () => {
      // Arrange
      const legalPayload = buildLegalPayload();
      const row = buildRow({
        id: 'dossier-legal-001',
        payload: legalPayload,
        regime: PRINT_MANAGER_REGIMES.LEGAL,
        selected_banks: legalPayload.selectedBanks,
      });

      // Act
      const detail = mapCreditApplicationRowToPrintManagerDetail(row);

      // Assert
      expect(detail.regime).toBe(PRINT_MANAGER_REGIMES.LEGAL);
      expect(detail.regimeLabel).toBe(esCR.printManager.labels.regimes.legal);
      expect(detail.applicantName).toBe('Transportes del Valle S.A.');
      expect(detail.identificationNumber).toBe('3-101-123456');
      expect(detail.vehicleSummary).toBe('BYD Yuan Pro 2025');
      expect(detail.availableBanks).toEqual([
        PRINT_MANAGER_BANK_CONFIG[SELECTED_BANK_CODES.BAC],
        PRINT_MANAGER_BANK_CONFIG[SELECTED_BANK_CODES.BNCR],
        PRINT_MANAGER_BANK_CONFIG[SELECTED_BANK_CODES.PROMERICA],
        PRINT_MANAGER_BANK_CONFIG[SELECTED_BANK_CODES.SCOTIABANK],
        PRINT_MANAGER_BANK_CONFIG[SELECTED_BANK_CODES.CARRO_FACIL],
      ]);

      if (detail.documentData.regime !== PRINT_MANAGER_REGIMES.LEGAL) {
        throw new Error('Expected legal regime documentData');
      }

      const { page1, page2, page3, page4 } = detail.documentData;

      expect(page1.applicant).toEqual({
        cellPhone: '+506 8888-1234',
        economicSector: 'Importación de Repuestos Eléctricos',
        email: 'finanzas@valle.cr',
        grossSales: '$500.000',
        identificationNumber: '3-101-123456',
        identificationType: esCR.printManager.labels.identificationTypes.legal_id,
        legalName: 'Transportes del Valle S.A.',
        officePhone: '+506 2200-2222',
        representativeIdentification: '1-1150-0222',
        representativeName: 'María Fernanda Solís Rojas',
      });
      expect(page1.vehicle.downPaymentPercent).toBe('21,9%');
      expect(page1.vehicle.plazoMeses).toBe('60 Meses (5 Años)');

      expect(page2.address).toEqual({
        canton: 'Central',
        district: 'Carmen',
        exactAddress: 'Paseo Colón, Edificio Centro',
        province: 'San José',
      });
      expect(page2.commercialActivity).toEqual({
        accountingPhone: '+506 2200-1111',
        constitutionDate: '10 may 2015',
        economicSector: 'Importación de Repuestos Eléctricos',
        employeesCount: '25',
        mainActivity: 'Transporte comercial',
      });
      expect(page2.financial).toEqual({
        currency: esCR.common.catalogs.currencies.USD,
        grossSales: '$500.000',
        netProfit: '$120.000',
        otherIncomes: '$0',
      });

      expect(page3.account.ibanAccount).toBe('CR05 0152 0200 1026 2840 66');
      expect(page4.annexes).toEqual([
        {
          id: PRINT_MANAGER_ANNEX_IDS.LEGAL.CORPORATE_ID,
          isRequired: true,
          label: esCR.printManager.annexes.legal.corporateId,
        },
        {
          id: PRINT_MANAGER_ANNEX_IDS.LEGAL.REPRESENTATIVE_ID,
          isRequired: true,
          label: esCR.printManager.annexes.legal.representativeId,
        },
        {
          id: PRINT_MANAGER_ANNEX_IDS.LEGAL.ACCOUNTING_CERTIFICATION,
          isRequired: true,
          label: esCR.printManager.annexes.legal.accountingCertification,
        },
        {
          id: PRINT_MANAGER_ANNEX_IDS.LEGAL.BANK_STATEMENTS,
          isRequired: true,
          label: esCR.printManager.annexes.legal.bankStatements,
        },
        {
          id: PRINT_MANAGER_ANNEX_IDS.LEGAL.TAX_COMPLIANCE,
          isRequired: true,
          label: esCR.printManager.annexes.legal.taxCompliance,
        },
      ]);
    });

    it('maps third-party final beneficiary fields accurately when vehicleBeneficiary is third_party', () => {
      // Arrange
      const basePayload = buildPhysicalPayload();
      const row = buildRow({
        payload: {
          ...basePayload,
          applicant: {
            ...basePayload.applicant,
            isThirdPartyRegistration: true,
            thirdPartyBirthDate: '20-04-1992',
            thirdPartyDocNumber: '1-1456-0789',
            thirdPartyDocType: 'national_id',
            thirdPartyEmail: 'ana.mora@correo.cr',
            thirdPartyFullName: 'Ana Lucía Mora Jiménez',
            thirdPartyNationality: 'CR',
            thirdPartyPhone: '+506 8777-6655',
            thirdPartyRelationship: 'spouse',
            vehicleBeneficiary:
              PRINT_MANAGER_WIZARD_SPECIAL_VALUES.VEHICLE_BENEFICIARY_THIRD_PARTY,
          },
        },
      });

      // Act
      const detail = mapCreditApplicationRowToPrintManagerDetail(row);

      // Assert
      expect(detail.documentData.page4.beneficiary).toEqual({
        isSelfBeneficiary: false,
        summaryLabel: esCR.printManager.beneficiary.thirdPartyLabel,
        thirdPartyBirthDate: '20 abr 1992',
        thirdPartyDocNumber: '1-1456-0789',
        thirdPartyDocType:
          esCR.printManager.labels.identificationTypes.national_id,
        thirdPartyEmail: 'ana.mora@correo.cr',
        thirdPartyFullName: 'Ana Lucía Mora Jiménez',
        thirdPartyNationality: esCR.printManager.labels.nationalities.CR,
        thirdPartyPhone: '+506 8777-6655',
        thirdPartyRelationship: esCR.printManager.labels.relationships.spouse,
      });
    });

    it('enforces canPrint approval lock strictly for Pending, Rejected, and Draft statuses', () => {
      // Arrange
      const approved = mapCreditApplicationRowToPrintManagerDetail(
        buildRow({ status: PRINT_MANAGER_APPLICATION_STATUSES.APPROVED }),
      );
      const pending = mapCreditApplicationRowToPrintManagerDetail(
        buildRow({ status: PRINT_MANAGER_APPLICATION_STATUSES.PENDING }),
      );
      const rejected = mapCreditApplicationRowToPrintManagerDetail(
        buildRow({ status: PRINT_MANAGER_APPLICATION_STATUSES.REJECTED }),
      );
      const draft = mapCreditApplicationRowToPrintManagerDetail(
        buildRow({ status: PRINT_MANAGER_APPLICATION_STATUSES.DRAFT }),
      );

      // Assert
      expect(approved.canPrint).toBe(true);
      expect(approved.approvalLockReason).toBeNull();

      expect(pending.canPrint).toBe(false);
      expect(pending.approvalLockReason).toBe(
        esCR.printManager.approvalLock.pendingMessage,
      );

      expect(rejected.canPrint).toBe(false);
      expect(rejected.approvalLockReason).toBe(
        esCR.printManager.approvalLock.rejectedMessage,
      );

      expect(draft.canPrint).toBe(false);
      expect(draft.approvalLockReason).toBe(
        esCR.printManager.approvalLock.draftMessage,
      );
    });

    it('deduplicates selected banks, ignores invalid/prototype keys, and derives banks from bankAuthorizations when arrays are empty', () => {
      // Arrange
      const basePayload = buildPhysicalPayload();
      const deduplicatedRow = buildRow({
        selected_banks: [
          'toString' as SelectedBankCode,
          'unknown_bank' as SelectedBankCode,
          SELECTED_BANK_CODES.PROMERICA,
          SELECTED_BANK_CODES.PROMERICA,
          SELECTED_BANK_CODES.CARRO_FACIL,
        ],
      });

      const fallbackFlagsRow = buildRow({
        payload: {
          ...basePayload,
          bankAuthorizations: {
            ...basePayload.bankAuthorizations,
            banco_bac: false,
            banco_bncr: true,
            banco_carro_facil: true,
            banco_promerica: false,
            banco_scotiabank: true,
          },
          selectedBanks: [],
        },
        selected_banks: [],
      });

      // Act
      const deduplicated =
        mapCreditApplicationRowToPrintManagerDetail(deduplicatedRow);
      const fromFlags =
        mapCreditApplicationRowToPrintManagerDetail(fallbackFlagsRow);

      // Assert
      expect(Object.keys(BANK_KEY_TO_CODE_MAP)).toHaveLength(5);
      expect(deduplicated.selectedBanks).toEqual([
        SELECTED_BANK_CODES.PROMERICA,
        SELECTED_BANK_CODES.CARRO_FACIL,
      ]);
      expect(
        deduplicated.availableBanks.map((bank) => bank.shortCode),
      ).toEqual([
        PRINT_MANAGER_BANK_SHORT_CODES.PRO,
        PRINT_MANAGER_BANK_SHORT_CODES.CF,
      ]);
      expect(fromFlags.selectedBanks).toEqual([
        SELECTED_BANK_CODES.BNCR,
        SELECTED_BANK_CODES.SCOTIABANK,
        SELECTED_BANK_CODES.CARRO_FACIL,
      ]);
    });

    it('handles null and partial payloads safely with No registrado fallbacks', () => {
      // Arrange
      const nullPayloadRow = buildRow({
        created_at: 'not-a-date',
        id: 'dossier-null',
        payload: null as unknown as MasterCreditApplicationPayload,
        selected_banks: [],
        status: PRINT_MANAGER_APPLICATION_STATUSES.PENDING,
      });

      const partialLegalRow = buildRow({
        id: 'dossier-partial-legal',
        payload: {
          applicant: {
            values: {
              identificationNumber: '3-102-654321',
              legalName: 'Grupo Motor CR S.A.',
            },
          },
          bankAuthorizations: {
            autoriza_buros_credito: false,
            autoriza_sugef_cic: true,
          },
        } as unknown as MasterCreditApplicationPayload,
        regime: PRINT_MANAGER_REGIMES.LEGAL,
        selected_banks: [],
      });

      // Act
      const nullDetail =
        mapCreditApplicationRowToPrintManagerDetail(nullPayloadRow);
      const partialDetail =
        mapCreditApplicationRowToPrintManagerDetail(partialLegalRow);

      // Assert
      expect(nullDetail.applicantName).toBe(
        esCR.printManager.empty.notRegistered,
      );
      expect(nullDetail.identificationNumber).toBe(
        esCR.printManager.empty.notRegistered,
      );
      expect(nullDetail.vehicleSummary).toBe(
        esCR.printManager.empty.notRegistered,
      );
      expect(nullDetail.formattedCreatedAt).toBe(
        esCR.printManager.empty.notRegistered,
      );
      expect(nullDetail.availableBanks).toEqual([]);
      expect(nullDetail.defaultBankCode).toBeNull();
      expect(nullDetail.documentData.page1.declarations).toEqual({
        autorizaBurosCredito: false,
        autorizaSugefCic: false,
        burosCreditoLabel: esCR.printManager.declarations.declinedLabel,
        sugefCicLabel: esCR.printManager.declarations.declinedLabel,
      });
      expect(nullDetail.documentData.page3.ley8204.isAccepted).toBe(false);
      expect(nullDetail.documentData.page3.account.ibanAccount).toBe(
        esCR.printManager.empty.notRegistered,
      );

      expect(partialDetail.applicantName).toBe('Grupo Motor CR S.A.');
      expect(partialDetail.identificationNumber).toBe('3-102-654321');
      expect(partialDetail.documentData.page1.declarations).toEqual({
        autorizaBurosCredito: false,
        autorizaSugefCic: true,
        burosCreditoLabel: esCR.printManager.declarations.declinedLabel,
        sugefCicLabel: esCR.printManager.declarations.acceptedLabel,
      });
      expect(partialDetail.documentData.page3.ley8204.isAccepted).toBe(false);
      if (partialDetail.documentData.regime !== PRINT_MANAGER_REGIMES.LEGAL) {
        throw new Error('Expected legal regime for partialDetail');
      }
      expect(partialDetail.documentData.page1.applicant.representativeName).toBe(
        esCR.printManager.empty.notRegistered,
      );
      expect(partialDetail.documentData.page2.commercialActivity.employeesCount).toBe(
        esCR.printManager.empty.notRegistered,
      );
    });
  });

  describe('pure formatting helpers', () => {
    it('formats currencies, percentages, IBANs, calendar dates, and UTC-6 timestamps deterministically', () => {
      // Guard against device local timezone usage
      jest.spyOn(Date.prototype, 'getDate').mockImplementation(() => {
        throw new Error('Unexpected local getDate() usage');
      });
      jest.spyOn(Date.prototype, 'getMonth').mockImplementation(() => {
        throw new Error('Unexpected local getMonth() usage');
      });
      jest.spyOn(Date.prototype, 'getFullYear').mockImplementation(() => {
        throw new Error('Unexpected local getFullYear() usage');
      });
      jest.spyOn(Date.prototype, 'getHours').mockImplementation(() => {
        throw new Error('Unexpected local getHours() usage');
      });
      jest.spyOn(Date.prototype, 'getMinutes').mockImplementation(() => {
        throw new Error('Unexpected local getMinutes() usage');
      });

      expect(formatPrintManagerCurrency(2500000, 'CRC')).toBe('₡2.500.000');
      expect(formatPrintManagerCurrency('40.000', 'USD')).toBe('$40.000');
      expect(formatPrintManagerCurrency(12500.5, 'USD')).toBe('$12.500,50');
      expect(formatPrintManagerCurrency(0, 'CRC')).toBe('₡0');
      expect(formatPrintManagerCurrency(undefined, 'CRC')).toBe(
        esCR.printManager.empty.notRegistered,
      );

      expect(formatPrintManagerDownPaymentPercent(40000, 8000)).toBe('20%');
      expect(formatPrintManagerDownPaymentPercent(40000, 5000)).toBe('12,5%');
      expect(formatPrintManagerDownPaymentPercent(40000, 0)).toBe('0%');
      expect(formatPrintManagerDownPaymentPercent(0, 1000)).toBe(
        esCR.printManager.empty.notRegistered,
      );

      expect(formatPrintManagerIban('cr05-0152-0200-1026-2840-66')).toBe(
        'CR05 0152 0200 1026 2840 66',
      );
      expect(formatPrintManagerIban('   ')).toBe(
        esCR.printManager.empty.notRegistered,
      );

      expect(formatPrintManagerDate('15-08-1988')).toBe('15 ago 1988');
      expect(formatPrintManagerDate('1988-08-15')).toBe('15 ago 1988');
      expect(formatPrintManagerDate('31-02-1988')).toBe(
        esCR.printManager.empty.notRegistered,
      );
      expect(formatPrintManagerDateTime('2026-11-25T05:59:00.000Z')).toBe(
        '24 nov 2026, 11:59 PM',
      );
      expect(formatPrintManagerDateTime('2026-11-25T06:00:00.000Z')).toBe(
        '25 nov 2026, 12:00 AM',
      );
    });
  });

  describe('fetchDossierForPrintManagerById', () => {
    it('queries credit_applications by trimmed id and returns mapped PrintManagerDossierDetail', async () => {
      // Arrange
      const row = buildRow({ id: 'dossier-123' });
      const { client, eqMock, fromMock, maybeSingleMock, selectMock } =
        createMockSupabaseClient({ data: row, error: null });

      // Act
      const detail = await fetchDossierForPrintManagerById(
        '  dossier-123  ',
        client,
      );

      // Assert
      expect(fromMock).toHaveBeenCalledWith(
        PRINT_MANAGER_DB_TABLES.CREDIT_APPLICATIONS,
      );
      expect(selectMock).toHaveBeenCalledWith(PRINT_MANAGER_SELECT_COLUMNS);
      expect(eqMock).toHaveBeenCalledWith(
        PRINT_MANAGER_DB_COLUMNS.ID,
        'dossier-123',
      );
      expect(maybeSingleMock).toHaveBeenCalledTimes(1);
      expect(detail.id).toBe('dossier-123');
      expect(detail.applicantName).toBe('Carlos Alberto Rodríguez Castro');
    });

    it('rejects empty or whitespace-only dossier IDs with INVALID_DOSSIER_ID without querying Supabase', async () => {
      // Arrange
      const { client, fromMock } = createMockSupabaseClient();

      // Act & Assert
      await expect(
        fetchDossierForPrintManagerById('   ', client),
      ).rejects.toMatchObject({
        code: PRINT_MANAGER_ERROR_CODES.INVALID_DOSSIER_ID,
        message: esCR.printManager.errors.invalidDossierId,
      });
      await expect(
        fetchDossierForPrintManagerById(null as unknown as string, client),
      ).rejects.toMatchObject({
        code: PRINT_MANAGER_ERROR_CODES.INVALID_DOSSIER_ID,
      });
      expect(fromMock).not.toHaveBeenCalled();
    });

    it('throws NOT_FOUND and warns with console.warn when dossier does not exist or PostgREST returns PGRST116', async () => {
      // Arrange
      const warnSpy = jest.spyOn(console, 'warn').mockImplementation(jest.fn());
      const errorSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(jest.fn());

      const missingHarness = createMockSupabaseClient({
        data: null,
        error: null,
      });
      const pgrst116Harness = createMockSupabaseClient({
        data: null,
        error: { code: 'PGRST116', message: '0 rows returned' },
      });

      // Act & Assert
      await expect(
        fetchDossierForPrintManagerById('missing-id', missingHarness.client),
      ).rejects.toMatchObject({
        code: PRINT_MANAGER_ERROR_CODES.NOT_FOUND,
        message: esCR.printManager.errors.notFound,
      });

      await expect(
        fetchDossierForPrintManagerById('missing-id-2', pgrst116Harness.client),
      ).rejects.toMatchObject({
        code: PRINT_MANAGER_ERROR_CODES.NOT_FOUND,
        message: esCR.printManager.errors.notFound,
      });

      expect(warnSpy).toHaveBeenCalledTimes(2);
      expect(errorSpy).not.toHaveBeenCalled();
    });

    it('classifies network and auth errors cleanly using console.warn without leaking raw details', async () => {
      // Arrange
      const warnSpy = jest.spyOn(console, 'warn').mockImplementation(jest.fn());
      const errorSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(jest.fn());

      const networkClient = {
        from: jest.fn(() => {
          throw new TypeError('Network request failed (10.0.0.1:5432)');
        }),
      } as unknown as SupabaseClient;

      const authHarness = createMockSupabaseClient({
        data: null,
        error: {
          code: 'PGRST301',
          message: 'JWT expired: internal row security violation',
          status: 401,
        },
      });

      // Act & Assert
      let networkError: unknown;
      try {
        await fetchDossierForPrintManagerById('dossier-1', networkClient);
      } catch (err) {
        networkError = err;
      }

      expect(networkError).toBeInstanceOf(PrintManagerServiceError);
      expect((networkError as PrintManagerServiceError).code).toBe(
        PRINT_MANAGER_ERROR_CODES.NETWORK_ERROR,
      );
      expect((networkError as Error).message).toBe(
        esCR.printManager.errors.networkError,
      );
      expect((networkError as Error).message).not.toContain('10.0.0.1');

      let authError: unknown;
      try {
        await fetchDossierForPrintManagerById('dossier-1', authHarness.client);
      } catch (err) {
        authError = err;
      }

      expect(authError).toBeInstanceOf(PrintManagerServiceError);
      expect((authError as PrintManagerServiceError).code).toBe(
        PRINT_MANAGER_ERROR_CODES.AUTH_REQUIRED,
      );
      expect((authError as Error).message).toBe(
        esCR.printManager.errors.authRequired,
      );
      expect((authError as Error).message).not.toContain('JWT');

      expect(warnSpy).toHaveBeenCalledTimes(2);
      expect(errorSpy).not.toHaveBeenCalled();
    });

    it('handles timeout via AbortSignal and propagates caller AbortSignal cancellation cleanly', async () => {
      // Arrange 1: Timeout
      jest.useFakeTimers();
      let capturedTimeoutSignal: AbortSignal | undefined;
      const stalledClient = {
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              maybeSingle: jest.fn().mockReturnValue({
                abortSignal: jest.fn((signal: AbortSignal) => {
                  capturedTimeoutSignal = signal;
                  return new Promise(() => undefined);
                }),
              }),
            }),
          }),
        }),
      } as unknown as SupabaseClient;

      let caughtTimeout: unknown;
      const timeoutRequest = fetchDossierForPrintManagerById(
        'dossier-timeout',
        stalledClient,
      ).catch((err: unknown) => {
        caughtTimeout = err;
      });

      await jest.advanceTimersByTimeAsync(
        PRINT_MANAGER_FORMATTING_NUMBERS.REQUEST_TIMEOUT_MS,
      );
      await timeoutRequest;

      expect(capturedTimeoutSignal?.aborted).toBe(true);
      expect(caughtTimeout).toBeInstanceOf(PrintManagerServiceError);
      expect((caughtTimeout as PrintManagerServiceError).code).toBe(
        PRINT_MANAGER_ERROR_CODES.TIMEOUT,
      );

      // Arrange 2: Caller abort
      const callerController = new AbortController();
      const abortClient = {
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              maybeSingle: jest.fn().mockReturnValue({
                abortSignal: jest.fn(() => new Promise(() => undefined)),
              }),
            }),
          }),
        }),
      } as unknown as SupabaseClient;

      const abortableRequest = fetchDossierForPrintManagerById(
        'dossier-abort',
        abortClient,
        callerController.signal,
      );
      callerController.abort();

      await expect(abortableRequest).rejects.toMatchObject({
        name: PRINT_MANAGER_INTERNAL_STRINGS.ABORT_ERROR_NAME,
      });
    });

    it('falls back cleanly to .single() when .maybeSingle is unavailable on the query builder', async () => {
      // Arrange
      const row = buildRow({ id: 'dossier-single-fallback' });
      const singleMock = jest
        .fn()
        .mockResolvedValue({ data: row, error: null });
      const client = {
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({ single: singleMock }),
          }),
        }),
      } as unknown as SupabaseClient;

      // Act
      const detail = await fetchDossierForPrintManagerById(
        'dossier-single-fallback',
        client,
      );

      // Assert
      expect(singleMock).toHaveBeenCalledTimes(1);
      expect(detail.id).toBe('dossier-single-fallback');
    });
  });
});
