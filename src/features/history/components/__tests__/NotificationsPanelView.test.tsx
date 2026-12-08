import type React from 'react';
import { esCR } from '@/shared/i18n';
import {
  APPLICATION_STATUS_VALUES,
  HISTORY_TEMPLATE_TOKENS,
  HISTORY_TEST_IDS,
  NOTIFICATIONS_PANEL_COLORS,
  NOTIFICATIONS_PANEL_DIMENSIONS,
  NOTIFICATIONS_PANEL_INTERNAL_STRINGS,
  NOTIFICATIONS_PANEL_LOGS,
  NOTIFICATIONS_PANEL_STATUS_KEYS,
  NOTIFICATIONS_PANEL_STATUS_STYLES,
  NOTIFICATIONS_PANEL_STYLES,
} from '../../constants';
import type {
  DossierNotificationItem,
  DossierNotificationStatus,
  NotificationsPanelViewProps,
} from '../../types';
import { NotificationsPanelViewPageObject } from './NotificationsPanelView.po';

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
    BellOff: createMockIcon('BellOff'),
    CheckCircle: createMockIcon('CheckCircle'),
    Info: createMockIcon('Info'),
    XCircle: createMockIcon('XCircle'),
  };
});

const EMOJI_PATTERN = /\p{Extended_Pictographic}/u;
const LEGACY_FIXED_LIST_HEIGHT_CLASS = 'max-h-[360px]' as const;
const MIN_TOUCH_TARGET_CLASS =
  `min-h-[${NOTIFICATIONS_PANEL_DIMENSIONS.MIN_TOUCH_TARGET_PX}px]`;

const createNotificationFixture = (
  overrides?: Partial<DossierNotificationItem>,
): DossierNotificationItem => ({
  applicantName: 'Sofía Elena Mora Quesada',
  description: esCR.history.notifications.approvedDescription
    .replace(HISTORY_TEMPLATE_TOKENS.APPLICANT, 'Sofía Elena Mora Quesada')
    .replace(HISTORY_TEMPLATE_TOKENS.VEHICLE, 'BYD Song Plus 2026'),
  dossierId: 'dossier-notif-1',
  id: 'notif-1',
  isRead: false,
  relativeTime: esCR.history.relativeTime.minutesAgo.replace(
    HISTORY_TEMPLATE_TOKENS.COUNT,
    '5',
  ),
  status: APPLICATION_STATUS_VALUES.APPROVED,
  title: esCR.history.notifications.approvedTitle,
  ...overrides,
});

const createProps = (
  overrides?: Partial<NotificationsPanelViewProps>,
): NotificationsPanelViewProps => ({
  isVisible: true,
  notifications: [
    createNotificationFixture({
      applicantName: 'Carlos Eduardo Jiménez Vargas',
      description: 'La solicitud de: Carlos Eduardo Jiménez Vargas fue rechazada.',
      dossierId: 'dossier-rejected-1',
      id: 'rejected-1',
      isRead: false,
      relativeTime: esCR.history.relativeTime.minutesAgo.replace(
        HISTORY_TEMPLATE_TOKENS.COUNT,
        '5',
      ),
      status: APPLICATION_STATUS_VALUES.REJECTED,
      title: esCR.history.notifications.rejectedTitle,
    }),
    createNotificationFixture({
      id: 'approved-1',
      isRead: true,
      relativeTime: esCR.history.relativeTime.hoursAgo.replace(
        HISTORY_TEMPLATE_TOKENS.COUNT,
        '2',
      ),
      status: APPLICATION_STATUS_VALUES.APPROVED,
      title: esCR.history.notifications.approvedTitle,
    }),
  ],
  onClose: jest.fn(),
  onMarkAllRead: jest.fn(),
  onPressNotification: jest.fn(),
  unreadCount: 1,
  ...overrides,
});

describe('NotificationsPanelView Component Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('stays hidden when isVisible is false, renders when true, and handles backdrop, requestClose, footer close, and non-bubbling panel taps', () => {
    // Arrange
    const hiddenProps = createProps({ isVisible: false });

    // Act
    const page = NotificationsPanelViewPageObject.render(hiddenProps);

    // Assert: Hidden state
    expect(page.queryPanel()).toBeNull();
    expect(page.queryBackdrop()).toBeNull();

    // Act: Show panel
    const visibleProps = createProps({ isVisible: true });
    page.rerender(visibleProps);

    // Assert: Header, flexible scroll modal layout, sibling backdrop, modal a11y & pinned footer
    expect(page.panel).toBeTruthy();
    expect(page.queryEmptyState()).toBeNull();
    expect(page.getPanelContainerClasses()).toContain('max-h-[85%]');
    expect(page.getPanelContainerClasses()).toContain('overflow-hidden');
    expect(page.getPanelAccessibilityViewIsModal()).toBe(true);
    expect(page.getIsPanelNestedInsideBackdrop()).toBe(false);
    expect(
      page.getHeaderTitleAccessibilityRole(esCR.history.notifications.title),
    ).toBe('header');
    expect(
      page.getHeaderTitleClasses(esCR.history.notifications.title),
    ).toContain('flex-shrink');
    expect(page.getHeaderRowClasses()).toContain('shrink-0');
    expect(page.getHeaderRowClasses()).not.toContain('border-b');
    expect(page.getFooterRowClasses()).toContain('shrink-0');
    expect(page.getListClasses()).toContain(
      NOTIFICATIONS_PANEL_STYLES.LIST_SCROLLABLE,
    );
    expect(page.getListClasses()).toContain('flex-shrink');
    expect(page.getListClasses()).not.toContain(LEGACY_FIXED_LIST_HEIGHT_CLASS);
    expect(page.getListResolvedStyle().flexGrow).toBe(
      NOTIFICATIONS_PANEL_DIMENSIONS.LIST_FLEX_GROW,
    );
    expect(page.getBackdropAccessibilityRole()).toBe('button');
    expect(page.getBackdropAccessibilityLabel()).toBe(
      esCR.history.notifications.backdropA11y,
    );
    expect(page.getCloseButtonAccessibilityRole()).toBe('button');
    expect(page.getCloseButtonAccessibilityLabel()).toBe(
      esCR.history.notifications.closePanelA11y,
    );

    // Act: Tap inside panel container must NOT dismiss
    page.pressPanelContainer();
    expect(visibleProps.onClose).not.toHaveBeenCalled();

    // Act: Press backdrop, trigger Modal onRequestClose, and press footer close
    page.pressBackdrop().triggerModalRequestClose().pressClose();

    // Assert
    expect(visibleProps.onClose).toHaveBeenCalledTimes(3);
  });

  it('derives unread badge and Marcar leídas state strictly from notifications even when unreadCount prop is omitted or desynchronized', () => {
    // Arrange: 1 unread notification in list (unreadCount omitted) -> zero mismatch warning
    const warnSpy = jest
      .spyOn(console, 'warn')
      .mockImplementation(() => undefined);
    const singularProps = createProps({ unreadCount: undefined });
    const page = NotificationsPanelViewPageObject.render(singularProps);

    // Assert: Singular borderless badge + active button
    expect(warnSpy).not.toHaveBeenCalled();
    expect(page.unreadBadge).toBeTruthy();
    expect(page.getUnreadBadgeClasses()).toContain('bg-status-rejected-bg');
    expect(page.getUnreadBadgeClasses()).not.toContain('border');
    expect(
      page.getByText(esCR.history.notifications.unreadCountSingular),
    ).toBeTruthy();
    expect(page.getMarkAllReadAccessibilityRole()).toBe('button');
    expect(page.getMarkAllReadAccessibilityLabel()).toBe(
      esCR.history.notifications.markAllReadA11y,
    );
    expect(page.isMarkAllReadDisabled()).toBe(false);
    expect(page.getMarkAllReadAccessibilityState()).toEqual({
      disabled: false,
    });

    page.pressMarkAllRead();
    expect(singularProps.onMarkAllRead).toHaveBeenCalledTimes(1);

    // Act: Rerender with 3 unread notifications (without passing unreadCount)
    page.rerender(
      createProps({
        notifications: [
          createNotificationFixture({ id: 'unread-1', isRead: false }),
          createNotificationFixture({ id: 'unread-2', isRead: false }),
          createNotificationFixture({ id: 'unread-3', isRead: false }),
          createNotificationFixture({ id: 'read-4', isRead: true }),
        ],
        unreadCount: undefined,
      }),
    );
    expect(
      page.getByText(
        esCR.history.notifications.unreadCountBadge.replace(
          HISTORY_TEMPLATE_TOKENS.COUNT,
          '3',
        ),
      ),
    ).toBeTruthy();
    expect(warnSpy).not.toHaveBeenCalled();

    // Act: Desynced prop guard — unreadCount: 5 while all items are read derives 0 & warns once in __DEV__
    const allReadDesyncedProps = createProps({
      notifications: [
        createNotificationFixture({ id: 'read-only-1', isRead: true }),
        createNotificationFixture({ id: 'read-only-2', isRead: true }),
      ],
      unreadCount: 5,
    });
    page.rerender(allReadDesyncedProps);

    // Assert: Badge hidden, stale count not rendered, button disabled at 40% opacity, mismatch logged once
    expect(page.queryUnreadBadge()).toBeNull();
    expect(
      page.queryByText(
        esCR.history.notifications.unreadCountBadge.replace(
          HISTORY_TEMPLATE_TOKENS.COUNT,
          '5',
        ),
      ),
    ).toBeNull();
    expect(page.isMarkAllReadDisabled()).toBe(true);
    expect(page.getMarkAllReadAccessibilityState()).toEqual({ disabled: true });
    expect(page.getMarkAllReadButtonClasses()).toContain(
      NOTIFICATIONS_PANEL_STYLES.MARK_ALL_READ_BUTTON_DISABLED,
    );
    expect(page.getMarkAllReadButtonClasses()).toContain('opacity-40');
    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(warnSpy).toHaveBeenCalledWith(
      NOTIFICATIONS_PANEL_LOGS.UNREAD_COUNT_MISMATCH,
      {
        derivedUnreadCount: 0,
        unreadCount: 5,
      },
    );
    page.pressMarkAllRead();
    expect(allReadDesyncedProps.onMarkAllRead).not.toHaveBeenCalled();

    // Unrelated rerender with same mismatched unreadCount must not duplicate __DEV__ warning
    page.rerender({
      ...allReadDesyncedProps,
      onClose: jest.fn(),
    });
    expect(warnSpy).toHaveBeenCalledTimes(1);

    // Act: Desynced prop guard — unreadCount: -3 / NaN / 0 while 2 items remain unread derives 2
    page.rerender(
      createProps({
        notifications: [
          createNotificationFixture({ id: 'still-unread-1', isRead: false }),
          createNotificationFixture({ id: 'still-unread-2', isRead: false }),
        ],
        unreadCount: -3,
      }),
    );
    expect(
      page.getByText(
        esCR.history.notifications.unreadCountBadge.replace(
          HISTORY_TEMPLATE_TOKENS.COUNT,
          '2',
        ),
      ),
    ).toBeTruthy();
    expect(page.isMarkAllReadDisabled()).toBe(false);
    expect(warnSpy).toHaveBeenCalledTimes(2);

    page.rerender(
      createProps({
        notifications: [
          createNotificationFixture({ id: 'nan-unread-1', isRead: false }),
        ],
        unreadCount: Number.NaN,
      }),
    );
    expect(
      page.getByText(esCR.history.notifications.unreadCountSingular),
    ).toBeTruthy();
    expect(page.isMarkAllReadDisabled()).toBe(false);
    expect(warnSpy).toHaveBeenCalledTimes(3);

    // Act: Empty notifications list with stray unreadCount > 0 derives 0 unread
    page.rerender(
      createProps({
        notifications: [],
        unreadCount: 4,
      }),
    );
    expect(page.queryUnreadBadge()).toBeNull();
    expect(page.isMarkAllReadDisabled()).toBe(true);
    expect(warnSpy).toHaveBeenCalledTimes(4);

    // Act: Omitted onMarkAllRead even when unread notifications exist
    page.rerender(createProps({ onMarkAllRead: undefined }));
    expect(page.isMarkAllReadDisabled()).toBe(true);
    expect(page.getMarkAllReadAccessibilityState()).toEqual({ disabled: true });
    expect(page.getMarkAllReadButtonClasses()).toContain('opacity-40');
    page.pressMarkAllRead();
  });

  it('renders Approved and Rejected items, unread tint vs read surface, default and custom scoped testIDs, and invokes onPressNotification safely', () => {
    // Arrange
    const props = createProps();
    const page = NotificationsPanelViewPageObject.render(props);

    // Assert: Default HISTORY_TEST_IDS.NOTIFICATIONS_ITEM_PREFIX without double hyphens
    const rejectedDefaultId = `${HISTORY_TEST_IDS.NOTIFICATIONS_ITEM_PREFIX}rejected-1`;
    const approvedDefaultId = `${HISTORY_TEST_IDS.NOTIFICATIONS_ITEM_PREFIX}approved-1`;
    expect(page.hasElementWithTestId(rejectedDefaultId)).toBe(true);
    expect(page.hasElementWithTestId(approvedDefaultId)).toBe(true);
    expect(
      page.hasElementWithTestId(`${HISTORY_TEST_IDS.NOTIFICATIONS_ITEM_PREFIX}-rejected-1`),
    ).toBe(false);

    // Assert: Rejected unread item styling (borderless circle, subtle divider), dot & icon
    expect(page.getNotificationRowClasses('rejected-1')).toContain(
      NOTIFICATIONS_PANEL_STYLES.ITEM_ROW_UNREAD,
    );
    expect(page.getNotificationRowClasses('rejected-1')).toContain(
      'border-border-subtle/50',
    );
    expect(page.queryUnreadDot('rejected-1')).toBeTruthy();
    expect(page.getNotificationIconBadgeClasses('rejected-1')).toContain(
      'bg-status-rejected-bg',
    );
    expect(page.getNotificationIconBadgeClasses('rejected-1')).not.toContain(
      'border',
    );
    const rejectedIcons = page.getDecorativeIconAccessibilityProps('rejected-1');
    expect(rejectedIcons).toEqual([
      {
        accessible: false,
        color: NOTIFICATIONS_PANEL_COLORS.REJECTED_ICON,
        iconName: 'XCircle',
        importantForAccessibility: 'no',
      },
    ]);

    // Assert: Approved read item styling (borderless circle), no dot & icon
    expect(page.getNotificationRowClasses('approved-1')).toContain(
      NOTIFICATIONS_PANEL_STYLES.ITEM_ROW_READ,
    );
    expect(page.queryUnreadDot('approved-1')).toBeNull();
    expect(page.getNotificationIconBadgeClasses('approved-1')).toContain(
      'bg-status-approved-bg',
    );
    expect(page.getNotificationIconBadgeClasses('approved-1')).not.toContain(
      'border',
    );
    const approvedIcons = page.getDecorativeIconAccessibilityProps('approved-1');
    expect(approvedIcons).toEqual([
      {
        accessible: false,
        color: NOTIFICATIONS_PANEL_COLORS.APPROVED_ICON,
        iconName: 'CheckCircle',
        importantForAccessibility: 'no',
      },
    ]);

    // Assert: Full accessibility label, dynamic row hint (no selected state), & role on rows
    expect(page.getNotificationRowAccessibilityRole('rejected-1')).toBe(
      'button',
    );
    expect(page.getNotificationRowAccessibilityLabel('rejected-1')).toContain(
      esCR.history.notifications.unreadStateLabel,
    );
    expect(page.getNotificationRowAccessibilityHint('rejected-1')).toBe(
      esCR.history.notifications.unreadRowHint,
    );
    expect(
      page.getNotificationRowAccessibilityState('rejected-1')?.selected,
    ).toBeUndefined();
    expect(page.getNotificationRowAccessibilityLabel('approved-1')).toContain(
      esCR.history.notifications.readStateLabel,
    );
    expect(page.getNotificationRowAccessibilityHint('approved-1')).toBe(
      esCR.history.notifications.readRowHint,
    );
    expect(
      page.getNotificationRowAccessibilityState('approved-1')?.selected,
    ).toBeUndefined();

    // Act & Assert: Press rows triggers exact notification payload
    page.pressNotification('rejected-1').pressNotification('approved-1');
    expect(props.onPressNotification).toHaveBeenCalledTimes(2);
    expect(props.onPressNotification).toHaveBeenNthCalledWith(
      1,
      props.notifications[0],
    );
    expect(props.onPressNotification).toHaveBeenNthCalledWith(
      2,
      props.notifications[1],
    );

    // Act: Custom testIds overrides & omitted onPressNotification guard
    const customTestIds = {
      backdrop: 'custom-backdrop',
      closeButton: 'custom-close',
      itemPrefix: 'custom-notif-item',
      list: 'custom-list',
      markAllReadButton: 'custom-mark-read',
      panel: 'custom-panel',
      unreadBadge: 'custom-unread-pill',
      unreadDotPrefix: 'custom-unread-dot',
    };
    page.rerender(
      createProps({
        onPressNotification: undefined,
        testIds: customTestIds,
      }),
    );

    expect(page.hasElementWithTestId(customTestIds.panel)).toBe(true);
    expect(page.hasElementWithTestId(customTestIds.backdrop)).toBe(true);
    expect(page.hasElementWithTestId(customTestIds.unreadBadge)).toBe(true);
    expect(page.hasElementWithTestId(customTestIds.markAllReadButton)).toBe(
      true,
    );
    expect(page.hasElementWithTestId(customTestIds.list)).toBe(true);
    expect(page.hasElementWithTestId(customTestIds.closeButton)).toBe(true);
    expect(page.hasElementWithTestId('custom-notif-item-rejected-1')).toBe(
      true,
    );
    expect(page.hasElementWithTestId('custom-unread-dot-rejected-1')).toBe(
      true,
    );
    page.pressNotification('rejected-1');
  });

  it('renders empty state, enforces overflow truncation and 48px touch targets, hides decorative icons, logs unknown status in __DEV__, and contains zero emojis', () => {
    // Arrange
    const warnSpy = jest
      .spyOn(console, 'warn')
      .mockImplementation(() => undefined);

    const longLegalName =
      'Corporación Agroindustrial e Importadora Metropolitana del Pacífico Sur S.A.';
    const longDescription = `${longLegalName} · BYD Tang EV 2026`;
    const longNotification = createNotificationFixture({
      applicantName: longLegalName,
      description: longDescription,
      id: 'long-1',
      isRead: false,
      status: APPLICATION_STATUS_VALUES.APPROVED,
    });

    const page = NotificationsPanelViewPageObject.render(
      createProps({
        notifications: [longNotification],
        unreadCount: 1,
      }),
    );

    // Assert: 320px overflow & truncation guards + 48px touch targets
    expect(
      page.getNotificationContentClasses('long-1', longDescription),
    ).toContain('min-w-0');
    expect(
      page.getNotificationContentClasses('long-1', longDescription),
    ).toContain('flex-1');
    expect(
      page.getNotificationTextEllipsis(
        'long-1',
        esCR.history.notifications.approvedTitle,
      ),
    ).toEqual({
      ellipsizeMode: 'tail',
      numberOfLines: 1,
    });
    expect(
      page.getNotificationTextEllipsis('long-1', longDescription),
    ).toEqual({
      ellipsizeMode: 'tail',
      numberOfLines: 2,
    });
    expect(
      page.getNotificationTextEllipsis(
        'long-1',
        longNotification.relativeTime,
      ),
    ).toEqual({
      ellipsizeMode: 'tail',
      numberOfLines: 1,
    });
    expect(page.getNotificationRowClasses('long-1')).toContain(
      MIN_TOUCH_TARGET_CLASS,
    );
    expect(page.getMarkAllReadButtonClasses()).toContain(
      MIN_TOUCH_TARGET_CLASS,
    );
    expect(page.getCloseButtonClasses()).toContain(MIN_TOUCH_TARGET_CLASS);
    expect(warnSpy).not.toHaveBeenCalled();

    // Assert: Zero emojis across all rendered texts
    page.getRenderedTexts().forEach((renderedText) => {
      expect(EMOJI_PATTERN.test(renderedText)).toBe(false);
    });

    // Act: Render empty state
    page.rerender(
      createProps({
        notifications: [],
        testIds: { emptyState: 'custom-empty-state' },
        unreadCount: 0,
      }),
    );

    // Assert: Empty state copy & decorative BellOff icon
    expect(page.emptyState).toBeTruthy();
    expect(page.getByText(esCR.history.notifications.emptyTitle)).toBeTruthy();
    expect(page.getByText(esCR.history.notifications.emptyMessage)).toBeTruthy();
    expect(page.getDecorativeIconAccessibilityProps('empty')).toEqual([
      {
        accessible: false,
        color: NOTIFICATIONS_PANEL_COLORS.EMPTY_ICON,
        iconName: 'BellOff',
        importantForAccessibility: 'no',
      },
    ]);

    // Act: Render unknown runtime status & verify neutral fallback, Info icon & once-per-status __DEV__ warning
    const neutralStatusStyle =
      NOTIFICATIONS_PANEL_STATUS_STYLES[NOTIFICATIONS_PANEL_STATUS_KEYS.UNKNOWN];
    page.rerender(
      createProps({
        notifications: [
          createNotificationFixture({
            description: undefined as unknown as string,
            id: 'unknown-status-1',
            status: 'UnexpectedStatus' as DossierNotificationStatus,
            title: '',
          }),
        ],
      }),
    );

    expect(page.getNotificationIconBadgeClasses('unknown-status-1')).toBe(
      neutralStatusStyle.iconContainerClassName,
    );
    expect(page.getNotificationIconBadgeClasses('unknown-status-1')).toContain(
      'border-border-subtle',
    );
    expect(page.getNotificationIconBadgeClasses('unknown-status-1')).toContain(
      'bg-background',
    );
    expect(
      page.getNotificationIconBadgeClasses('unknown-status-1'),
    ).not.toContain('bg-status-rejected-bg');
    expect(
      page.getNotificationTitleClasses(
        'unknown-status-1',
        esCR.history.notifications.unknownStatusLabel,
      ),
    ).toContain(neutralStatusStyle.textClassName);
    expect(
      page.getNotificationTitleClasses(
        'unknown-status-1',
        esCR.history.notifications.unknownStatusLabel,
      ),
    ).toContain('text-text-secondary');
    expect(
      page.getByText(esCR.history.notifications.unknownStatusLabel),
    ).toBeTruthy();
    expect(
      page.getByText(esCR.history.notifications.unknownStatusMessage),
    ).toBeTruthy();
    expect(
      page.queryByText(esCR.history.notifications.rejectedTitle),
    ).toBeNull();
    expect(page.getDecorativeIconAccessibilityProps('unknown-status-1')).toEqual(
      [
        {
          accessible: false,
          color: NOTIFICATIONS_PANEL_COLORS.NEUTRAL_ICON,
          iconName: 'Info',
          importantForAccessibility: 'no',
        },
      ],
    );
    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(warnSpy).toHaveBeenCalledWith(
      NOTIFICATIONS_PANEL_INTERNAL_STRINGS.LOG_UNKNOWN_STATUS,
      {
        notificationId: 'unknown-status-1',
        status: 'UnexpectedStatus',
      },
    );

    // Unrelated rerender must not duplicate __DEV__ status warning
    page.rerender(
      createProps({
        notifications: [
          createNotificationFixture({
            description: undefined as unknown as string,
            id: 'unknown-status-1',
            status: 'UnexpectedStatus' as DossierNotificationStatus,
            title: '',
          }),
        ],
        onClose: jest.fn(),
        unreadCount: 1,
      }),
    );
    expect(warnSpy).toHaveBeenCalledTimes(1);

    // Reserved sentinel or nullish status must also fall back safely to neutral style & warn once
    page.rerender(
      createProps({
        notifications: [
          createNotificationFixture({
            description: '   ',
            id: 'reserved-unknown-status',
            status:
              NOTIFICATIONS_PANEL_STATUS_KEYS.UNKNOWN as unknown as DossierNotificationStatus,
            title: '   ',
          }),
        ],
      }),
    );
    expect(
      page.getNotificationIconBadgeClasses('reserved-unknown-status'),
    ).toContain('bg-background');
    expect(
      page.getNotificationIconBadgeClasses('reserved-unknown-status'),
    ).not.toContain('bg-status-rejected-bg');
    expect(warnSpy).toHaveBeenCalledTimes(2);

    // Runtime nullish/malformed/partial objects without strict `isRead === false` & valid string `id` are never counted as unread
    page.rerender(
      createProps({
        notifications: [
          null as unknown as DossierNotificationItem,
          undefined as unknown as DossierNotificationItem,
          { id: 'malformed-partial-1' } as unknown as DossierNotificationItem,
          {
            id: 'malformed-str-isread',
            isRead: 'false',
            status: APPLICATION_STATUS_VALUES.APPROVED,
          } as unknown as DossierNotificationItem,
          {
            id: '   ',
            isRead: false,
            status: APPLICATION_STATUS_VALUES.APPROVED,
          } as unknown as DossierNotificationItem,
        ],
        unreadCount: undefined,
      }),
    );
    expect(page.queryUnreadBadge()).toBeNull();
    expect(page.isMarkAllReadDisabled()).toBe(true);
    expect(page.getRenderedUnreadDotCount()).toBe(0);
    expect(page.queryUnreadDot('malformed-partial-1')).toBeNull();
    expect(page.queryUnreadDot('malformed-str-isread')).toBeNull();
    expect(page.getNotificationRowClasses('malformed-partial-1')).toContain(
      NOTIFICATIONS_PANEL_STYLES.ITEM_ROW_READ,
    );
    expect(page.getNotificationRowClasses('malformed-str-isread')).toContain(
      NOTIFICATIONS_PANEL_STYLES.ITEM_ROW_READ,
    );
    expect(
      page.getNotificationRowAccessibilityLabel('malformed-partial-1'),
    ).toContain(esCR.history.notifications.readStateLabel);
    expect(
      page.getNotificationRowAccessibilityHint('malformed-partial-1'),
    ).toBe(esCR.history.notifications.readRowHint);
    expect(
      page.getNotificationIconBadgeClasses('malformed-partial-1'),
    ).toContain('bg-background');
    expect(
      page.getNotificationIconBadgeClasses('malformed-partial-1'),
    ).not.toContain('bg-status-rejected-bg');
    expect(
      page.getByText(esCR.history.notifications.unknownStatusLabel),
    ).toBeTruthy();
    expect(warnSpy).toHaveBeenCalledTimes(3);

    // Runtime nullish/blank title, description & relativeTime on Approved item fall back cleanly
    page.rerender(
      createProps({
        notifications: [
          createNotificationFixture({
            description: undefined as unknown as string,
            id: 'blank-fields-1',
            isRead: false,
            relativeTime: '   ',
            status: APPLICATION_STATUS_VALUES.APPROVED,
            title: '',
          }),
        ],
        unreadCount: undefined,
      }),
    );
    expect(page.getByText(esCR.history.cards.dateFallback)).toBeTruthy();
    expect(
      page.getNotificationRowAccessibilityLabel('blank-fields-1'),
    ).toContain(esCR.history.notifications.approvedTitle);
    expect(
      page.getNotificationRowAccessibilityLabel('blank-fields-1'),
    ).not.toContain('undefined');
  });
});
