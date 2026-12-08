import type React from 'react';
import { SELECTED_BANK_CODES } from '@/features/credit-wizard/types';
import { esCR } from '@/shared/i18n';
import { SHARED_ICON_COLORS } from '@/shared/ui';
import {
  APPLICATION_STATUS_VALUES,
  BANK_DISPLAY_LABELS,
  CREDIT_APPLICATION_REGIMES,
  DOSSIER_CARD_COLORS,
  DOSSIER_CARD_DIMENSIONS,
  DOSSIER_CARD_INTERNAL_STRINGS,
  DOSSIER_CARD_STATUS_STYLES,
  DOSSIER_CARD_STYLES,
  DOSSIER_CARD_SURFACES,
  DOSSIER_STATUS_TOKENS,
  HISTORY_INTERNAL_STRINGS,
  HISTORY_TEMPLATE_TOKENS,
  HISTORY_TEST_IDS,
} from '../../constants';
import { formatDossierDate, formatDossierDateTime } from '../../services';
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
    (iconName: string) =>
    (props?: {
      accessible?: boolean;
      color?: string;
      importantForAccessibility?: string;
      size?: number;
    }) => {
      const viewProps = {
        accessible: props?.accessible,
        color: props?.color,
        iconName,
        importantForAccessibility: props?.importantForAccessibility,
        size: props?.size,
      } as React.ComponentProps<typeof MockView> & {
        color?: string;
        iconName?: string;
        size?: number;
      };

      return MockReact.createElement(MockView, viewProps);
    };

  return {
    AlertCircle: createMockIcon('AlertCircle'),
    Calendar: createMockIcon('Calendar'),
    Car: createMockIcon('Car'),
    CheckCircle2: createMockIcon('CheckCircle2'),
    ChevronRight: createMockIcon('ChevronRight'),
    CircleEllipsis: createMockIcon('CircleEllipsis'),
    Clock: createMockIcon('Clock'),
    FileEdit: createMockIcon('FileEdit'),
    Landmark: createMockIcon('Landmark'),
    Lock: createMockIcon('Lock'),
    Printer: createMockIcon('Printer'),
  };
});

const FIXTURE_USER_ID = '550e8400-e29b-41d4-a716-446655440000' as const;
const FIXTURE_CREATED_AT = '2026-11-20T22:15:00.000Z' as const;
const FIXTURE_MORNING_CREATED_AT = '2026-11-20T15:30:00.000Z' as const;
const EMOJI_PATTERN = /\p{Extended_Pictographic}/u;
const BLOATED_FIXED_WIDTH_CLASS = 'w-[122px]' as const;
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

const createProps = (
  overrides?: Partial<DossierCardProps>,
): DossierCardProps => ({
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

  it('renders Figma outer/inner surfaces, borderless CheckSolidIcon pill, bank-free 2-column sub-card without divider, and Calendar footer', () => {
    // Arrange
    const props = createProps();
    const approvedStyle =
      DOSSIER_CARD_STATUS_STYLES[APPLICATION_STATUS_VALUES.APPROVED];
    const approvedTokens =
      DOSSIER_STATUS_TOKENS[APPLICATION_STATUS_VALUES.APPROVED];
    const expectedDateTime = formatDossierDateTime(FIXTURE_CREATED_AT);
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

    // Assert: Figma warm light-gray outer card & off-white inner sub-card without divider
    expect(DOSSIER_CARD_SURFACES.outerBg).not.toBe(
      DOSSIER_CARD_SURFACES.innerBg,
    );
    expect(DOSSIER_CARD_SURFACES.innerBg).not.toBe(
      DOSSIER_CARD_SURFACES.iconInnerWhite,
    );
    expect(DOSSIER_CARD_SURFACES.iconInnerWhite).toBe(
      SHARED_ICON_COLORS.INNER_WHITE,
    );
    expect(approvedTokens.stateColor).toBe(SHARED_ICON_COLORS.APPROVED_GREEN);
    expect(page.getCardRootStyleClasses()).toBe(DOSSIER_CARD_STYLES.CARD_ROOT);
    expect(page.getCardRootStyleClasses()).toContain('bg-dossier-outer-bg');
    expect(page.getCardRootStyleClasses()).toContain(
      'border-dossier-outer-border',
    );
    expect(page.getCardRootStyleClasses()).not.toContain('bg-brand-taupe');
    expect(page.getDetailsBoxStyleClasses()).toBe(
      DOSSIER_CARD_STYLES.DETAILS_BOX,
    );
    expect(page.getDetailsBoxStyleClasses()).toContain('bg-dossier-inner-bg');
    expect(page.getDetailsBoxStyleClasses()).toContain(
      'border-dossier-inner-border',
    );
    expect(page.getDetailsBoxStyleClasses()).toContain('flex-row');
    expect(page.getDetailsBoxStyleClasses()).toContain('items-center');
    expect(page.getDetailsBoxStyleClasses()).toContain('justify-between');
    expect(page.getDetailsBoxStyleClasses()).toContain('px-3');
    expect(page.getDetailsBoxStyleClasses()).toContain('py-2.5');
    expect(page.getDetailsBoxStyleClasses()).toContain('gap-2');
    expect(page.hasHorizontalDividerInsideDetailsBox()).toBe(false);

    // Assert: Bank icon & bank text completely omitted from DossierCard
    expect(page.queryByText(props.dossier.primaryBankLabel)).toBeNull();
    expect(page.getRenderedLucideIconNames()).not.toContain('Landmark');

    // Assert: Borderless filled APROBADO pill + solid CheckSolidIcon
    expect(page.getStatusBadgeAccessibilityRole()).toBe('text');
    expect(page.getByText(esCR.history.badges.approved)).toBeTruthy();
    expect(page.getStatusBadgeContainerClasses()).toContain(
      approvedStyle.containerClassName,
    );
    expect(page.getStatusBadgeContainerClasses()).not.toContain('border');
    expect(page.getStatusBadgeTextClasses()).toContain(
      approvedStyle.textClassName,
    );
    expect(page.getSolidStatusBadgeIcon()).toEqual({
      accessible: false,
      circleFill: approvedTokens.stateColor,
      componentName: 'CheckSolidIcon',
      importantForAccessibility: 'no',
      pathCount: 1,
      pathStrokes: [DOSSIER_CARD_SURFACES.iconInnerWhite],
      size: DOSSIER_CARD_DIMENSIONS.BADGE_ICON_SIZE_PX,
    });

    // Assert: Header 2-line applicant name & ID subtitle
    expect(page.getApplicantNameNode(props.dossier.applicantName)).toBeTruthy();
    expect(page.getApplicantNumberOfLines(props.dossier.applicantName)).toBe(
      DOSSIER_CARD_DIMENSIONS.APPLICANT_MAX_LINES,
    );
    expect(
      page.getIdentificationNode(props.dossier.identificationNumber),
    ).toBeTruthy();

    // Assert: 2-column sub-card Left Column (Car + vehicle above, CheckCircle2 + readyToPrint below)
    expect(page.getDetailsLeftColumnStyleClasses()).toContain('min-w-0');
    expect(page.getDetailsLeftColumnStyleClasses()).toContain('flex-1');
    expect(
      page.isTextInsideDetailsLeftColumn(props.dossier.vehicleSummary),
    ).toBe(true);
    expect(
      page.isTextInsideDetailsVehicleRow(props.dossier.vehicleSummary),
    ).toBe(true);
    expect(
      page.isTextInsideDetailsLeftColumn(esCR.history.cards.readyToPrint),
    ).toBe(true);
    expect(
      page.isTextInsideDetailsStatusRow(esCR.history.cards.readyToPrint),
    ).toBe(true);
    expect(page.getVehicleNumberOfLines()).toBe(
      DOSSIER_CARD_DIMENSIONS.TITLE_MAX_LINES,
    );
    expect(
      page.getStatusHelperNumberOfLines(esCR.history.cards.readyToPrint),
    ).toBe(DOSSIER_CARD_DIMENSIONS.TITLE_MAX_LINES);
    expect(page.getDetailsVehicleIcon()).toEqual({
      accessible: false,
      color: DOSSIER_CARD_COLORS.PRIMARY_TEXT,
      iconName: 'Car',
      importantForAccessibility: 'no',
      size: DOSSIER_CARD_DIMENSIONS.META_ICON_SIZE_PX,
    });
    expect(page.getDetailsStatusIndicatorIcon()).toEqual({
      accessible: false,
      color: approvedTokens.stateColor,
      iconName: 'CheckCircle2',
      importantForAccessibility: 'no',
      size: DOSSIER_CARD_DIMENSIONS.STATUS_ICON_SIZE_PX,
    });

    // Assert: 2-column sub-card Right Column (compact content-hugging quick print button)
    const activeQuickPrintClasses = page.getButtonStyleClasses('quickPrint');
    expect(page.isButtonInsideDetailsBox('quickPrint')).toBe(true);
    expect(page.isButtonInsideDetailsLeftColumn('quickPrint')).toBe(false);
    expect(activeQuickPrintClasses).toContain(MIN_TOUCH_TARGET_CLASS);
    expect(activeQuickPrintClasses).not.toContain(BLOATED_FIXED_WIDTH_CLASS);
    expect(activeQuickPrintClasses).toContain('shrink-0');
    expect(activeQuickPrintClasses).toContain('self-center');
    expect(activeQuickPrintClasses).toContain('px-3');
    expect(activeQuickPrintClasses).toContain('py-2');
    expect(activeQuickPrintClasses).toContain(
      'bg-dossier-approved-btn-bg',
    );
    expect(activeQuickPrintClasses).toContain(
      'border-dossier-approved-btn-border',
    );
    expect(page.getButtonTextClasses('quickPrint')).toContain(
      DOSSIER_CARD_STYLES.ACTION_BUTTON_TEXT,
    );
    expect(page.getButtonTextNumberOfLines('quickPrint')).toBe(
      DOSSIER_CARD_DIMENSIONS.SINGLE_LINE,
    );
    expect(page.getActionButtonLucideIcon('quickPrint')).toEqual({
      accessible: false,
      color: approvedTokens.buttonText,
      iconName: 'Printer',
      importantForAccessibility: 'no',
      size: DOSSIER_CARD_DIMENSIONS.ACTION_ICON_SIZE_PX,
    });
    expect(page.isQuickPrintDisabled()).toBe(false);
    expect(page.getByText(esCR.history.cards.printButton)).toBeTruthy();
    expect(page.getQuickPrintAccessibilityLabel()).toBe(expectedQuickPrintA11y);
    expect(page.getQuickPrintAccessibilityState()).toEqual({
      busy: false,
      disabled: false,
    });

    // Assert: Bottom footer row outside DETAILS_BOX (Calendar + Costa Rica date/time opposite Ver expediente >)
    expect(page.getFormattedDateNode(expectedDateTime)).toBeTruthy();
    expect(page.getFooterDateRenderedText()).toBe(
      `20 ${esCR.history.dates.monthsShort[10]} 2026, 04:15 ${esCR.history.dates.pmLabel}`,
    );
    expect(page.isTextInsideDetailsBox(expectedDateTime)).toBe(false);
    expect(page.isTextInsideFooterRow(expectedDateTime)).toBe(true);
    expect(page.getRenderedLucideIconNames()).not.toContain('Clock');
    expect(page.getFooterCalendarIcon()).toEqual({
      accessible: false,
      color: DOSSIER_CARD_COLORS.SECONDARY_TEXT,
      iconName: 'Calendar',
      importantForAccessibility: 'no',
      size: DOSSIER_CARD_DIMENSIONS.FOOTER_ICON_SIZE_PX,
    });
    expect(page.isButtonInsideDetailsBox('viewDossier')).toBe(false);
    expect(page.isButtonInsideFooterRow('viewDossier')).toBe(true);
    expect(page.getButtonStyleClasses('viewDossier')).toContain('shrink-0');
    expect(page.getActionButtonLucideIcon('viewDossier')).toEqual({
      accessible: false,
      color: DOSSIER_CARD_COLORS.PRIMARY_TEXT,
      iconName: 'ChevronRight',
      importantForAccessibility: 'no',
      size: DOSSIER_CARD_DIMENSIONS.CHEVRON_ICON_SIZE_PX,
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

  it('keeps compact content-hugging button and non-clipping spinner container during isPrinting, prevents double-tap while keeping viewDossier active, and disables quick print when handler is omitted', () => {
    // Arrange
    const props = createProps({ isPrinting: true });
    const approvedTokens =
      DOSSIER_STATUS_TOKENS[APPLICATION_STATUS_VALUES.APPROVED];

    // Act
    const page = DossierCardPageObject.render(props);
    const printingClasses = page.getButtonStyleClasses('quickPrint');

    // Assert: Spinner wrapped inside non-clipping 20x20 container & compact content-hugging button
    expect(page.isActivityIndicatorInsideSpinnerContainer()).toBe(true);
    expect(page.getSpinnerContainerClasses()).toBe(
      DOSSIER_CARD_STYLES.SPINNER_CONTAINER,
    );
    expect(page.getActivityIndicatorInfo()).toEqual({
      accessible: false,
      color: approvedTokens.buttonText,
      importantForAccessibility: 'no',
      size: 'small',
    });
    expect(page.getByText(esCR.history.cards.printInProgress)).toBeTruthy();
    expect(page.queryByText(esCR.history.cards.printButton)).toBeNull();
    expect(printingClasses).toContain(MIN_TOUCH_TARGET_CLASS);
    expect(printingClasses).not.toContain(BLOATED_FIXED_WIDTH_CLASS);
    expect(printingClasses).toContain('shrink-0');
    expect(printingClasses).toContain('self-center');
    expect(printingClasses).toContain('px-3');
    expect(printingClasses).toContain('py-2');
    expect(page.getButtonTextClasses('quickPrint')).toContain(
      DOSSIER_CARD_STYLES.ACTION_BUTTON_TEXT,
    );
    expect(page.getButtonTextNumberOfLines('quickPrint')).toBe(
      DOSSIER_CARD_DIMENSIONS.SINGLE_LINE,
    );
    expect(page.queryRetryButton()).toBeNull();
    expect(page.isQuickPrintDisabled()).toBe(true);
    expect(page.getQuickPrintAccessibilityState()).toEqual({
      busy: true,
      disabled: true,
    });

    // Act: Quick print double-tap blocked while Ver expediente stays active
    page.pressQuickPrint().pressViewDossier();

    // Assert
    expect(props.onPressQuickPrint).not.toHaveBeenCalled();
    expect(props.onPressViewDossier).toHaveBeenCalledTimes(1);
    expect(props.onPressViewDossier).toHaveBeenCalledWith(props.dossier);

    // Act: Rerender Approved card with stray isPrinting: true and omitted onPressQuickPrint
    page.rerender(
      createProps({
        isPrinting: true,
        onPressQuickPrint: undefined,
      }),
    );

    // Assert: Quick Print disabled cleanly at 40% opacity with no spinner
    expect(page.queryActivityIndicator()).toBeNull();
    expect(page.queryRetryButton()).toBeNull();
    expect(page.isQuickPrintDisabled()).toBe(true);
    expect(page.getQuickPrintAccessibilityState()).toEqual({ disabled: true });
    expect(page.getButtonStyleClasses('quickPrint')).toContain(
      DOSSIER_CARD_STYLES.QUICK_PRINT_BUTTON_DISABLED,
    );
    expect(page.getButtonStyleClasses('quickPrint')).toContain('opacity-40');
    page.pressQuickPrint();
  });

  it('renders borderless Pending/Draft pills and neutral disabled Lock + Imprimir button across Pending, Draft, and Approved without canQuickPrint', () => {
    // Arrange
    const pendingTokens =
      DOSSIER_STATUS_TOKENS[APPLICATION_STATUS_VALUES.PENDING];
    const draftTokens = DOSSIER_STATUS_TOKENS[APPLICATION_STATUS_VALUES.DRAFT];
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

    // Assert: Borderless PENDIENTE pill + neutral gray locked button
    expect(page.getByText(esCR.history.badges.pending)).toBeTruthy();
    expect(page.getStatusBadgeContainerClasses()).toContain(
      'bg-dossier-pending-pill-bg',
    );
    expect(page.getStatusBadgeContainerClasses()).not.toContain('border');
    expect(page.getSolidStatusBadgeIcon()).toBeNull();
    expect(page.getLucideStatusBadgeIcon()).toEqual({
      accessible: false,
      color: pendingTokens.stateColor,
      iconName: 'CircleEllipsis',
      importantForAccessibility: 'no',
      size: DOSSIER_CARD_DIMENSIONS.BADGE_ICON_SIZE_PX,
    });
    expect(
      page.isTextInsideDetailsLeftColumn(esCR.history.cards.printLockedMessage),
    ).toBe(true);
    expect(page.isButtonInsideDetailsBox('quickPrint')).toBe(true);
    expect(page.isButtonInsideDetailsLeftColumn('quickPrint')).toBe(false);
    expect(page.getDetailsStatusIndicatorIcon()).toEqual({
      accessible: false,
      color: DOSSIER_CARD_COLORS.MUTED_ICON,
      iconName: 'Lock',
      importantForAccessibility: 'no',
      size: DOSSIER_CARD_DIMENSIONS.STATUS_ICON_SIZE_PX,
    });
    expect(page.getActionButtonLucideIcon('quickPrint')).toEqual({
      accessible: false,
      color: draftTokens.buttonText,
      iconName: 'Lock',
      importantForAccessibility: 'no',
      size: DOSSIER_CARD_DIMENSIONS.ACTION_ICON_SIZE_PX,
    });
    expect(page.getButtonStyleClasses('quickPrint')).toContain(
      'bg-dossier-draft-btn-bg',
    );
    expect(page.getButtonStyleClasses('quickPrint')).toContain(
      'border-dossier-draft-btn-border',
    );
    expect(page.getButtonTextClasses('quickPrint')).toContain(
      'text-dossier-draft-btn-text',
    );
    expect(page.queryActivityIndicator()).toBeNull();
    expect(page.queryRetryButton()).toBeNull();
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

    // Assert: Borderless BORRADOR pill + FileEdit + locked button
    expect(page.getByText(esCR.history.badges.draft)).toBeTruthy();
    expect(page.getStatusBadgeContainerClasses()).toContain(
      'bg-dossier-draft-pill-bg',
    );
    expect(page.getStatusBadgeContainerClasses()).not.toContain('border');
    expect(page.getLucideStatusBadgeIcon()).toEqual({
      accessible: false,
      color: draftTokens.stateColor,
      iconName: 'FileEdit',
      importantForAccessibility: 'no',
      size: DOSSIER_CARD_DIMENSIONS.BADGE_ICON_SIZE_PX,
    });
    expect(
      page.isTextInsideDetailsStatusRow(esCR.history.cards.printLockedMessage),
    ).toBe(true);
    expect(page.queryRetryButton()).toBeNull();
    expect(page.isQuickPrintDisabled()).toBe(true);
    page.pressQuickPrint();
    expect(draftProps.onPressQuickPrint).not.toHaveBeenCalled();

    // Act: Rerender as Approved with non-boolean truthy canQuickPrint & padded applicant name
    const approvedBlockedProps = createProps({
      dossier: createDossierFixture({
        applicantName: '  Sofía Elena Mora Quesada  ',
        canQuickPrint: 'false' as unknown as boolean,
        id: 'dossier-approved-blocked',
        status: APPLICATION_STATUS_VALUES.APPROVED,
      }),
    });
    page.rerender(approvedBlockedProps);

    // Assert: Pill shows CheckSolidIcon, trimmed name renders cleanly, and non-boolean canQuickPrint keeps button locked
    expect(page.getApplicantNameNode('Sofía Elena Mora Quesada')).toBeTruthy();
    expect(page.getSolidStatusBadgeIcon()?.componentName).toBe(
      'CheckSolidIcon',
    );
    expect(page.getButtonStyleClasses('quickPrint')).toContain(
      'bg-dossier-draft-btn-bg',
    );
    expect(page.queryRetryButton()).toBeNull();
    expect(page.isQuickPrintDisabled()).toBe(true);
    page.pressQuickPrint();
    expect(approvedBlockedProps.onPressQuickPrint).not.toHaveBeenCalled();
  });

  it('renders borderless CloseSolidIcon RECHAZADO pill, RetryIcon inside Reintentar button, omits quick print, and guards missing onPressRetry', () => {
    // Arrange
    const rejectedTokens =
      DOSSIER_STATUS_TOKENS[APPLICATION_STATUS_VALUES.REJECTED];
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

    // Assert: Borderless RECHAZADO pill + CloseSolidIcon + RetryIcon button
    expect(page.getByText(esCR.history.badges.rejected)).toBeTruthy();
    expect(page.getStatusBadgeContainerClasses()).toContain(
      'bg-dossier-rejected-pill-bg',
    );
    expect(page.getStatusBadgeContainerClasses()).not.toContain('border');
    expect(page.getSolidStatusBadgeIcon()).toEqual({
      accessible: false,
      circleFill: rejectedTokens.stateColor,
      componentName: 'CloseSolidIcon',
      importantForAccessibility: 'no',
      pathCount: 2,
      pathStrokes: [
        DOSSIER_CARD_SURFACES.iconInnerWhite,
        DOSSIER_CARD_SURFACES.iconInnerWhite,
      ],
      size: DOSSIER_CARD_DIMENSIONS.BADGE_ICON_SIZE_PX,
    });
    expect(
      page.isTextInsideDetailsLeftColumn(esCR.history.cards.rejectedMessage),
    ).toBe(true);
    expect(page.getDetailsStatusIndicatorIcon()).toEqual({
      accessible: false,
      color: rejectedTokens.stateColor,
      iconName: 'AlertCircle',
      importantForAccessibility: 'no',
      size: DOSSIER_CARD_DIMENSIONS.STATUS_ICON_SIZE_PX,
    });
    expect(page.queryQuickPrintButton()).toBeNull();
    expect(page.isButtonInsideDetailsBox('retry')).toBe(true);
    expect(page.isButtonInsideDetailsLeftColumn('retry')).toBe(false);
    expect(page.getButtonStyleClasses('retry')).toContain('shrink-0');
    expect(page.getButtonStyleClasses('retry')).toContain('self-center');
    expect(page.getButtonStyleClasses('retry')).toContain(
      'bg-dossier-rejected-btn-bg',
    );
    expect(page.getButtonStyleClasses('retry')).toContain(
      'border-dossier-rejected-btn-border',
    );
    expect(page.getRetryButtonSvgIcon()).toEqual({
      accessible: false,
      componentName: 'RetryIcon',
      importantForAccessibility: 'no',
      pathCount: 4,
      size: DOSSIER_CARD_DIMENSIONS.ACTION_ICON_SIZE_PX,
      svgStroke: rejectedTokens.buttonText,
    });
    expect(page.getByText(esCR.history.cards.retryButton)).toBeTruthy();
    expect(page.isRetryDisabled()).toBe(false);
    expect(page.getRetryAccessibilityLabel()).toBe(expectedRetryA11y);
    expect(page.getRetryAccessibilityState()).toEqual({ disabled: false });

    // Act & Assert: Retry + View Dossier
    page.pressRetry().pressViewDossier();
    expect(retryProps.onPressRetry).toHaveBeenCalledTimes(1);
    expect(retryProps.onPressRetry).toHaveBeenCalledWith(rejectedDossier);
    expect(retryProps.onPressViewDossier).toHaveBeenCalledTimes(1);

    // Act: Rerender without onPressRetry handler
    page.rerender(
      createProps({
        dossier: rejectedDossier,
        onPressRetry: undefined,
      }),
    );

    // Assert: Retry disabled at 40% opacity safely
    expect(page.isRetryDisabled()).toBe(true);
    expect(page.getRetryAccessibilityState()).toEqual({ disabled: true });
    expect(page.getButtonStyleClasses('retry')).toContain(
      DOSSIER_CARD_STYLES.RETRY_BUTTON_DISABLED,
    );
    expect(page.getButtonStyleClasses('retry')).toContain('opacity-40');
    expect(page.getButtonTextClasses('retry')).toContain(
      'text-dossier-rejected-btn-text',
    );
    page.pressRetry();
  });

  it('formats AM/PM Costa Rica timestamps in the Calendar footer and falls back across empty, unparseable, date-only, and double-invalid dates', () => {
    // Arrange
    const expectedMorningDateTime = `20 ${esCR.history.dates.monthsShort[10]} 2026, 09:30 ${esCR.history.dates.amLabel}`;
    const expectedJanFallback = formatDossierDate('2025-01-15');
    const expectedFebFallback = formatDossierDate('2026-02-18');
    const expectedNovDateOnly = `20 ${esCR.history.dates.monthsShort[10]} 2026`;
    const page = DossierCardPageObject.render(
      createProps({
        dossier: createDossierFixture({
          createdAt: FIXTURE_MORNING_CREATED_AT,
          formattedDate: formatDossierDate(FIXTURE_MORNING_CREATED_AT),
        }),
      }),
    );

    // Assert: AM timestamp in Calendar footer outside DETAILS_BOX
    expect(page.getFooterDateRenderedText()).toBe(expectedMorningDateTime);
    expect(page.isTextInsideFooterRow(expectedMorningDateTime)).toBe(true);
    expect(page.getFooterCalendarIcon()?.iconName).toBe('Calendar');

    // Act & Assert: Empty createdAt falls back to formattedDate
    page.rerender(
      createProps({
        dossier: createDossierFixture({
          createdAt: '   ',
          formattedDate: expectedJanFallback,
        }),
      }),
    );
    expect(page.getFooterDateRenderedText()).toBe(expectedJanFallback);

    // Act & Assert: Unparseable createdAt falls back to valid formattedDate
    page.rerender(
      createProps({
        dossier: createDossierFixture({
          createdAt: 'not-a-valid-iso-timestamp',
          formattedDate: expectedFebFallback,
        }),
      }),
    );
    expect(page.getFooterDateRenderedText()).toBe(expectedFebFallback);

    // Act & Assert: Date-only createdAt preserves date without inventing midnight time
    page.rerender(
      createProps({
        dossier: createDossierFixture({
          createdAt: '2026-11-20',
          formattedDate: expectedJanFallback,
        }),
      }),
    );
    expect(page.getFooterDateRenderedText()).toBe(expectedNovDateOnly);

    // Act & Assert: Double-invalid dates resolve to localized dateFallback
    page.rerender(
      createProps({
        dossier: createDossierFixture({
          createdAt: 'invalid-date',
          formattedDate: '',
        }),
      }),
    );
    expect(page.getFooterDateRenderedText()).toBe(
      esCR.history.cards.dateFallback,
    );
  });

  it('supports 2-line applicant wrapping, omits multi-bank labels, enforces ~320px bounds, scoped testIds, 48x48px targets, SVG accessibility, zero emojis, and __DEV__ warning', () => {
    // Arrange
    const warnSpy = jest
      .spyOn(console, 'warn')
      .mockImplementation(() => undefined);
    const longLegalName =
      'Corporación Agroindustrial e Importadora Metropolitana del Pacífico Sur S.A.';
    const multiBankLabel = `${BANK_DISPLAY_LABELS[SELECTED_BANK_CODES.BAC]}${HISTORY_INTERNAL_STRINGS.SPACE}${esCR.history.cards.additionalBanksTemplate.replace(
      HISTORY_TEMPLATE_TOKENS.COUNT,
      '2',
    )}`;
    const legalDossier = createDossierFixture({
      applicantName: longLegalName,
      canQuickPrint: false,
      id: 'dossier-legal-1',
      identificationNumber: '3-101-765432-LONG-CODE-99887766',
      primaryBankLabel: multiBankLabel,
      rawPayload: LEGAL_PAYLOAD_FIXTURE,
      regime: CREDIT_APPLICATION_REGIMES.LEGAL,
      selectedBanks: [
        SELECTED_BANK_CODES.BAC,
        SELECTED_BANK_CODES.BNCR,
        SELECTED_BANK_CODES.CARRO_FACIL,
      ],
      status: APPLICATION_STATUS_VALUES.PENDING,
      vehicleSummary: 'BYD Song Plus DM-i Edición Especial 2026',
    });
    const scopedTestIds = {
      quickPrintButton: `${HISTORY_TEST_IDS.CARD_PRINT_BUTTON_PREFIX}${legalDossier.id}`,
      retryButton: `${HISTORY_TEST_IDS.CARD_RETRY_BUTTON_PREFIX}${legalDossier.id}`,
      root: `${HISTORY_TEST_IDS.CARD_PREFIX}${legalDossier.id}`,
      statusBadge: `${HISTORY_TEST_IDS.CARD_BADGE_PREFIX}${legalDossier.id}`,
      viewDossierButton: `${HISTORY_TEST_IDS.CARD_VIEW_BUTTON_PREFIX}${legalDossier.id}`,
    };

    // Act
    const page = DossierCardPageObject.render(
      createProps({
        dossier: legalDossier,
        testIds: scopedTestIds,
      }),
    );

    // Assert: Scoped testIds, bank omission & no false warning
    expect(page.hasElementWithTestId(scopedTestIds.root)).toBe(true);
    expect(page.hasElementWithTestId(scopedTestIds.statusBadge)).toBe(true);
    expect(page.hasElementWithTestId(scopedTestIds.quickPrintButton)).toBe(
      true,
    );
    expect(page.hasElementWithTestId(scopedTestIds.viewDossierButton)).toBe(
      true,
    );
    expect(page.queryByText(multiBankLabel)).toBeNull();
    expect(page.getRenderedLucideIconNames()).not.toContain('Landmark');
    expect(page.getRenderedLucideIconNames()).not.toContain('Clock');
    expect(warnSpy).not.toHaveBeenCalled();

    // Assert: Header 2-line applicant name & narrow ~320px truncation guards
    expect(page.getApplicantNumberOfLines(legalDossier.applicantName)).toBe(
      DOSSIER_CARD_DIMENSIONS.APPLICANT_MAX_LINES,
    );
    expect(page.getApplicantEllipsizeMode(legalDossier.applicantName)).toBe(
      'tail',
    );
    expect(page.getIdNumberOfLines(legalDossier.identificationNumber)).toBe(
      DOSSIER_CARD_DIMENSIONS.SINGLE_LINE,
    );
    expect(page.getIdEllipsizeMode(legalDossier.identificationNumber)).toBe(
      'tail',
    );
    expect(page.getStatusBadgeEllipsizeMode()).toBe('tail');
    expect(page.getHeaderInfoStyleClasses(legalDossier.applicantName)).toContain(
      'min-w-0',
    );
    expect(page.getStatusBadgeContainerClasses()).toContain('shrink-0');
    expect(page.getStatusBadgeContainerClasses()).toContain('max-w-full');

    // Assert: 2-column sub-card ~320px truncation & compact right button bounds
    expect(page.getDetailsLeftColumnStyleClasses()).toContain('min-w-0');
    expect(page.getDetailsLeftColumnStyleClasses()).toContain('flex-1');
    expect(page.getDetailsVehicleRowStyleClasses()).toContain('min-w-0');
    expect(page.getVehicleTextClasses()).toContain('min-w-0');
    expect(page.getVehicleEllipsizeMode()).toBe('tail');
    expect(page.getVehicleNumberOfLines()).toBe(
      DOSSIER_CARD_DIMENSIONS.TITLE_MAX_LINES,
    );
    expect(page.getDetailsStatusRowStyleClasses()).toContain('min-w-0');
    expect(
      page.getStatusHelperTextClasses(esCR.history.cards.printLockedMessage),
    ).toContain('min-w-0');
    expect(
      page.getStatusHelperEllipsizeMode(esCR.history.cards.printLockedMessage),
    ).toBe('tail');
    expect(
      page.getStatusHelperNumberOfLines(esCR.history.cards.printLockedMessage),
    ).toBe(DOSSIER_CARD_DIMENSIONS.TITLE_MAX_LINES);
    expect(page.getButtonStyleClasses('quickPrint')).toContain('shrink-0');
    expect(page.getButtonStyleClasses('quickPrint')).toContain('self-center');

    // Assert: Bottom Calendar footer ~320px bounds
    expect(page.getFooterDateRowStyleClasses()).toContain('min-w-0');
    expect(page.getFooterDateRowStyleClasses()).toContain('flex-shrink');
    expect(page.getFooterDateTextClasses()).toContain('min-w-0');
    expect(page.getFooterDateTextClasses()).toContain('flex-shrink');
    expect(page.getFooterDateEllipsizeMode()).toBe('tail');
    expect(page.getFooterDateNumberOfLines()).toBe(
      DOSSIER_CARD_DIMENSIONS.SINGLE_LINE,
    );
    expect(page.getButtonStyleClasses('viewDossier')).toContain('shrink-0');

    // Assert: Minimum 48x48px touch targets & compact content-hugging action button
    expect(page.getButtonStyleClasses('quickPrint')).toContain(
      MIN_TOUCH_TARGET_CLASS,
    );
    expect(page.getButtonStyleClasses('quickPrint')).not.toContain(
      BLOATED_FIXED_WIDTH_CLASS,
    );
    expect(page.getButtonStyleClasses('viewDossier')).toContain(
      MIN_TOUCH_TARGET_CLASS,
    );

    // Assert: All decorative Lucide & custom react-native-svg icons hidden from screen readers
    const vectorA11yProps = page.getAllDecorativeVectorAccessibilityProps();
    expect(vectorA11yProps.length).toBeGreaterThan(0);
    vectorA11yProps.forEach((iconProps) => {
      expect(iconProps.accessible).toBe(false);
      expect(iconProps.importantForAccessibility).toBe('no');
    });

    // Assert: Zero emojis in rendered texts
    page.getRenderedTexts().forEach((renderedText) => {
      expect(EMOJI_PATTERN.test(renderedText)).toBe(false);
    });

    // Act: Check Rejected touch target, compact width & solid/retry SVG accessibility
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
    expect(page.getButtonStyleClasses('retry')).not.toContain(
      BLOATED_FIXED_WIDTH_CLASS,
    );
    expect(page.getButtonStyleClasses('retry')).toContain('shrink-0');
    expect(page.getButtonStyleClasses('retry')).toContain('self-center');
    expect(page.getButtonStyleClasses('retry')).toContain('px-3');
    expect(page.getButtonStyleClasses('retry')).toContain('py-2');
    page.getAllDecorativeVectorAccessibilityProps().forEach((iconProps) => {
      expect(iconProps.accessible).toBe(false);
      expect(iconProps.importantForAccessibility).toBe('no');
    });
    expect(warnSpy).not.toHaveBeenCalled();

    // Act: Fallback & single __DEV__ warning on unexpected runtime status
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
    expect(page.getLucideStatusBadgeIcon()?.iconName).toBe('FileEdit');
    expect(page.queryRetryButton()).toBeNull();
    expect(page.isQuickPrintDisabled()).toBe(true);
    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(warnSpy).toHaveBeenCalledWith(
      DOSSIER_CARD_INTERNAL_STRINGS.LOG_UNKNOWN_STATUS,
      {
        dossierId: 'dossier-unknown-status',
        status: 'UnexpectedStatus',
      },
    );

    // Unrelated rerender must not repeat warning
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

    // Prototype-key status & blank applicant fields must fall back cleanly
    page.rerender(
      createProps({
        dossier: createDossierFixture({
          applicantName: '',
          canQuickPrint: false,
          id: 'dossier-proto-status',
          identificationNumber: '',
          status: 'toString' as ApplicationStatus,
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

    // Nullish status must also fall back safely without crashing
    page.rerender(
      createProps({
        dossier: createDossierFixture({
          canQuickPrint: false,
          id: 'dossier-nullish-status',
          status: null as unknown as ApplicationStatus,
        }),
      }),
    );
    expect(page.getByText(esCR.history.badges.draft)).toBeTruthy();
    expect(warnSpy).toHaveBeenCalledTimes(3);
  });

  it('shows printUnavailableMessage for Approved cards missing onPressQuickPrint, marks buttons accessible={true}, and enforces footer date truncation', () => {
    // Arrange
    const approvedStyle =
      DOSSIER_CARD_STATUS_STYLES[APPLICATION_STATUS_VALUES.APPROVED];
    const draftStyle =
      DOSSIER_CARD_STATUS_STYLES[APPLICATION_STATUS_VALUES.DRAFT];
    const unavailableApprovedProps = createProps({
      isPrinting: true,
      onPressQuickPrint: undefined,
    });

    // Act
    const page = DossierCardPageObject.render(unavailableApprovedProps);

    // Assert: Helper aligns with unavailable quick print handler (muted AlertCircle, never readyToPrint)
    expect(page.getDetailsStatusHelperText()).toBe(
      esCR.history.cards.printUnavailableMessage,
    );
    expect(page.queryByText(esCR.history.cards.readyToPrint)).toBeNull();
    expect(page.queryByText(esCR.history.cards.printLockedMessage)).toBeNull();
    expect(page.getDetailsStatusHelperTextClasses()).toContain(
      draftStyle.helperTextClassName,
    );
    expect(page.getDetailsStatusHelperTextClasses()).not.toContain(
      approvedStyle.helperTextClassName,
    );
    expect(page.getDetailsStatusIndicatorIcon()).toEqual({
      accessible: false,
      color: DOSSIER_CARD_COLORS.MUTED_ICON,
      iconName: 'AlertCircle',
      importantForAccessibility: 'no',
      size: DOSSIER_CARD_DIMENSIONS.STATUS_ICON_SIZE_PX,
    });
    expect(page.queryRetryButton()).toBeNull();
    expect(page.isQuickPrintDisabled()).toBe(true);
    expect(page.getQuickPrintAccessibilityState()).toEqual({ disabled: true });
    expect(page.getButtonStyleClasses('quickPrint')).toContain(
      DOSSIER_CARD_STYLES.QUICK_PRINT_BUTTON_DISABLED,
    );
    expect(page.getButtonStyleClasses('quickPrint')).toContain(
      MIN_TOUCH_TARGET_CLASS,
    );
    expect(page.getButtonAccessible('quickPrint')).toBe(true);
    expect(page.getButtonAccessible('viewDossier')).toBe(true);

    // Assert: Footer date single-line truncation & narrow ~320px container classes
    expect(page.getFooterRowStyleClasses()).toContain('flex-row');
    expect(page.getFooterRowStyleClasses()).toContain('justify-between');
    expect(page.getFooterDateRowStyleClasses()).toContain('min-w-0');
    expect(page.getFooterDateRowStyleClasses()).toContain('flex-shrink');
    expect(page.getFooterDateTextClasses()).toContain('min-w-0');
    expect(page.getFooterDateTextClasses()).toContain('flex-shrink');
    expect(page.getFooterDateNumberOfLines()).toBe(
      DOSSIER_CARD_DIMENSIONS.SINGLE_LINE,
    );
    expect(page.getFooterDateEllipsizeMode()).toBe('tail');
    expect(page.getButtonStyleClasses('viewDossier')).toContain('shrink-0');
    expect(page.getButtonStyleClasses('viewDossier')).toContain(
      MIN_TOUCH_TARGET_CLASS,
    );

    // Act & Assert: Explicit accessible={true} on enabled Quick Print button
    page.rerender(createProps());
    expect(page.getDetailsStatusHelperText()).toBe(
      esCR.history.cards.readyToPrint,
    );
    expect(page.getButtonAccessible('quickPrint')).toBe(true);
    expect(page.getButtonAccessible('viewDossier')).toBe(true);

    // Act & Assert: Explicit accessible={true} on locked Quick Print button (Pending)
    page.rerender(
      createProps({
        dossier: createDossierFixture({
          canQuickPrint: false,
          status: APPLICATION_STATUS_VALUES.PENDING,
        }),
      }),
    );
    expect(page.getDetailsStatusHelperText()).toBe(
      esCR.history.cards.printLockedMessage,
    );
    expect(page.getButtonAccessible('quickPrint')).toBe(true);
    expect(page.getButtonAccessible('viewDossier')).toBe(true);

    // Act & Assert: Explicit accessible={true} on Retry button (Rejected)
    page.rerender(
      createProps({
        dossier: createDossierFixture({
          canQuickPrint: false,
          status: APPLICATION_STATUS_VALUES.REJECTED,
        }),
      }),
    );
    expect(page.getButtonAccessible('retry')).toBe(true);
    expect(page.getButtonAccessible('viewDossier')).toBe(true);
  });
});
