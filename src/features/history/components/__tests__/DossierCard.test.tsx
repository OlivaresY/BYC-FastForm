import type React from 'react';
import { SELECTED_BANK_CODES } from '@/features/credit-wizard/types';
import { esCR } from '@/shared/i18n';
import {
  APPLICATION_STATUS_VALUES,
  BANK_DISPLAY_LABELS,
  CREDIT_APPLICATION_REGIMES,
  DOSSIER_CARD_COLORS,
  DOSSIER_CARD_DIMENSIONS,
  DOSSIER_CARD_INTERNAL_STRINGS,
  DOSSIER_CARD_STATUS_STYLES,
  DOSSIER_CARD_STYLES,
  HISTORY_INTERNAL_STRINGS,
  HISTORY_TEMPLATE_TOKENS,
  HISTORY_TEST_IDS,
} from '../../constants';
import { formatDossierDate } from '../../services';
import type {
  ApplicationStatus,
  DossierCardProps,
  HistoryDossierItem,
  MasterCreditApplicationPayload,
} from '../../types';
import { DossierCardPageObject } from './DossierCard.po';

jest.mock('lucide-react-native', () => {
  const MockReact = jest.requireActual<typeof import('react')>('react');
  const { View: MockView } =
    jest.requireActual<typeof import('react-native')>('react-native');

  const createMockIcon =
    () =>
    (props?: {
      accessible?: boolean;
      color?: string;
      importantForAccessibility?: string;
      size?: number;
    }) => {
      const viewProps = {
        accessible: props?.accessible,
        color: props?.color,
        importantForAccessibility: props?.importantForAccessibility,
        size: props?.size,
      } as React.ComponentProps<typeof MockView> & {
        color?: string;
        size?: number;
      };

      return MockReact.createElement(MockView, viewProps);
    };

  return {
    AlertCircle: createMockIcon(),
    Calendar: createMockIcon(),
    Car: createMockIcon(),
    CheckCircle2: createMockIcon(),
    ChevronRight: createMockIcon(),
    Landmark: createMockIcon(),
    Lock: createMockIcon(),
    Printer: createMockIcon(),
  };
});

const FIXTURE_USER_ID = '550e8400-e29b-41d4-a716-446655440000' as const;
const FIXTURE_CREATED_AT = '2026-11-20T18:00:00.000Z' as const;
const EMOJI_PATTERN = /\p{Extended_Pictographic}/u;
const MIN_TOUCH_TARGET_CLASS =
  `min-h-[${DOSSIER_CARD_DIMENSIONS.MIN_TOUCH_TARGET_PX}px] min-w-[${DOSSIER_CARD_DIMENSIONS.MIN_TOUCH_TARGET_PX}px]`;

const PHYSICAL_PAYLOAD_FIXTURE: Extract<
  MasterCreditApplicationPayload,
  { regime: 'physical' }
> = {
  applicant: {
    regime: CREDIT_APPLICATION_REGIMES.PHYSICAL,
    values: {
      birthDate: '15-08-1988',
      firstLastName: 'Mora',
      firstName: 'Sofía',
      gender: 'female',
      identificationNumber: '1-1456-0789',
      identificationType: 'national_id',
      maritalStatus: 'single',
      middleName: 'Elena',
      nationality: 'CR',
      nationalityOther: '',
      secondLastName: 'Quesada',
    },
    vehicleBeneficiary: 'same_holder',
  },
  bankAuthorizations: {
    autoriza_buros_credito: true,
    autoriza_sugef_cic: true,
    banco_bac: true,
    banco_bncr: false,
    banco_carro_facil: false,
    banco_promerica: false,
    banco_scotiabank: false,
  },
  contact: {
    commercialReference: {
      companyReference: 'CoriMotors S.A.',
      ibanAccount: 'CR05015202001026284066',
      referencePhone: '+506 2200-0000',
    },
    contactInfo: {
      cellPhone: '+506 8888-8888',
      email: 'sofia.mora@correo.cr',
      homePhone: '+506 2222-2222',
    },
    employmentData: {
      employer: 'Grupo Financiero CR',
      employmentStatus: 'salaried_private',
      entryDate: '01-03-2020',
      officePhone: '+506 2210-1010',
      profession: 'Arquitecta',
    },
    financialCapacity: {
      currency: 'CRC',
      grossIncome: 2500000,
      netIncome: 2100000,
      otherIncomes: 0,
    },
    residentialAddress: {
      canton: 'San José',
      district: 'Carmen',
      exactAddress: 'Avenida Central 100m oeste',
      province: 'San José',
    },
  },
  regime: CREDIT_APPLICATION_REGIMES.PHYSICAL,
  selectedBanks: [SELECTED_BANK_CODES.BAC],
  status: APPLICATION_STATUS_VALUES.APPROVED,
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

const LEGAL_PAYLOAD_FIXTURE: Extract<
  MasterCreditApplicationPayload,
  { regime: 'legal' }
> = {
  applicant: {
    regime: CREDIT_APPLICATION_REGIMES.LEGAL,
    values: {
      identificationNumber: '3-101-765432',
      identificationType: 'legal_id',
      legalName: 'Logística Integral del Pacífico S.A.',
      representativeIdentification: '1-1234-0567',
      representativeName: 'Carlos Rodríguez',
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
    commercialActivity: {
      accountingPhone: '+506 2200-1111',
      constitutionDate: '10-05-2015',
      economicSector: 'Comercio',
      economicSectorOther: '',
      employeesCount: 30,
      mainActivity: 'Transporte de carga',
    },
    commercialAddress: {
      canton: 'Alajuela',
      district: 'San José',
      exactAddress: 'Zona Franca Coyol',
      province: 'Alajuela',
    },
    commercialReference: {
      companyReference: 'Distribuidora Automotriz S.A.',
      ibanAccount: 'CR05015202001026284066',
      referencePhone: '+506 2299-9999',
    },
    contactInfo: {
      cellPhone: '+506 8888-1234',
      email: 'finanzas@pacificocr.com',
      officePhone: '+506 2200-2222',
    },
    financialStatements: {
      currency: 'USD',
      grossSales: 650000,
      netProfit: 145000,
      otherIncomes: 0,
    },
  },
  regime: CREDIT_APPLICATION_REGIMES.LEGAL,
  selectedBanks: [SELECTED_BANK_CODES.BAC, SELECTED_BANK_CODES.BNCR],
  status: APPLICATION_STATUS_VALUES.PENDING,
  templateVersion: 'v1',
  userId: FIXTURE_USER_ID,
  vehicleCredit: {
    anio: '2026',
    color: 'Gris',
    marca: 'BYD',
    modelo: 'Yuan Pro',
    moneda: 'USD',
    monto_financiar: 28000,
    monto_prima: 7000,
    plazo_meses: 60,
    valor_vehiculo: 35000,
  },
};

const createDossierFixture = (
  overrides?: Partial<HistoryDossierItem>,
): HistoryDossierItem => ({
  applicantName: 'Sofía Elena Mora Quesada',
  canQuickPrint: true,
  createdAt: FIXTURE_CREATED_AT,
  formattedDate: formatDossierDate(FIXTURE_CREATED_AT),
  id: 'dossier-approved-1',
  identificationNumber: '1-1456-0789',
  primaryBankLabel: BANK_DISPLAY_LABELS[SELECTED_BANK_CODES.BAC],
  rawPayload: PHYSICAL_PAYLOAD_FIXTURE,
  regime: CREDIT_APPLICATION_REGIMES.PHYSICAL,
  selectedBanks: [SELECTED_BANK_CODES.BAC],
  status: APPLICATION_STATUS_VALUES.APPROVED,
  templateVersion: 'v1',
  vehicleSummary: 'BYD Song Plus 2026',
  ...overrides,
});

const createProps = (overrides?: Partial<DossierCardProps>): DossierCardProps => ({
  dossier: createDossierFixture(),
  isPrinting: false,
  onPressQuickPrint: jest.fn(),
  onPressRetry: jest.fn(),
  onPressViewDossier: jest.fn(),
  ...overrides,
});

describe('DossierCard Component Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders Approved dossier with APROBADO badge, vehicle/bank/date details, active quick print, and view dossier triggers', () => {
    // Arrange
    const props = createProps();
    const approvedStyle =
      DOSSIER_CARD_STATUS_STYLES[APPLICATION_STATUS_VALUES.APPROVED];
    const expectedQuickPrintA11y =
      esCR.history.cards.printButtonA11y.replace(
        HISTORY_TEMPLATE_TOKENS.APPLICANT,
        props.dossier.applicantName,
      );
    const expectedViewA11y = esCR.history.cards.viewDossierButtonA11y.replace(
      HISTORY_TEMPLATE_TOKENS.APPLICANT,
      props.dossier.applicantName,
    );

    // Act
    const page = DossierCardPageObject.render(props);

    // Assert: Header, details & status badge
    expect(page.getCardRootStyleClasses()).toBe(DOSSIER_CARD_STYLES.CARD_ROOT);
    expect(page.getStatusBadgeAccessibilityRole()).toBe('text');
    expect(page.getByText(esCR.history.badges.approved)).toBeTruthy();
    expect(page.getStatusBadgeContainerClasses()).toContain(
      approvedStyle.containerClassName,
    );
    expect(page.getStatusBadgeTextClasses()).toContain(
      approvedStyle.textClassName,
    );

    expect(page.getApplicantNameNode(props.dossier.applicantName)).toBeTruthy();
    expect(
      page.getIdentificationNode(props.dossier.identificationNumber),
    ).toBeTruthy();
    expect(
      page.getVehicleSummaryNode(props.dossier.vehicleSummary),
    ).toBeTruthy();
    expect(page.getPrimaryBankNode(props.dossier.primaryBankLabel)).toBeTruthy();
    expect(page.getFormattedDateNode(props.dossier.formattedDate)).toBeTruthy();
    expect(
      page.getStatusHelperMessageNode(esCR.history.cards.readyToPrint),
    ).toBeTruthy();

    // Assert: Quick Print active + View Dossier active
    expect(page.isQuickPrintDisabled()).toBe(false);
    expect(page.getByText(esCR.history.cards.printButton)).toBeTruthy();
    expect(page.getQuickPrintAccessibilityLabel()).toBe(expectedQuickPrintA11y);
    expect(page.getQuickPrintAccessibilityState()).toEqual({
      busy: false,
      disabled: false,
    });
    expect(page.getViewDossierAccessibilityLabel()).toBe(expectedViewA11y);
    expect(page.getViewDossierAccessibilityRole()).toBe('button');

    // Act & Assert: Press callbacks
    page.pressQuickPrint().pressViewDossier();
    expect(props.onPressQuickPrint).toHaveBeenCalledTimes(1);
    expect(props.onPressQuickPrint).toHaveBeenCalledWith(props.dossier);
    expect(props.onPressViewDossier).toHaveBeenCalledTimes(1);
    expect(props.onPressViewDossier).toHaveBeenCalledWith(props.dossier);
  });

  it('renders spinner during isPrinting, keeps viewDossier enabled, and disables quick print safely when onPressQuickPrint is omitted', () => {
    // Arrange
    const props = createProps({ isPrinting: true });

    // Act
    const page = DossierCardPageObject.render(props);
    const indicator = page.queryActivityIndicator();

    // Assert
    expect(indicator).toBeTruthy();
    expect(indicator?.props.color).toBe(DOSSIER_CARD_COLORS.PRIMARY_GREEN);
    expect(page.getByText(esCR.history.cards.printInProgress)).toBeTruthy();
    expect(page.queryByText(esCR.history.cards.printButton)).toBeNull();
    expect(page.isQuickPrintDisabled()).toBe(true);
    expect(page.getQuickPrintAccessibilityState()).toEqual({
      busy: true,
      disabled: true,
    });

    // Act: Attempt quick print while printing, and open dossier
    page.pressQuickPrint().pressViewDossier();

    // Assert
    expect(props.onPressQuickPrint).not.toHaveBeenCalled();
    expect(props.onPressViewDossier).toHaveBeenCalledTimes(1);
    expect(props.onPressViewDossier).toHaveBeenCalledWith(props.dossier);

    // Act: Rerender Approved card with stray isPrinting: true and omitted onPressQuickPrint
    const noQuickPrintProps = createProps({
      isPrinting: true,
      onPressQuickPrint: undefined,
    });
    page.rerender(noQuickPrintProps);

    // Assert: Quick Print disabled cleanly at DESIGN.md 40% opacity with no spinner
    expect(page.queryActivityIndicator()).toBeNull();
    expect(page.isQuickPrintDisabled()).toBe(true);
    expect(page.getQuickPrintAccessibilityState()).toEqual({ disabled: true });
    expect(page.getButtonStyleClasses('quickPrint')).toContain(
      DOSSIER_CARD_STYLES.QUICK_PRINT_BUTTON_DISABLED,
    );
    expect(page.getButtonStyleClasses('quickPrint')).toContain('opacity-40');
    page.pressQuickPrint();
  });

  it('locks quick print cleanly on Pending, Draft, Approved without canQuickPrint, and ignores isPrinting when unapproved', () => {
    // Arrange
    const pendingProps = createProps({
      dossier: createDossierFixture({
        canQuickPrint: false,
        id: 'dossier-pending-1',
        status: APPLICATION_STATUS_VALUES.PENDING,
      }),
      isPrinting: true,
    });

    // Act: Pending with stray isPrinting: true
    const page = DossierCardPageObject.render(pendingProps);

    // Assert: Pending locked state (never shows printing spinner)
    expect(page.getByText(esCR.history.badges.pending)).toBeTruthy();
    expect(
      page.getStatusHelperMessageNode(esCR.history.cards.printLockedMessage),
    ).toBeTruthy();
    expect(page.queryActivityIndicator()).toBeNull();
    expect(page.isQuickPrintDisabled()).toBe(true);
    expect(page.getQuickPrintAccessibilityState()).toEqual({ disabled: true });
    page.pressQuickPrint().pressViewDossier();
    expect(pendingProps.onPressQuickPrint).not.toHaveBeenCalled();
    expect(pendingProps.onPressViewDossier).toHaveBeenCalledWith(
      pendingProps.dossier,
    );

    // Act: Rerender as Draft
    const draftProps = createProps({
      dossier: createDossierFixture({
        canQuickPrint: false,
        id: 'dossier-draft-1',
        status: APPLICATION_STATUS_VALUES.DRAFT,
      }),
    });
    page.rerender(draftProps);

    // Assert: Draft locked state
    expect(page.getByText(esCR.history.badges.draft)).toBeTruthy();
    expect(
      page.getStatusHelperMessageNode(esCR.history.cards.printLockedMessage),
    ).toBeTruthy();
    expect(page.getButtonStyleClasses('quickPrint')).toContain('opacity-40');
    expect(
      page
        .getDecorativeIconAccessibilityProps()
        .some(
          (iconProps) =>
            iconProps.color === DOSSIER_CARD_COLORS.SECONDARY_TEXT,
        ),
    ).toBe(true);
    expect(page.isQuickPrintDisabled()).toBe(true);
    page.pressQuickPrint();
    expect(draftProps.onPressQuickPrint).not.toHaveBeenCalled();

    // Act: Rerender as Approved with canQuickPrint explicitly false
    const approvedBlockedProps = createProps({
      dossier: createDossierFixture({
        canQuickPrint: false,
        id: 'dossier-approved-blocked',
        status: APPLICATION_STATUS_VALUES.APPROVED,
      }),
    });
    page.rerender(approvedBlockedProps);

    // Assert: Strict approval gate treats canQuickPrint: false as locked
    expect(
      page.getStatusHelperMessageNode(esCR.history.cards.printLockedMessage),
    ).toBeTruthy();
    expect(page.isQuickPrintDisabled()).toBe(true);
    page.pressQuickPrint();
    expect(approvedBlockedProps.onPressQuickPrint).not.toHaveBeenCalled();
  });

  it('renders RECHAZADO badge, omits quick print, executes onPressRetry, and disables retry safely when omitted', () => {
    // Arrange
    const rejectedDossier = createDossierFixture({
      canQuickPrint: false,
      id: 'dossier-rejected-1',
      status: APPLICATION_STATUS_VALUES.REJECTED,
    });
    const retryProps = createProps({ dossier: rejectedDossier });
    const expectedRetryA11y = esCR.history.cards.retryButtonA11y.replace(
      HISTORY_TEMPLATE_TOKENS.APPLICANT,
      rejectedDossier.applicantName,
    );

    // Act
    const page = DossierCardPageObject.render(retryProps);

    // Assert: Rejected status layout
    expect(page.getByText(esCR.history.badges.rejected)).toBeTruthy();
    expect(
      page.getStatusHelperMessageNode(esCR.history.cards.rejectedMessage),
    ).toBeTruthy();
    expect(page.queryQuickPrintButton()).toBeNull();
    expect(page.getByText(esCR.history.cards.retryButton)).toBeTruthy();
    expect(page.isRetryDisabled()).toBe(false);
    expect(page.getRetryAccessibilityLabel()).toBe(expectedRetryA11y);
    expect(page.getRetryAccessibilityState()).toEqual({ disabled: false });

    // Act & Assert: Retry + View Dossier
    page.pressRetry().pressViewDossier();
    expect(retryProps.onPressRetry).toHaveBeenCalledTimes(1);
    expect(retryProps.onPressRetry).toHaveBeenCalledWith(rejectedDossier);
    expect(retryProps.onPressViewDossier).toHaveBeenCalledTimes(1);

    // Act: Rerender without onPressRetry handler (Option A guard)
    const noRetryProps = createProps({
      dossier: rejectedDossier,
      onPressRetry: undefined,
    });
    page.rerender(noRetryProps);

    // Assert: Retry button disabled & visually muted without runtime error
    expect(page.isRetryDisabled()).toBe(true);
    expect(page.getRetryAccessibilityState()).toEqual({ disabled: true });
    expect(page.getButtonStyleClasses('retry')).toContain(
      DOSSIER_CARD_STYLES.RETRY_BUTTON_DISABLED,
    );
    expect(page.getButtonStyleClasses('retry')).toContain('opacity-40');
    expect(page.getRetryButtonTextClasses()).toContain(
      'text-status-rejected-text',
    );
    page.pressRetry();
  });

  it('renders legal entity dossiers, truncates 60+ char names cleanly, supports scoped HISTORY_TEST_IDS, satisfies 48x48 touch targets, hides decorative SVG icons, warns on unknown/nullish status once per change in __DEV__, and contains zero emojis', () => {
    // Arrange
    const warnSpy = jest
      .spyOn(console, 'warn')
      .mockImplementation(() => undefined);
    const longLegalName =
      'Corporación Agroindustrial e Importadora Metropolitana del Pacífico Sur S.A.';
    const legalDossier = createDossierFixture({
      applicantName: longLegalName,
      canQuickPrint: false,
      id: 'dossier-legal-1',
      identificationNumber: '3-101-765432-LONG-CODE-99887766',
      primaryBankLabel: `${BANK_DISPLAY_LABELS[SELECTED_BANK_CODES.BAC]}${HISTORY_INTERNAL_STRINGS.SPACE}${esCR.history.cards.additionalBanksTemplate.replace(
        HISTORY_TEMPLATE_TOKENS.COUNT,
        '1',
      )}`,
      rawPayload: LEGAL_PAYLOAD_FIXTURE,
      regime: CREDIT_APPLICATION_REGIMES.LEGAL,
      selectedBanks: [SELECTED_BANK_CODES.BAC, SELECTED_BANK_CODES.BNCR],
      status: APPLICATION_STATUS_VALUES.PENDING,
      vehicleSummary: 'BYD Yuan Pro 2026',
    });
    const scopedTestIds = {
      quickPrintButton: `${HISTORY_TEST_IDS.CARD_PRINT_BUTTON_PREFIX}${legalDossier.id}`,
      retryButton: `${HISTORY_TEST_IDS.CARD_RETRY_BUTTON_PREFIX}${legalDossier.id}`,
      root: `${HISTORY_TEST_IDS.CARD_PREFIX}${legalDossier.id}`,
      statusBadge: `${HISTORY_TEST_IDS.CARD_BADGE_PREFIX}${legalDossier.id}`,
      viewDossierButton: `${HISTORY_TEST_IDS.CARD_VIEW_BUTTON_PREFIX}${legalDossier.id}`,
    };
    const legalProps = createProps({
      dossier: legalDossier,
      testIds: scopedTestIds,
    });

    // Act
    const page = DossierCardPageObject.render(legalProps);

    // Assert: Scoped HISTORY_TEST_IDS + legal entity rendering & truncation
    expect(page.hasElementWithTestId(scopedTestIds.root)).toBe(true);
    expect(page.hasElementWithTestId(scopedTestIds.statusBadge)).toBe(true);
    expect(page.hasElementWithTestId(scopedTestIds.quickPrintButton)).toBe(
      true,
    );
    expect(page.hasElementWithTestId(scopedTestIds.viewDossierButton)).toBe(
      true,
    );
    expect(warnSpy).not.toHaveBeenCalled();

    const applicantNode = page.getApplicantNameNode(legalDossier.applicantName);
    const idNode = page.getIdentificationNode(
      legalDossier.identificationNumber,
    );
    expect(applicantNode.props.numberOfLines).toBe(1);
    expect(page.getApplicantEllipsizeMode(legalDossier.applicantName)).toBe(
      'tail',
    );
    expect(idNode.props.numberOfLines).toBe(1);
    expect(page.getIdEllipsizeMode(legalDossier.identificationNumber)).toBe(
      'tail',
    );
    expect(page.getStatusBadgeEllipsizeMode()).toBe('tail');
    expect(page.getHeaderInfoStyleClasses(legalDossier.applicantName)).toContain(
      'min-w-0',
    );
    expect(page.getStatusBadgeContainerClasses()).toContain('shrink-0');
    expect(page.getActionsRowStyleClasses()).toContain('flex-wrap');
    expect(page.getPrimaryBankNode(legalDossier.primaryBankLabel)).toBeTruthy();

    // Assert: Minimum 48x48px touch targets
    expect(page.getButtonStyleClasses('quickPrint')).toContain(
      MIN_TOUCH_TARGET_CLASS,
    );
    expect(page.getButtonStyleClasses('viewDossier')).toContain(
      MIN_TOUCH_TARGET_CLASS,
    );

    // Assert: Decorative Lucide SVG icons hidden from screen readers and use registered colors
    const iconA11yProps = page.getDecorativeIconAccessibilityProps();
    expect(iconA11yProps.length).toBeGreaterThan(0);
    iconA11yProps.forEach((iconProps) => {
      expect(iconProps.accessible).toBe(false);
      expect(iconProps.importantForAccessibility).toBe('no');
      expect(iconProps.color).not.toBe('#9CA3AF');
    });

    // Assert: Zero emojis in rendered texts
    page.getRenderedTexts().forEach((renderedText) => {
      expect(EMOJI_PATTERN.test(renderedText)).toBe(false);
    });

    // Act: Check Rejected touch target & scoped retry testID
    page.rerender(
      createProps({
        dossier: createDossierFixture({
          id: legalDossier.id,
          status: APPLICATION_STATUS_VALUES.REJECTED,
        }),
        testIds: scopedTestIds,
      }),
    );
    expect(page.hasElementWithTestId(scopedTestIds.retryButton)).toBe(true);
    expect(page.getButtonStyleClasses('retry')).toContain(
      MIN_TOUCH_TARGET_CLASS,
    );
    expect(warnSpy).not.toHaveBeenCalled();

    // Act: Fallback & __DEV__ warning on unexpected runtime status
    page.rerender(
      createProps({
        dossier: createDossierFixture({
          canQuickPrint: false,
          id: 'dossier-unknown-status',
          status: 'UnexpectedStatus' as ApplicationStatus,
        }),
        isPrinting: false,
      }),
    );
    expect(page.getByText(esCR.history.badges.draft)).toBeTruthy();
    expect(page.isQuickPrintDisabled()).toBe(true);
    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(warnSpy).toHaveBeenCalledWith(
      DOSSIER_CARD_INTERNAL_STRINGS.LOG_UNKNOWN_STATUS,
      {
        dossierId: 'dossier-unknown-status',
        status: 'UnexpectedStatus',
      },
    );

    // Unrelated rerender must not repeat the warning
    page.rerender(
      createProps({
        dossier: createDossierFixture({
          canQuickPrint: false,
          id: 'dossier-unknown-status',
          status: 'UnexpectedStatus' as ApplicationStatus,
        }),
        isPrinting: true,
      }),
    );
    expect(warnSpy).toHaveBeenCalledTimes(1);

    // Nullish/empty status & blank applicant fields must fall back safely without throwing or leaking "undefined"
    page.rerender(
      createProps({
        dossier: createDossierFixture({
          applicantName: '',
          canQuickPrint: false,
          id: 'dossier-nullish-status',
          identificationNumber: '',
          status: null as unknown as ApplicationStatus,
        }),
      }),
    );
    expect(page.getByText(esCR.history.badges.draft)).toBeTruthy();
    expect(
      page.getApplicantNameNode(esCR.history.cards.applicantFallback),
    ).toBeTruthy();
    expect(
      page.getIdentificationNode(esCR.history.cards.identificationFallback),
    ).toBeTruthy();
    expect(page.getQuickPrintAccessibilityLabel()).toContain(
      esCR.history.cards.applicantFallback,
    );
    expect(page.getQuickPrintAccessibilityLabel()).not.toContain('undefined');
    expect(warnSpy).toHaveBeenCalledTimes(2);
  });
});
