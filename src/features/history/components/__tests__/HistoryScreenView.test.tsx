import type { SupabaseClient } from '@supabase/supabase-js';
import type React from 'react';
import { SELECTED_BANK_CODES } from '@/features/credit-wizard/types';
import { esCR } from '@/shared/i18n';
import {
  APPLICATION_STATUS_VALUES,
  CREDIT_APPLICATION_REGIMES,
  DOSSIER_STATUS_TOKENS,
  HISTORY_INTERNAL_STRINGS,
  HISTORY_QUERY_LIMITS,
  HISTORY_SCREEN_COLORS,
  HISTORY_SCREEN_DIMENSIONS,
  HISTORY_SCREEN_INTERNAL_STRINGS,
  HISTORY_SCREEN_STYLES,
  HISTORY_SCREEN_TEMPLATE_TOKENS,
  HISTORY_STATUS_FILTERS,
  HISTORY_TIME_UNITS_MS,
} from '../../constants';
import type {
  ApplicationStatus,
  CreditApplicationRow,
  MasterCreditApplicationPayload,
} from '../../types';
import { HistoryScreenViewPageObject } from './HistoryScreenView.po';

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
      strokeWidth?: number;
    }) => {
      const viewProps = {
        accessible: props?.accessible,
        color: props?.color,
        iconName,
        importantForAccessibility: props?.importantForAccessibility,
        size: props?.size,
        strokeWidth: props?.strokeWidth,
      } as React.ComponentProps<typeof MockView> & {
        color?: string;
        iconName?: string;
        size?: number;
        strokeWidth?: number;
      };

      return MockReact.createElement(MockView, viewProps);
    };

  return {
    AlertCircle: createMockIcon('AlertCircle'),
    Bell: createMockIcon('Bell'),
    BellOff: createMockIcon('BellOff'),
    Calendar: createMockIcon('Calendar'),
    Car: createMockIcon('Car'),
    CheckCircle: createMockIcon('CheckCircle'),
    CheckCircle2: createMockIcon('CheckCircle2'),
    ChevronRight: createMockIcon('ChevronRight'),
    CircleEllipsis: createMockIcon('CircleEllipsis'),
    ClipboardList: createMockIcon('ClipboardList'),
    FileEdit: createMockIcon('FileEdit'),
    Info: createMockIcon('Info'),
    Lock: createMockIcon('Lock'),
    Printer: createMockIcon('Printer'),
    Search: createMockIcon('Search'),
    X: createMockIcon('X'),
    XCircle: createMockIcon('XCircle'),
  };
});

const EMOJI_PATTERN = /\p{Extended_Pictographic}/u;

const TEST_FIXTURES = {
  APPROVED_COUNT: 1,
  CALL_ONCE: 1,
  CALL_TWICE: 2,
  CUSTOM_AGENCY: 'Sucursal San José Centro',
  DOWN_PAYMENT_USD: 8000,
  EMPTY_COUNT: 0,
  FINANCED_AMOUNT_USD: 32000,
  FIRST_INDEX: 0,
  GROSS_INCOME_CRC: 2500000,
  ID_PAD_WIDTH: 4,
  LOOKAHEAD_EXTRA: 1,
  MIN_VECTOR_COUNT: 1,
  NET_INCOME_CRC: 2100000,
  OTHER_INCOMES: 0,
  PENDING_COUNT: 1,
  REJECTED_COUNT: 1,
  SECOND_INDEX: 1,
  TERM_MONTHS: 60,
  TOTAL_LOADED_COUNT: 4,
  UNREAD_INITIAL_COUNT: 2,
  UNREAD_REMAINING_COUNT: 1,
  USER_ID: '550e8400-e29b-41d4-a716-446655440000',
  VEHICLE_VALUE_USD: 40000,
} as const;

const MIN_TOUCH_TARGET_CLASS =
  `min-h-[${HISTORY_SCREEN_DIMENSIONS.MIN_TOUCH_TARGET_PX}px] min-w-[${HISTORY_SCREEN_DIMENSIONS.MIN_TOUCH_TARGET_PX}px]`;

interface MockSupabaseResponse {
  data: CreditApplicationRow[] | null;
  error: { code?: string; message: string; status?: number } | null;
}

const formatExpectedPillLabel = (label: string, count: number): string =>
  `${label}${HISTORY_INTERNAL_STRINGS.SPACE}${HISTORY_SCREEN_INTERNAL_STRINGS.OPEN_PAREN}${String(count)}${HISTORY_SCREEN_INTERNAL_STRINGS.CLOSE_PAREN}`;

const formatExpectedFilterA11y = (label: string, count: number): string =>
  esCR.history.filters.filterTabA11y
    .replace(HISTORY_SCREEN_TEMPLATE_TOKENS.LABEL, label)
    .replace(HISTORY_SCREEN_TEMPLATE_TOKENS.COUNT, String(count));

const createPhysicalRow = (options: {
  createdAt: string;
  firstLastName: string;
  firstName: string;
  id: string;
  identificationNumber: string;
  marca: string;
  modelo: string;
  status: ApplicationStatus;
}): CreditApplicationRow => {
  const payload: Extract<
    MasterCreditApplicationPayload,
    { regime: 'physical' }
  > = {
    applicant: {
      regime: CREDIT_APPLICATION_REGIMES.PHYSICAL,
      values: {
        birthDate: '15-08-1989',
        firstLastName: options.firstLastName,
        firstName: options.firstName,
        gender: 'female',
        identificationNumber: options.identificationNumber,
        identificationType: 'national_id',
        maritalStatus: 'single',
        middleName: '',
        nationality: 'CR',
        nationalityOther: '',
        secondLastName: 'Mora',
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
        email: 'cliente@corimotors.cr',
        homePhone: '+506 2222-2222',
      },
      employmentData: {
        employer: 'Grupo Financiero CR',
        employmentStatus: 'salaried_private',
        entryDate: '01-03-2020',
        officePhone: '+506 2210-1010',
        profession: 'Ingeniera',
      },
      financialCapacity: {
        currency: 'CRC',
        grossIncome: TEST_FIXTURES.GROSS_INCOME_CRC,
        netIncome: TEST_FIXTURES.NET_INCOME_CRC,
        otherIncomes: TEST_FIXTURES.OTHER_INCOMES,
      },
      residentialAddress: {
        canton: 'Pérez Zeledón',
        district: 'San Isidro de El General',
        exactAddress: 'Avenida Central 100m oeste',
        province: 'San José',
      },
    },
    regime: CREDIT_APPLICATION_REGIMES.PHYSICAL,
    selectedBanks: [SELECTED_BANK_CODES.BAC],
    status: options.status,
    templateVersion: 'v1',
    userId: TEST_FIXTURES.USER_ID,
    vehicleCredit: {
      anio: '2026',
      color: 'Blanco',
      marca: options.marca,
      modelo: options.modelo,
      moneda: 'USD',
      monto_financiar: TEST_FIXTURES.FINANCED_AMOUNT_USD,
      monto_prima: TEST_FIXTURES.DOWN_PAYMENT_USD,
      plazo_meses: TEST_FIXTURES.TERM_MONTHS,
      valor_vehiculo: TEST_FIXTURES.VEHICLE_VALUE_USD,
    },
  };

  return {
    created_at: options.createdAt,
    id: options.id,
    payload,
    regime: CREDIT_APPLICATION_REGIMES.PHYSICAL,
    selected_banks: [SELECTED_BANK_CODES.BAC],
    status: options.status,
    template_version: 'v1',
    user_id: TEST_FIXTURES.USER_ID,
  };
};

const APPROVED_ROW = createPhysicalRow({
  createdAt: '2026-11-24T17:00:00.000Z',
  firstLastName: 'Salazar',
  firstName: 'María',
  id: 'app-approved-1',
  identificationNumber: '1-1111-2222',
  marca: 'BYD',
  modelo: 'Seal',
  status: APPLICATION_STATUS_VALUES.APPROVED,
});

const PENDING_ROW = createPhysicalRow({
  createdAt: '2026-11-23T17:00:00.000Z',
  firstLastName: 'Vargas',
  firstName: 'Jorge',
  id: 'app-pending-2',
  identificationNumber: '2-3333-4444',
  marca: 'BYD',
  modelo: 'Song Plus',
  status: APPLICATION_STATUS_VALUES.PENDING,
});

const REJECTED_ROW = createPhysicalRow({
  createdAt: '2026-11-22T17:00:00.000Z',
  firstLastName: 'Jiménez',
  firstName: 'Lucía',
  id: 'app-rejected-3',
  identificationNumber: '3-5555-6666',
  marca: 'BYD',
  modelo: 'Yuan Pro',
  status: APPLICATION_STATUS_VALUES.REJECTED,
});

const DRAFT_ROW = createPhysicalRow({
  createdAt: '2026-11-21T17:00:00.000Z',
  firstLastName: 'Arias',
  firstName: 'Diego',
  id: 'app-draft-4',
  identificationNumber: '4-7777-8888',
  marca: 'BYD',
  modelo: 'Dolphin Mini',
  status: APPLICATION_STATUS_VALUES.DRAFT,
});

const createSequentialSupabaseClient = (
  responses: readonly MockSupabaseResponse[],
): {
  client: SupabaseClient;
  rangeMock: jest.Mock;
} => {
  let callIndex = TEST_FIXTURES.FIRST_INDEX;
  const lastIndex = responses.length - TEST_FIXTURES.LOOKAHEAD_EXTRA;

  const rangeMock = jest.fn(() => {
    const response = responses[Math.min(callIndex, lastIndex)] ?? {
      data: [],
      error: null,
    };
    callIndex += TEST_FIXTURES.LOOKAHEAD_EXTRA;

    return {
      abortSignal: jest.fn(() => Promise.resolve(response)),
    };
  });

  const client = {
    from: jest.fn().mockReturnValue({
      select: jest.fn().mockReturnValue({
        order: jest.fn().mockReturnValue({
          range: rangeMock,
        }),
      }),
    }),
  } as unknown as SupabaseClient;

  return { client, rangeMock };
};

const createDeferredSupabaseClient = (): {
  client: SupabaseClient;
  resolvers: ((value: MockSupabaseResponse) => void)[];
} => {
  const resolvers: ((value: MockSupabaseResponse) => void)[] = [];

  const client = {
    from: jest.fn().mockReturnValue({
      select: jest.fn().mockReturnValue({
        order: jest.fn().mockReturnValue({
          range: jest.fn(() => ({
            abortSignal: jest.fn(
              () =>
                new Promise<MockSupabaseResponse>((resolve) => {
                  resolvers.push(resolve);
                }),
            ),
          })),
        }),
      }),
    }),
  } as unknown as SupabaseClient;

  return { client, resolvers };
};

describe('HistoryScreenView Integration Tests', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('renders initial loading state then Figma header, agency subtitle, unread bell dot, filter pill counts, and dossier cards', async () => {
    // Arrange
    const deferred = createDeferredSupabaseClient();
    const onQuickPrint = jest.fn().mockResolvedValue(undefined);
    const page = HistoryScreenViewPageObject.render({
      client: deferred.client,
      onQuickPrint,
    });

    // Assert: Initial loading indicator, Figma surface tokens & empty counts
    expect(HISTORY_SCREEN_COLORS.BRAND_BADGE_BG).toBe(
      DOSSIER_STATUS_TOKENS[APPLICATION_STATUS_VALUES.APPROVED].pillBg,
    );
    expect(HISTORY_SCREEN_COLORS.BRAND_BADGE_TEXT).toBe(
      HISTORY_SCREEN_COLORS.BRAND_BADGE_ICON,
    );
    expect(HISTORY_SCREEN_COLORS.BELL_UNREAD_DOT).toBe(
      HISTORY_SCREEN_COLORS.REFRESH_CONTROL_TINT,
    );
    expect(page.isLoadingVisible()).toBe(true);
    expect(page.hasText(esCR.history.list.loadingLabel)).toBe(true);
    expect(page.getBrandBadgeText()).toBe(esCR.history.header.brandBadgeLabel);
    expect(page.getBrandBadgeClasses()).toContain('bg-brand-beige');
    expect(page.getScreenTitleText()).toBe(esCR.history.header.screenTitle);
    expect(page.getAgencySubtitleText()).toBe(
      esCR.history.header.defaultAgency,
    );
    expect(page.getFilterLabel(HISTORY_STATUS_FILTERS.ALL)).toBe(
      formatExpectedPillLabel(
        esCR.history.filters.all,
        TEST_FIXTURES.EMPTY_COUNT,
      ),
    );

    // Act: Resolve initial Supabase fetch
    await page.settle(async () => {
      deferred.resolvers[TEST_FIXTURES.FIRST_INDEX]?.({
        data: [APPROVED_ROW, PENDING_ROW, REJECTED_ROW, DRAFT_ROW],
        error: null,
      });
      await Promise.resolve();
    });

    // Assert: Loaded Figma header, unread bell dot, filter pills, and all 4 cards
    expect(page.isLoadingVisible()).toBe(false);
    expect(page.isUnreadBellDotVisible()).toBe(true);
    expect(page.getNotificationBellAccessibilityLabel()).toBe(
      esCR.history.header.notificationBellUnreadA11y.replace(
        HISTORY_SCREEN_TEMPLATE_TOKENS.COUNT,
        String(TEST_FIXTURES.UNREAD_INITIAL_COUNT),
      ),
    );

    expect(page.isFilterSelected(HISTORY_STATUS_FILTERS.ALL)).toBe(true);
    expect(page.isFilterSelected(HISTORY_STATUS_FILTERS.APPROVED)).toBe(false);
    expect(page.getFilterPillClasses(HISTORY_STATUS_FILTERS.ALL)).toContain(
      HISTORY_SCREEN_STYLES.FILTER_PILL_ACTIVE,
    );
    expect(
      page.getFilterPillClasses(HISTORY_STATUS_FILTERS.APPROVED),
    ).toContain(HISTORY_SCREEN_STYLES.FILTER_PILL_INACTIVE);
    expect(page.getFilterLabel(HISTORY_STATUS_FILTERS.ALL)).toBe(
      formatExpectedPillLabel(
        esCR.history.filters.all,
        TEST_FIXTURES.TOTAL_LOADED_COUNT,
      ),
    );
    expect(page.getFilterLabel(HISTORY_STATUS_FILTERS.APPROVED)).toBe(
      formatExpectedPillLabel(
        esCR.history.filters.approved,
        TEST_FIXTURES.APPROVED_COUNT,
      ),
    );
    expect(page.getFilterLabel(HISTORY_STATUS_FILTERS.PENDING)).toBe(
      formatExpectedPillLabel(
        esCR.history.filters.pending,
        TEST_FIXTURES.PENDING_COUNT,
      ),
    );
    expect(page.getFilterLabel(HISTORY_STATUS_FILTERS.REJECTED)).toBe(
      formatExpectedPillLabel(
        esCR.history.filters.rejected,
        TEST_FIXTURES.REJECTED_COUNT,
      ),
    );
    expect(
      page.getFilterAccessibilityLabel(HISTORY_STATUS_FILTERS.ALL),
    ).toBe(
      formatExpectedFilterA11y(
        esCR.history.filters.all,
        TEST_FIXTURES.TOTAL_LOADED_COUNT,
      ),
    );

    expect(page.isCardVisible(APPROVED_ROW.id)).toBe(true);
    expect(page.isCardVisible(PENDING_ROW.id)).toBe(true);
    expect(page.isCardVisible(REJECTED_ROW.id)).toBe(true);
    expect(page.isCardVisible(DRAFT_ROW.id)).toBe(true);

    // Act & Assert: Custom agencyName override & whitespace fallback
    page.rerender({
      agencyName: TEST_FIXTURES.CUSTOM_AGENCY,
      client: deferred.client,
      onQuickPrint,
    });
    expect(page.getAgencySubtitleText()).toBe(TEST_FIXTURES.CUSTOM_AGENCY);

    page.rerender({
      agencyName: '   ',
      client: deferred.client,
      onQuickPrint,
    });
    expect(page.getAgencySubtitleText()).toBe(
      esCR.history.header.defaultAgency,
    );

    // Assert: Zero emojis across all rendered text
    page.getRenderedTexts().forEach((renderedText) => {
      expect(EMOJI_PATTERN.test(renderedText)).toBe(false);
    });
    page.unmount();
  });

  it('filters cards via status pills and search query, supports 48x48px clear button, and renders filtered empty state on no match', async () => {
    // Arrange
    const { client } = createSequentialSupabaseClient([
      {
        data: [APPROVED_ROW, PENDING_ROW, REJECTED_ROW, DRAFT_ROW],
        error: null,
      },
    ]);
    const page = HistoryScreenViewPageObject.render({ client });

    await page.waitFor(() => {
      expect(page.isLoadingVisible()).toBe(false);
    });

    // Assert search input metadata
    expect(page.getSearchPlaceholder()).toBe(
      esCR.history.search.searchPlaceholder,
    );
    expect(page.getSearchInputAccessibilityLabel()).toBe(
      esCR.history.search.searchInputA11y,
    );
    expect(page.isClearSearchVisible()).toBe(false);

    // Act 1: Filter by Aprobados pill
    page.pressFilter(HISTORY_STATUS_FILTERS.APPROVED);
    expect(page.isFilterSelected(HISTORY_STATUS_FILTERS.APPROVED)).toBe(true);
    expect(page.isFilterSelected(HISTORY_STATUS_FILTERS.ALL)).toBe(false);
    expect(page.isCardVisible(APPROVED_ROW.id)).toBe(true);
    expect(page.isCardVisible(PENDING_ROW.id)).toBe(false);
    expect(page.isCardVisible(REJECTED_ROW.id)).toBe(false);
    expect(page.isCardVisible(DRAFT_ROW.id)).toBe(false);
    expect(page.getFilterLabel(HISTORY_STATUS_FILTERS.ALL)).toBe(
      formatExpectedPillLabel(
        esCR.history.filters.all,
        TEST_FIXTURES.TOTAL_LOADED_COUNT,
      ),
    );

    // Act 2: Return to Todos and search by cedula / vehicle model
    page.pressFilter(HISTORY_STATUS_FILTERS.ALL).typeSearch('2-3333');
    expect(page.getSearchInputValue()).toBe('2-3333');
    expect(page.isClearSearchVisible()).toBe(true);
    expect(page.isTargetAccessible({ kind: 'clearSearch' })).toBe(true);
    expect(page.getTargetClasses({ kind: 'clearSearch' })).toContain(
      MIN_TOUCH_TARGET_CLASS,
    );
    expect(page.isCardVisible(PENDING_ROW.id)).toBe(true);
    expect(page.isCardVisible(APPROVED_ROW.id)).toBe(false);

    // Act 3: Non-matching search displays filteredTitle & filteredSubtitle
    page.typeSearch('vehiculo-inexistente-999');
    expect(page.isEmptyStateVisible()).toBe(true);
    expect(page.getEmptyStateText()).toContain(
      esCR.history.empty.filteredTitle,
    );
    expect(page.getEmptyStateText()).toContain(
      esCR.history.empty.filteredSubtitle,
    );
    expect(page.isRetryButtonVisible()).toBe(false);

    // Act 4: Clear search restores all dossiers
    page.pressClearSearch();
    expect(page.getSearchInputValue()).toBe(HISTORY_INTERNAL_STRINGS.EMPTY);
    expect(page.isClearSearchVisible()).toBe(false);
    expect(page.isEmptyStateVisible()).toBe(false);
    expect(page.isCardVisible(APPROVED_ROW.id)).toBe(true);
    expect(page.isCardVisible(PENDING_ROW.id)).toBe(true);
    expect(page.isCardVisible(REJECTED_ROW.id)).toBe(true);
    expect(page.isCardVisible(DRAFT_ROW.id)).toBe(true);
  });

  it('atomically marks notification as read, closes NotificationsPanelView, and navigates to dossierId, plus supports markAllAsRead', async () => {
    // Arrange
    const onNavigateToDossier = jest.fn();
    const { client } = createSequentialSupabaseClient([
      {
        data: [APPROVED_ROW, PENDING_ROW, REJECTED_ROW],
        error: null,
      },
    ]);
    const page = HistoryScreenViewPageObject.render({
      client,
      onNavigateToDossier,
    });

    await page.waitFor(() => {
      expect(page.isLoadingVisible()).toBe(false);
    });

    expect(page.isNotificationsPanelVisible()).toBe(false);
    expect(page.isUnreadBellDotVisible()).toBe(true);

    // Act 1: Open notifications panel via bell
    page.pressNotificationBell();
    expect(page.isNotificationsPanelVisible()).toBe(true);
    expect(page.getNotificationsUnreadBadgeText()).toBe(
      esCR.history.notifications.unreadCountBadge.replace(
        HISTORY_SCREEN_TEMPLATE_TOKENS.COUNT,
        String(TEST_FIXTURES.UNREAD_INITIAL_COUNT),
      ),
    );
    expect(page.isNotificationRowUnreadDotVisible(APPROVED_ROW.id)).toBe(true);
    expect(page.isNotificationRowUnreadDotVisible(REJECTED_ROW.id)).toBe(true);

    // Act 2: Press unread APPROVED_ROW notification -> atomically mark read + close + navigate
    page.pressNotificationItem(APPROVED_ROW.id);

    expect(page.isNotificationsPanelVisible()).toBe(false);
    expect(onNavigateToDossier).toHaveBeenCalledTimes(TEST_FIXTURES.CALL_ONCE);
    expect(onNavigateToDossier).toHaveBeenCalledWith(APPROVED_ROW.id);
    expect(page.isUnreadBellDotVisible()).toBe(true);
    expect(page.getNotificationBellAccessibilityLabel()).toBe(
      esCR.history.header.notificationBellUnreadA11y.replace(
        HISTORY_SCREEN_TEMPLATE_TOKENS.COUNT,
        String(TEST_FIXTURES.UNREAD_REMAINING_COUNT),
      ),
    );

    // Reopen panel -> confirm tapped notification stayed read (1 nueva)
    page.pressNotificationBell();
    expect(page.isNotificationsPanelVisible()).toBe(true);
    expect(page.getNotificationsUnreadBadgeText()).toBe(
      esCR.history.notifications.unreadCountSingular,
    );
    expect(page.isNotificationRowUnreadDotVisible(APPROVED_ROW.id)).toBe(false);
    expect(page.isNotificationRowUnreadDotVisible(REJECTED_ROW.id)).toBe(true);

    // Act 3: Press second unread notification -> clears bell unread dot completely
    page.pressNotificationItem(REJECTED_ROW.id);
    expect(page.isNotificationsPanelVisible()).toBe(false);
    expect(onNavigateToDossier).toHaveBeenCalledTimes(TEST_FIXTURES.CALL_TWICE);
    expect(onNavigateToDossier).toHaveBeenLastCalledWith(REJECTED_ROW.id);
    expect(page.isUnreadBellDotVisible()).toBe(false);
    expect(page.getNotificationBellAccessibilityLabel()).toBe(
      esCR.history.header.notificationBellA11y,
    );
    page.unmount();

    // Arrange 2: Fresh mount to verify markAllAsRead + close button
    const secondHarness = createSequentialSupabaseClient([
      { data: [APPROVED_ROW, REJECTED_ROW], error: null },
    ]);
    const markAllPage = HistoryScreenViewPageObject.render({
      client: secondHarness.client,
    });

    await markAllPage.waitFor(() => {
      expect(markAllPage.isLoadingVisible()).toBe(false);
    });

    markAllPage.pressNotificationBell();
    expect(markAllPage.isMarkAllReadDisabled()).toBe(false);
    markAllPage.pressMarkAllRead();
    expect(markAllPage.isMarkAllReadDisabled()).toBe(true);
    expect(markAllPage.isUnreadBellDotVisible()).toBe(false);

    markAllPage.pressCloseNotifications();
    expect(markAllPage.isNotificationsPanelVisible()).toBe(false);
  });

  it('wires card view/retry/quick-print callbacks, shows dismissible quick-print error banner on rejection, and renders printUnavailableMessage when onQuickPrint is omitted', async () => {
    // Arrange
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const onNavigateToDossier = jest.fn();
    const onPressRetryDossier = jest.fn();
    const onQuickPrint = jest
      .fn()
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error('Spooler failure'));

    const { client } = createSequentialSupabaseClient([
      {
        data: [APPROVED_ROW, REJECTED_ROW],
        error: null,
      },
    ]);

    const page = HistoryScreenViewPageObject.render({
      client,
      onNavigateToDossier,
      onPressRetryDossier,
      onQuickPrint,
    });

    await page.waitFor(() => {
      expect(page.isLoadingVisible()).toBe(false);
    });

    // Assert: Approved card shows readyToPrint when onQuickPrint is provided
    expect(page.getCardRenderedText(APPROVED_ROW.id)).toContain(
      esCR.history.cards.readyToPrint,
    );
    expect(page.isCardQuickPrintDisabled(APPROVED_ROW.id)).toBe(false);

    // Act 1: View dossier & Retry rejected dossier
    page.pressViewDossier(APPROVED_ROW.id).pressRetryDossier(REJECTED_ROW.id);
    expect(onNavigateToDossier).toHaveBeenCalledWith(APPROVED_ROW.id);
    expect(onPressRetryDossier).toHaveBeenCalledTimes(TEST_FIXTURES.CALL_ONCE);

    // Act 2: Successful quick print followed by failing quick print
    await page.settle(async () => {
      page.pressQuickPrint(APPROVED_ROW.id);
      await Promise.resolve();
    });
    expect(onQuickPrint).toHaveBeenCalledTimes(TEST_FIXTURES.CALL_ONCE);
    expect(page.isQuickPrintErrorBannerVisible()).toBe(false);

    await page.settle(async () => {
      page.pressQuickPrint(APPROVED_ROW.id);
      await Promise.resolve();
    });
    expect(onQuickPrint).toHaveBeenCalledTimes(TEST_FIXTURES.CALL_TWICE);
    expect(page.isQuickPrintErrorBannerVisible()).toBe(true);
    expect(page.getQuickPrintErrorText()).toContain(
      esCR.history.errors.quickPrintFailed,
    );
    expect(page.isTargetAccessible({ kind: 'quickPrintDismiss' })).toBe(true);
    expect(page.getTargetClasses({ kind: 'quickPrintDismiss' })).toContain(
      MIN_TOUCH_TARGET_CLASS,
    );

    // Dismiss quick-print error banner
    page.pressDismissQuickPrintError();
    expect(page.isQuickPrintErrorBannerVisible()).toBe(false);

    // Act 3: Omit onQuickPrint -> card safely switches to printUnavailableMessage & disabled button
    page.rerender({
      client,
      onNavigateToDossier,
      onPressRetryDossier,
      onQuickPrint: undefined,
    });
    expect(page.getCardRenderedText(APPROVED_ROW.id)).toContain(
      esCR.history.cards.printUnavailableMessage,
    );
    expect(page.getCardRenderedText(APPROVED_ROW.id)).not.toContain(
      esCR.history.cards.readyToPrint,
    );
    expect(page.isCardQuickPrintDisabled(APPROVED_ROW.id)).toBe(true);
  });

  it('recovers from initial load error via retry, renders default empty state, and supports pagination loadMore and pull-to-refresh', async () => {
    // Arrange
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const fullFirstPageWithLookahead = Array.from(
      {
        length:
          HISTORY_QUERY_LIMITS.DEFAULT_DOSSIERS_PAGE_SIZE +
          TEST_FIXTURES.LOOKAHEAD_EXTRA,
      },
      (_, index) =>
        createPhysicalRow({
          createdAt: new Date(
            Date.parse('2026-11-24T17:00:00.000Z') -
              index * HISTORY_TIME_UNITS_MS.MINUTE_MS,
          ).toISOString(),
          firstLastName: 'Paginado',
          firstName: `Cliente-${index}`,
          id: `paged-row-${index}`,
          identificationNumber: `1-1000-${String(index).padStart(
            TEST_FIXTURES.ID_PAD_WIDTH,
            '0',
          )}`,
          marca: 'BYD',
          modelo: 'Seal',
          status: APPLICATION_STATUS_VALUES.APPROVED,
        }),
    );

    const deferred = createDeferredSupabaseClient();
    const page = HistoryScreenViewPageObject.render({
      client: deferred.client,
    });

    // Act 1: Initial load fails with NETWORK_ERROR
    await page.settle(async () => {
      deferred.resolvers[TEST_FIXTURES.FIRST_INDEX]?.({
        data: null,
        error: { code: 'ERR_NETWORK', message: 'Network request failed' },
      });
      await Promise.resolve();
    });

    expect(page.isErrorBannerVisible()).toBe(true);
    expect(page.getErrorBannerText()).toContain(
      esCR.history.errors.networkError,
    );
    expect(page.isRetryButtonVisible()).toBe(true);

    // Act 2: Press retry -> resolves to empty array (default empty state)
    await page.settle(async () => {
      page.pressRetry();
    });
    await page.settle(async () => {
      deferred.resolvers[TEST_FIXTURES.SECOND_INDEX]?.({
        data: [],
        error: null,
      });
      await Promise.resolve();
    });

    expect(page.isErrorBannerVisible()).toBe(false);
    expect(page.isEmptyStateVisible()).toBe(true);
    expect(page.getEmptyStateText()).toContain(esCR.history.empty.title);
    expect(page.getEmptyStateText()).toContain(esCR.history.empty.subtitle);

    // Act 3: Retry from default empty state -> loads full page 0 with lookahead
    const page0ResolverIndex =
      TEST_FIXTURES.SECOND_INDEX + TEST_FIXTURES.LOOKAHEAD_EXTRA;
    await page.settle(async () => {
      page.pressRetry();
    });
    await page.settle(async () => {
      deferred.resolvers[page0ResolverIndex]?.({
        data: fullFirstPageWithLookahead,
        error: null,
      });
      await Promise.resolve();
    });

    expect(page.isEmptyStateVisible()).toBe(false);
    expect(page.getFilterLabel(HISTORY_STATUS_FILTERS.ALL)).toBe(
      formatExpectedPillLabel(
        esCR.history.filters.all,
        HISTORY_QUERY_LIMITS.DEFAULT_DOSSIERS_PAGE_SIZE,
      ),
    );

    // Act 4: Trigger onEndReached -> shows loadingMoreIndicator then appends Page 1
    const page1ResolverIndex =
      page0ResolverIndex + TEST_FIXTURES.LOOKAHEAD_EXTRA;
    await page.triggerEndReached();
    expect(page.isLoadingMoreVisible()).toBe(true);
    expect(page.hasText(esCR.history.list.loadingMoreLabel)).toBe(true);

    await page.settle(async () => {
      deferred.resolvers[page1ResolverIndex]?.({
        data: [PENDING_ROW],
        error: null,
      });
      await Promise.resolve();
    });

    expect(page.isLoadingMoreVisible()).toBe(false);
    expect(page.getFilterLabel(HISTORY_STATUS_FILTERS.ALL)).toBe(
      formatExpectedPillLabel(
        esCR.history.filters.all,
        HISTORY_QUERY_LIMITS.DEFAULT_DOSSIERS_PAGE_SIZE +
          TEST_FIXTURES.LOOKAHEAD_EXTRA,
      ),
    );

    // Act 5: Trigger pull-to-refresh -> replaces with refreshed dataset
    const refreshResolverIndex =
      page1ResolverIndex + TEST_FIXTURES.LOOKAHEAD_EXTRA;
    await page.triggerPullToRefresh();
    await page.settle(async () => {
      deferred.resolvers[refreshResolverIndex]?.({
        data: [APPROVED_ROW],
        error: null,
      });
      await Promise.resolve();
    });

    expect(page.getFilterLabel(HISTORY_STATUS_FILTERS.ALL)).toBe(
      formatExpectedPillLabel(
        esCR.history.filters.all,
        TEST_FIXTURES.APPROVED_COUNT,
      ),
    );
  });

  it('enforces accessible={true}, semantic roles, 48x48px touch targets on interactive controls, and decorative icon hiding', async () => {
    // Arrange
    const { client } = createSequentialSupabaseClient([
      {
        data: [APPROVED_ROW, REJECTED_ROW],
        error: null,
      },
      {
        data: null,
        error: { code: 'ERR_NETWORK', message: 'Network request failed' },
      },
    ]);
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const onQuickPrint = jest.fn().mockResolvedValue(undefined);
    const page = HistoryScreenViewPageObject.render({
      client,
      onPressRetryDossier: jest.fn(),
      onQuickPrint,
    });

    await page.waitFor(() => {
      expect(page.isLoadingVisible()).toBe(false);
    });

    // Type into search so clearSearch button is mounted for inspection
    page.typeSearch('BYD');

    // Assert: Bell, Clear Search, and all 4 Filter Pills
    expect(page.isTargetAccessible({ kind: 'bell' })).toBe(true);
    expect(page.getTargetAccessibilityRole({ kind: 'bell' })).toBe('button');
    expect(page.getTargetClasses({ kind: 'bell' })).toContain(
      MIN_TOUCH_TARGET_CLASS,
    );

    expect(page.isTargetAccessible({ kind: 'clearSearch' })).toBe(true);
    expect(page.getTargetAccessibilityRole({ kind: 'clearSearch' })).toBe(
      'button',
    );
    expect(page.getTargetClasses({ kind: 'clearSearch' })).toContain(
      MIN_TOUCH_TARGET_CLASS,
    );

    const allFilters = [
      HISTORY_STATUS_FILTERS.ALL,
      HISTORY_STATUS_FILTERS.APPROVED,
      HISTORY_STATUS_FILTERS.PENDING,
      HISTORY_STATUS_FILTERS.REJECTED,
    ] as const;

    allFilters.forEach((filter) => {
      expect(page.isTargetAccessible({ filter, kind: 'filterPill' })).toBe(
        true,
      );
      expect(
        page.getTargetAccessibilityRole({ filter, kind: 'filterPill' }),
      ).toBe('tab');
      expect(page.getTargetClasses({ filter, kind: 'filterPill' })).toContain(
        MIN_TOUCH_TARGET_CLASS,
      );
    });

    // Assert: Card action buttons
    expect(
      page.isTargetAccessible({
        dossierId: APPROVED_ROW.id,
        kind: 'cardQuickPrint',
      }),
    ).toBe(true);
    expect(
      page.getTargetClasses({
        dossierId: APPROVED_ROW.id,
        kind: 'cardQuickPrint',
      }),
    ).toContain(MIN_TOUCH_TARGET_CLASS);

    expect(
      page.isTargetAccessible({
        dossierId: APPROVED_ROW.id,
        kind: 'cardViewDossier',
      }),
    ).toBe(true);
    expect(
      page.getTargetClasses({
        dossierId: APPROVED_ROW.id,
        kind: 'cardViewDossier',
      }),
    ).toContain(MIN_TOUCH_TARGET_CLASS);

    expect(
      page.isTargetAccessible({
        dossierId: REJECTED_ROW.id,
        kind: 'cardRetry',
      }),
    ).toBe(true);
    expect(
      page.getTargetClasses({
        dossierId: REJECTED_ROW.id,
        kind: 'cardRetry',
      }),
    ).toContain(MIN_TOUCH_TARGET_CLASS);

    // Assert: All decorative vector icons hidden from assistive tech
    const decorativeIcons = page.getAllDecorativeVectorAccessibilityProps();
    expect(decorativeIcons.length).toBeGreaterThanOrEqual(
      TEST_FIXTURES.MIN_VECTOR_COUNT,
    );
    decorativeIcons.forEach((iconProps) => {
      expect(iconProps.accessible).toBe(false);
      expect(iconProps.importantForAccessibility).toBe('no');
    });

    // Trigger refresh into error state to inspect retry button accessible={true} + 48x48px
    page.pressClearSearch();
    const errorHarness = createSequentialSupabaseClient([
      {
        data: null,
        error: { code: 'ERR_NETWORK', message: 'Network request failed' },
      },
    ]);
    page.rerender({ client: errorHarness.client });

    await page.waitFor(() => {
      expect(page.isErrorBannerVisible()).toBe(true);
    });

    expect(page.isTargetAccessible({ kind: 'retry' })).toBe(true);
    expect(page.getTargetAccessibilityRole({ kind: 'retry' })).toBe('button');
    expect(page.getTargetClasses({ kind: 'retry' })).toContain(
      MIN_TOUCH_TARGET_CLASS,
    );
  });

  it('supports hyphen and whitespace-insensitive cédula UI search and renders warm cream filter capsules with edge-bleed scroll tokens', async () => {
    // Arrange
    const sofiaCedulaRow = createPhysicalRow({
      createdAt: '2026-11-24T17:00:00.000Z',
      firstLastName: 'Montero',
      firstName: 'Sofía',
      id: 'app-ui-cedula-physical',
      identificationNumber: '1-1489-0321',
      marca: 'BYD',
      modelo: 'Seal',
      status: APPLICATION_STATUS_VALUES.APPROVED,
    });
    const legalPayload: Extract<
      MasterCreditApplicationPayload,
      { regime: 'legal' }
    > = {
      applicant: {
        regime: CREDIT_APPLICATION_REGIMES.LEGAL,
        values: {
          identificationNumber: '3-101-842190',
          identificationType: 'legal_id',
          legalName: 'Inversiones Brunca S.A.',
          representativeIdentification: '1-1234-5678',
          representativeName: 'Esteban Solís',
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
        commercialActivity: {
          accountingPhone: '+506 2771-1000',
          constitutionDate: '12-03-2016',
          economicSector: 'Comercio',
          economicSectorOther: '',
          employeesCount: TEST_FIXTURES.TERM_MONTHS,
          mainActivity: 'Comercio automotriz',
        },
        commercialAddress: {
          canton: 'Pérez Zeledón',
          district: 'San Isidro',
          exactAddress: 'Centro',
          province: 'San José',
        },
        commercialReference: {
          companyReference: 'CoriMotors S.A.',
          ibanAccount: 'CR05015202001026284066',
          referencePhone: '+506 2200-0000',
        },
        contactInfo: {
          cellPhone: '+506 8888-0000',
          email: 'legal@brunca.cr',
          officePhone: '+506 2771-2000',
        },
        financialStatements: {
          currency: 'USD',
          grossSales: TEST_FIXTURES.FINANCED_AMOUNT_USD,
          netProfit: TEST_FIXTURES.DOWN_PAYMENT_USD,
          otherIncomes: TEST_FIXTURES.OTHER_INCOMES,
        },
      },
      regime: CREDIT_APPLICATION_REGIMES.LEGAL,
      selectedBanks: [SELECTED_BANK_CODES.BAC],
      status: APPLICATION_STATUS_VALUES.PENDING,
      templateVersion: 'v1',
      userId: TEST_FIXTURES.USER_ID,
      vehicleCredit: {
        anio: '2026',
        color: 'Blanco',
        marca: 'BYD',
        modelo: 'Song Plus',
        moneda: 'USD',
        monto_financiar: TEST_FIXTURES.FINANCED_AMOUNT_USD,
        monto_prima: TEST_FIXTURES.DOWN_PAYMENT_USD,
        plazo_meses: TEST_FIXTURES.TERM_MONTHS,
        valor_vehiculo: TEST_FIXTURES.VEHICLE_VALUE_USD,
      },
    };
    const legalCedulaRow: CreditApplicationRow = {
      created_at: '2026-11-23T17:00:00.000Z',
      id: 'app-ui-cedula-legal',
      payload: legalPayload,
      regime: CREDIT_APPLICATION_REGIMES.LEGAL,
      selected_banks: [SELECTED_BANK_CODES.BAC],
      status: APPLICATION_STATUS_VALUES.PENDING,
      template_version: 'v1',
      user_id: TEST_FIXTURES.USER_ID,
    };

    const { client } = createSequentialSupabaseClient([
      {
        data: [sofiaCedulaRow, legalCedulaRow, REJECTED_ROW],
        error: null,
      },
    ]);
    const page = HistoryScreenViewPageObject.render({ client });

    await page.waitFor(() => {
      expect(page.isLoadingVisible()).toBe(false);
    });

    // Assert: Filter capsule surface, padding, touch target & horizontal scroll edge-bleed tokens
    const inactiveFilters = [
      HISTORY_STATUS_FILTERS.APPROVED,
      HISTORY_STATUS_FILTERS.PENDING,
      HISTORY_STATUS_FILTERS.REJECTED,
    ] as const;

    inactiveFilters.forEach((filter) => {
      const inactiveClasses = page.getFilterPillClasses(filter);
      expect(inactiveClasses).toContain('bg-dossier-outer-bg');
      expect(inactiveClasses).toContain('border-dossier-outer-border');
      expect(inactiveClasses).toContain('px-3.5');
      expect(inactiveClasses).toContain(MIN_TOUCH_TARGET_CLASS);
      expect(inactiveClasses).not.toContain('bg-dossier-inner-bg');
    });

    expect(page.getFilterPillClasses(HISTORY_STATUS_FILTERS.ALL)).toContain(
      'bg-text-primary',
    );
    expect(page.getFilterScrollViewClasses()).toContain('w-full');
    expect(page.getFilterScrollContentClasses()).toContain('gap-2');
    expect(page.getFilterScrollContentClasses()).toContain('pl-4');
    expect(page.getFilterScrollContentClasses()).toContain('pr-4');
    expect(page.getFilterScrollContentClasses()).toContain('py-2');

    // Act & Assert: 1) Physical cédula without hyphens matches Sofía's dossier
    page.typeSearch('114890321');
    expect(page.isCardVisible(sofiaCedulaRow.id)).toBe(true);
    expect(page.isCardVisible(legalCedulaRow.id)).toBe(false);
    expect(page.isCardVisible(REJECTED_ROW.id)).toBe(false);
    expect(page.getCardRenderedText(sofiaCedulaRow.id)).toContain(
      'Sofía Montero Mora',
    );

    // Act & Assert: 2) Physical cédula with spaces matches Sofía's dossier
    page.typeSearch('1 1489 0321');
    expect(page.isCardVisible(sofiaCedulaRow.id)).toBe(true);
    expect(page.isCardVisible(legalCedulaRow.id)).toBe(false);
    expect(page.isCardVisible(REJECTED_ROW.id)).toBe(false);

    // Act & Assert: 3) Legal cédula without hyphens matches 3-101-842190
    page.typeSearch('3101842190');
    expect(page.isCardVisible(legalCedulaRow.id)).toBe(true);
    expect(page.isCardVisible(sofiaCedulaRow.id)).toBe(false);
    expect(page.isCardVisible(REJECTED_ROW.id)).toBe(false);

    // Act & Assert: 4) Hyphen-only query renders filtered empty state cleanly
    page.typeSearch('---');
    expect(page.isEmptyStateVisible()).toBe(true);
    expect(page.getEmptyStateText()).toContain(
      esCR.history.empty.filteredTitle,
    );

    // Act & Assert: 5) 48x48px Clear button restores all 3 dossiers
    expect(page.isTargetAccessible({ kind: 'clearSearch' })).toBe(true);
    expect(page.getTargetClasses({ kind: 'clearSearch' })).toContain(
      MIN_TOUCH_TARGET_CLASS,
    );
    page.pressClearSearch();
    expect(page.isCardVisible(sofiaCedulaRow.id)).toBe(true);
    expect(page.isCardVisible(legalCedulaRow.id)).toBe(true);
    expect(page.isCardVisible(REJECTED_ROW.id)).toBe(true);
  });
});
