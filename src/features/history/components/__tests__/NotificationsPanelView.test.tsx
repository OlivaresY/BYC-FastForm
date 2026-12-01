import type React from 'react';
import { esCR } from '@/shared/i18n';
import {
  APPLICATION_STATUS_VALUES,
  HISTORY_TEMPLATE_TOKENS,
  HISTORY_TEST_IDS,
  NOTIFICATIONS_PANEL_COLORS,
  NOTIFICATIONS_PANEL_DIMENSIONS,
  NOTIFICATIONS_PANEL_INTERNAL_STRINGS,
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
    XCircle: createMockIcon('XCircle'),
  };
});

const EMOJI_PATTERN = /\p{Extended_Pictographic}/u;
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

    // Assert: Header, sibling backdrop (no button ancestor trap), modal a11y & footer visible
    expect(page.panel).toBeTruthy();
    expect(page.getPanelAccessibilityViewIsModal()).toBe(true);
    expect(page.getIsPanelNestedInsideBackdrop()).toBe(false);
    expect(
      page.getHeaderTitleAccessibilityRole(esCR.history.notifications.title),
    ).toBe('header');
    expect(
      page.getHeaderTitleClasses(esCR.history.notifications.title),
    ).toContain('flex-shrink');
    expect(page.getHeaderRowClasses()).not.toContain('border-b');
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

  it('displays singular and plural unread count badges, hides badge at 0, and disables Marcar leídas when unreadCount is 0 or handler omitted', () => {
    // Arrange: 1 unread
    const singularProps = createProps({ unreadCount: 1 });
    const page = NotificationsPanelViewPageObject.render(singularProps);

    // Assert: Singular borderless badge + active button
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

    // Act: Rerender with plural unread count (3)
    page.rerender(createProps({ unreadCount: 3 }));
    expect(
      page.getByText(
        esCR.history.notifications.unreadCountBadge.replace(
          HISTORY_TEMPLATE_TOKENS.COUNT,
          '3',
        ),
      ),
    ).toBeTruthy();

    // Act: Rerender with unreadCount = 0
    const zeroProps = createProps({ unreadCount: 0 });
    page.rerender(zeroProps);

    // Assert: Badge hidden & button disabled at DESIGN.md 40% opacity
    expect(page.queryUnreadBadge()).toBeNull();
    expect(page.isMarkAllReadDisabled()).toBe(true);
    expect(page.getMarkAllReadAccessibilityState()).toEqual({ disabled: true });
    expect(page.getMarkAllReadButtonClasses()).toContain(
      NOTIFICATIONS_PANEL_STYLES.MARK_ALL_READ_BUTTON_DISABLED,
    );
    expect(page.getMarkAllReadButtonClasses()).toContain('opacity-40');
    page.pressMarkAllRead();
    expect(zeroProps.onMarkAllRead).not.toHaveBeenCalled();

    // Act: Negative and NaN unreadCount clamp safely to 0 without leaking negative text
    const negativeProps = createProps({ unreadCount: -3 });
    page.rerender(negativeProps);
    expect(page.queryUnreadBadge()).toBeNull();
    expect(page.isMarkAllReadDisabled()).toBe(true);
    expect(page.getMarkAllReadButtonClasses()).toContain('opacity-40');

    page.rerender(createProps({ unreadCount: Number.NaN }));
    expect(page.queryUnreadBadge()).toBeNull();
    expect(page.isMarkAllReadDisabled()).toBe(true);

    // Act: Omitted onMarkAllRead even when unreadCount > 0
    page.rerender(
      createProps({ onMarkAllRead: undefined, unreadCount: 2 }),
    );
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

    // Assert: Full accessibility label & role on rows
    expect(page.getNotificationRowAccessibilityRole('rejected-1')).toBe(
      'button',
    );
    expect(page.getNotificationRowAccessibilityLabel('rejected-1')).toContain(
      esCR.history.notifications.unreadStateLabel,
    );
    expect(page.getNotificationRowAccessibilityLabel('approved-1')).toContain(
      esCR.history.notifications.readStateLabel,
    );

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

    // Act: Render unknown runtime status & verify __DEV__ diagnostic fallback + once-per-status emission
    page.rerender(
      createProps({
        notifications: [
          createNotificationFixture({
            id: 'unknown-status-1',
            status: 'UnexpectedStatus' as DossierNotificationStatus,
          }),
        ],
        unreadCount: 1,
      }),
    );

    expect(page.getNotificationIconBadgeClasses('unknown-status-1')).toContain(
      'bg-status-rejected-bg',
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
            id: 'unknown-status-1',
            status: 'UnexpectedStatus' as DossierNotificationStatus,
          }),
        ],
        unreadCount: 2,
      }),
    );
    expect(warnSpy).toHaveBeenCalledTimes(1);

    // Runtime nullish/blank title, description & relativeTime fall back safely without leaking "undefined"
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
        unreadCount: 1,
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
