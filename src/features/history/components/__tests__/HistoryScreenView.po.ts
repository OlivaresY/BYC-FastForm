import {
  act,
  fireEvent,
  render,
  waitFor,
  type RenderResult,
} from '@testing-library/react-native';
import React from 'react';
import { Text, type AccessibilityState } from 'react-native';
import Svg from 'react-native-svg';
import type { ReactTestInstance } from 'react-test-renderer';
import {
  buildHistoryScreenItemTestId,
  buildNotificationItemTestId,
  HISTORY_INTERNAL_STRINGS,
  HISTORY_SCREEN_TEST_IDS,
  HISTORY_TEST_IDS,
  NOTIFICATIONS_PANEL_TEST_IDS,
} from '../../constants';
import type {
  HistoryScreenViewProps,
  HistoryScreenViewTestIds,
  HistoryStatusFilter,
} from '../../types';
import { HistoryScreenView } from '../HistoryScreenView';

export type HistoryScreenInteractiveTarget =
  | { dossierId: string; kind: 'cardQuickPrint' | 'cardRetry' | 'cardViewDossier' }
  | { filter: HistoryStatusFilter; kind: 'filterPill' }
  | { kind: 'bell' }
  | { kind: 'clearSearch' }
  | { kind: 'quickPrintDismiss' }
  | { kind: 'retry' };

export interface DecorativeVectorA11yProps {
  accessible: unknown;
  importantForAccessibility: unknown;
}

const resolveScreenTestIds = (
  props: HistoryScreenViewProps,
): Required<HistoryScreenViewTestIds> => ({
  agencySubtitle:
    props.testIds?.agencySubtitle ?? HISTORY_SCREEN_TEST_IDS.AGENCY_SUBTITLE,
  brandBadge: props.testIds?.brandBadge ?? HISTORY_SCREEN_TEST_IDS.BRAND_BADGE,
  clearSearchButton:
    props.testIds?.clearSearchButton ??
    HISTORY_SCREEN_TEST_IDS.CLEAR_SEARCH_BUTTON,
  dossierList:
    props.testIds?.dossierList ?? HISTORY_SCREEN_TEST_IDS.DOSSIER_LIST,
  emptyState: props.testIds?.emptyState ?? HISTORY_SCREEN_TEST_IDS.EMPTY_STATE,
  errorBanner:
    props.testIds?.errorBanner ?? HISTORY_SCREEN_TEST_IDS.ERROR_BANNER,
  errorRetryButton:
    props.testIds?.errorRetryButton ??
    HISTORY_SCREEN_TEST_IDS.ERROR_RETRY_BUTTON,
  filterList: props.testIds?.filterList ?? HISTORY_SCREEN_TEST_IDS.FILTER_LIST,
  filterPillPrefix:
    props.testIds?.filterPillPrefix ??
    HISTORY_SCREEN_TEST_IDS.FILTER_PILL_PREFIX,
  header: props.testIds?.header ?? HISTORY_SCREEN_TEST_IDS.HEADER,
  loadingIndicator:
    props.testIds?.loadingIndicator ??
    HISTORY_SCREEN_TEST_IDS.LOADING_INDICATOR,
  loadingMoreIndicator:
    props.testIds?.loadingMoreIndicator ??
    HISTORY_SCREEN_TEST_IDS.LOADING_MORE_INDICATOR,
  notificationBellButton:
    props.testIds?.notificationBellButton ??
    HISTORY_SCREEN_TEST_IDS.NOTIFICATION_BELL_BUTTON,
  notificationBellUnreadDot:
    props.testIds?.notificationBellUnreadDot ??
    HISTORY_SCREEN_TEST_IDS.NOTIFICATION_BELL_UNREAD_DOT,
  notificationsPanel:
    props.testIds?.notificationsPanel ??
    HISTORY_SCREEN_TEST_IDS.NOTIFICATIONS_PANEL,
  quickPrintErrorBanner:
    props.testIds?.quickPrintErrorBanner ??
    HISTORY_SCREEN_TEST_IDS.QUICK_PRINT_ERROR_BANNER,
  quickPrintErrorDismissButton:
    props.testIds?.quickPrintErrorDismissButton ??
    HISTORY_SCREEN_TEST_IDS.QUICK_PRINT_ERROR_DISMISS_BUTTON,
  root: props.testIds?.root ?? props.testID ?? HISTORY_SCREEN_TEST_IDS.ROOT,
  screenTitle:
    props.testIds?.screenTitle ?? HISTORY_SCREEN_TEST_IDS.SCREEN_TITLE,
  searchInput:
    props.testIds?.searchInput ?? HISTORY_SCREEN_TEST_IDS.SEARCH_INPUT,
});

export class HistoryScreenViewPageObject {
  private readonly screen: RenderResult;
  private resolvedTestIds: Required<HistoryScreenViewTestIds>;

  public constructor(
    screen: RenderResult,
    resolvedTestIds: Required<HistoryScreenViewTestIds>,
  ) {
    this.screen = screen;
    this.resolvedTestIds = resolvedTestIds;
  }

  public static render = (
    props: HistoryScreenViewProps = {},
  ): HistoryScreenViewPageObject => {
    const resolvedTestIds = resolveScreenTestIds(props);
    const rendered = render(React.createElement(HistoryScreenView, props));

    return new HistoryScreenViewPageObject(rendered, resolvedTestIds);
  };

  public rerender = (props: HistoryScreenViewProps = {}): this => {
    this.resolvedTestIds = resolveScreenTestIds(props);
    this.screen.rerender(React.createElement(HistoryScreenView, props));
    return this;
  };

  public unmount = (): void => {
    this.screen.unmount();
  };

  public waitFor = async (assertion: () => void): Promise<void> => {
    await waitFor(assertion);
  };

  public settle = async (
    operation?: () => void | Promise<void>,
  ): Promise<void> => {
    await act(async () => {
      await operation?.();
    });
  };

  private readDirectStringChildren = (node: ReactTestInstance): string => {
    const children: unknown = node.props?.children;
    if (typeof children === 'string') {
      return children;
    }

    if (Array.isArray(children)) {
      return children
        .filter((part): part is string => typeof part === 'string')
        .join(HISTORY_INTERNAL_STRINGS.EMPTY);
    }

    return HISTORY_INTERNAL_STRINGS.EMPTY;
  };

  private extractTextFromNode = (
    node: ReactTestInstance | null | undefined,
  ): string => {
    if (!node) {
      return HISTORY_INTERNAL_STRINGS.EMPTY;
    }

    const directText = this.readDirectStringChildren(node);
    if (directText.length > 0) {
      return directText;
    }

    return node
      .findAll((candidate) => candidate !== node && candidate.type === Text)
      .map((textNode) => this.readDirectStringChildren(textNode))
      .filter((segment) => segment.length > 0)
      .join(HISTORY_INTERNAL_STRINGS.SPACE);
  };

  private getFilterPillTestId = (filter: HistoryStatusFilter): string =>
    buildHistoryScreenItemTestId(this.resolvedTestIds.filterPillPrefix, filter);

  private getCardRootTestId = (dossierId: string): string =>
    buildHistoryScreenItemTestId(HISTORY_TEST_IDS.CARD_PREFIX, dossierId);

  private getCardQuickPrintTestId = (dossierId: string): string =>
    buildHistoryScreenItemTestId(
      HISTORY_TEST_IDS.CARD_PRINT_BUTTON_PREFIX,
      dossierId,
    );

  private getCardRetryTestId = (dossierId: string): string =>
    buildHistoryScreenItemTestId(
      HISTORY_TEST_IDS.CARD_RETRY_BUTTON_PREFIX,
      dossierId,
    );

  private getCardViewDossierTestId = (dossierId: string): string =>
    buildHistoryScreenItemTestId(
      HISTORY_TEST_IDS.CARD_VIEW_BUTTON_PREFIX,
      dossierId,
    );

  private getInteractiveTargetNode = (
    target: HistoryScreenInteractiveTarget,
  ): ReactTestInstance | null => {
    switch (target.kind) {
      case 'bell':
        return this.screen.queryByTestId(
          this.resolvedTestIds.notificationBellButton,
        );
      case 'clearSearch':
        return this.screen.queryByTestId(
          this.resolvedTestIds.clearSearchButton,
        );
      case 'filterPill':
        return this.screen.queryByTestId(
          this.getFilterPillTestId(target.filter),
        );
      case 'quickPrintDismiss':
        return this.screen.queryByTestId(
          this.resolvedTestIds.quickPrintErrorDismissButton,
        );
      case 'retry':
        return this.screen.queryByTestId(this.resolvedTestIds.errorRetryButton);
      case 'cardQuickPrint':
        return this.screen.queryByTestId(
          this.getCardQuickPrintTestId(target.dossierId),
        );
      case 'cardRetry':
        return this.screen.queryByTestId(
          this.getCardRetryTestId(target.dossierId),
        );
      case 'cardViewDossier':
        return this.screen.queryByTestId(
          this.getCardViewDossierTestId(target.dossierId),
        );
    }
  };

  // Header queries & actions
  public getBrandBadgeText = (): string =>
    this.extractTextFromNode(
      this.screen.queryByTestId(this.resolvedTestIds.brandBadge),
    );

  public getBrandBadgeClasses = (): string =>
    String(
      this.screen.getByTestId(this.resolvedTestIds.brandBadge).props
        .className ?? HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public getScreenTitleText = (): string =>
    this.extractTextFromNode(
      this.screen.queryByTestId(this.resolvedTestIds.screenTitle),
    );

  public getAgencySubtitleText = (): string =>
    this.extractTextFromNode(
      this.screen.queryByTestId(this.resolvedTestIds.agencySubtitle),
    );

  public isUnreadBellDotVisible = (): boolean =>
    this.screen.queryByTestId(this.resolvedTestIds.notificationBellUnreadDot) !==
    null;

  public getNotificationBellAccessibilityLabel = (): string | undefined =>
    this.screen.getByTestId(this.resolvedTestIds.notificationBellButton).props
      .accessibilityLabel as string | undefined;

  public pressNotificationBell = (): this => {
    fireEvent.press(
      this.screen.getByTestId(this.resolvedTestIds.notificationBellButton),
    );
    return this;
  };

  // Search & filter queries/actions
  public getSearchInputValue = (): string =>
    String(
      this.screen.getByTestId(this.resolvedTestIds.searchInput).props.value ??
        HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public getSearchPlaceholder = (): string | undefined =>
    this.screen.getByTestId(this.resolvedTestIds.searchInput).props
      .placeholder as string | undefined;

  public getSearchInputAccessibilityLabel = (): string | undefined =>
    this.screen.getByTestId(this.resolvedTestIds.searchInput).props
      .accessibilityLabel as string | undefined;

  public typeSearch = (query: string): this => {
    fireEvent.changeText(
      this.screen.getByTestId(this.resolvedTestIds.searchInput),
      query,
    );
    return this;
  };

  public isClearSearchVisible = (): boolean =>
    this.screen.queryByTestId(this.resolvedTestIds.clearSearchButton) !== null;

  public pressClearSearch = (): this => {
    fireEvent.press(
      this.screen.getByTestId(this.resolvedTestIds.clearSearchButton),
    );
    return this;
  };

  public pressFilter = (filter: HistoryStatusFilter): this => {
    fireEvent.press(this.screen.getByTestId(this.getFilterPillTestId(filter)));
    return this;
  };

  public isFilterSelected = (filter: HistoryStatusFilter): boolean => {
    const state = this.screen.getByTestId(this.getFilterPillTestId(filter))
      .props.accessibilityState as AccessibilityState | undefined;
    return state?.selected === true;
  };

  public getFilterLabel = (filter: HistoryStatusFilter): string =>
    this.extractTextFromNode(
      this.screen.queryByTestId(this.getFilterPillTestId(filter)),
    );

  public getFilterAccessibilityLabel = (
    filter: HistoryStatusFilter,
  ): string | undefined =>
    this.screen.getByTestId(this.getFilterPillTestId(filter)).props
      .accessibilityLabel as string | undefined;

  public getFilterPillClasses = (filter: HistoryStatusFilter): string =>
    String(
      this.screen.getByTestId(this.getFilterPillTestId(filter)).props
        .className ?? HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public getFilterScrollViewClasses = (): string =>
    String(
      this.screen.getByTestId(this.resolvedTestIds.filterList).props
        .className ?? HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public getFilterScrollContentClasses = (): string =>
    String(
      this.screen.getByTestId(this.resolvedTestIds.filterList).props
        .contentContainerClassName ?? HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  // List, state & banner queries/actions
  public isLoadingVisible = (): boolean =>
    this.screen.queryByTestId(this.resolvedTestIds.loadingIndicator) !== null;

  public isLoadingMoreVisible = (): boolean =>
    this.screen.queryByTestId(this.resolvedTestIds.loadingMoreIndicator) !==
    null;

  public isErrorBannerVisible = (): boolean =>
    this.screen.queryByTestId(this.resolvedTestIds.errorBanner) !== null;

  public getErrorBannerText = (): string =>
    this.extractTextFromNode(
      this.screen.queryByTestId(this.resolvedTestIds.errorBanner),
    );

  public isRetryButtonVisible = (): boolean =>
    this.screen.queryByTestId(this.resolvedTestIds.errorRetryButton) !== null;

  public pressRetry = (): this => {
    fireEvent.press(
      this.screen.getByTestId(this.resolvedTestIds.errorRetryButton),
    );
    return this;
  };

  public isQuickPrintErrorBannerVisible = (): boolean =>
    this.screen.queryByTestId(this.resolvedTestIds.quickPrintErrorBanner) !==
    null;

  public getQuickPrintErrorText = (): string =>
    this.extractTextFromNode(
      this.screen.queryByTestId(this.resolvedTestIds.quickPrintErrorBanner),
    );

  public pressDismissQuickPrintError = (): this => {
    fireEvent.press(
      this.screen.getByTestId(
        this.resolvedTestIds.quickPrintErrorDismissButton,
      ),
    );
    return this;
  };

  public isEmptyStateVisible = (): boolean =>
    this.screen.queryByTestId(this.resolvedTestIds.emptyState) !== null;

  public getEmptyStateText = (): string =>
    this.extractTextFromNode(
      this.screen.queryByTestId(this.resolvedTestIds.emptyState),
    );

  public hasText = (text: string): boolean =>
    this.screen.queryByText(text) !== null;

  public isCardVisible = (dossierId: string): boolean =>
    this.screen.queryByTestId(this.getCardRootTestId(dossierId)) !== null;

  public getCardRenderedText = (dossierId: string): string =>
    this.extractTextFromNode(
      this.screen.queryByTestId(this.getCardRootTestId(dossierId)),
    );

  public isCardQuickPrintDisabled = (dossierId: string): boolean => {
    const button = this.screen.getByTestId(
      this.getCardQuickPrintTestId(dossierId),
    );
    const a11yState = button.props.accessibilityState as
      | AccessibilityState
      | undefined;
    return Boolean(button.props.disabled ?? a11yState?.disabled);
  };

  public pressViewDossier = (dossierId: string): this => {
    fireEvent.press(
      this.screen.getByTestId(this.getCardViewDossierTestId(dossierId)),
    );
    return this;
  };

  public pressQuickPrint = (dossierId: string): this => {
    fireEvent.press(
      this.screen.getByTestId(this.getCardQuickPrintTestId(dossierId)),
    );
    return this;
  };

  public pressRetryDossier = (dossierId: string): this => {
    fireEvent.press(
      this.screen.getByTestId(this.getCardRetryTestId(dossierId)),
    );
    return this;
  };

  public triggerPullToRefresh = async (): Promise<void> => {
    const listNode = this.screen.getByTestId(this.resolvedTestIds.dossierList);
    const refreshControlElement = listNode.props.refreshControl as
      | { props?: { onRefresh?: () => void } }
      | undefined;

    await act(async () => {
      refreshControlElement?.props?.onRefresh?.();
    });
  };

  public triggerEndReached = async (): Promise<void> => {
    const listNode = this.screen.getByTestId(this.resolvedTestIds.dossierList);
    const onEndReached = listNode.props.onEndReached as
      | (() => void)
      | undefined;

    await act(async () => {
      onEndReached?.();
    });
  };

  // Integrated NotificationsPanelView queries & actions
  public isNotificationsPanelVisible = (): boolean =>
    this.screen.queryByTestId(this.resolvedTestIds.notificationsPanel) !== null;

  public getNotificationsUnreadBadgeText = (): string =>
    this.extractTextFromNode(
      this.screen.queryByTestId(NOTIFICATIONS_PANEL_TEST_IDS.UNREAD_BADGE),
    );

  public isNotificationRowUnreadDotVisible = (
    notificationId: string,
  ): boolean =>
    this.screen.queryByTestId(
      buildNotificationItemTestId(
        NOTIFICATIONS_PANEL_TEST_IDS.UNREAD_DOT_PREFIX,
        notificationId,
      ),
    ) !== null;

  public pressNotificationItem = (notificationId: string): this => {
    fireEvent.press(
      this.screen.getByTestId(
        buildNotificationItemTestId(
          NOTIFICATIONS_PANEL_TEST_IDS.ITEM_PREFIX,
          notificationId,
        ),
      ),
    );
    return this;
  };

  public isMarkAllReadDisabled = (): boolean => {
    const button = this.screen.getByTestId(
      NOTIFICATIONS_PANEL_TEST_IDS.MARK_ALL_READ_BUTTON,
    );
    const a11yState = button.props.accessibilityState as
      | AccessibilityState
      | undefined;
    return Boolean(button.props.disabled ?? a11yState?.disabled);
  };

  public pressMarkAllRead = (): this => {
    fireEvent.press(
      this.screen.getByTestId(
        NOTIFICATIONS_PANEL_TEST_IDS.MARK_ALL_READ_BUTTON,
      ),
    );
    return this;
  };

  public pressCloseNotifications = (): this => {
    fireEvent.press(
      this.screen.getByTestId(NOTIFICATIONS_PANEL_TEST_IDS.CLOSE_BUTTON),
    );
    return this;
  };

  // Accessibility & touch-target inspection helpers
  public isTargetAccessible = (
    target: HistoryScreenInteractiveTarget,
  ): boolean => this.getInteractiveTargetNode(target)?.props.accessible === true;

  public getTargetClasses = (target: HistoryScreenInteractiveTarget): string =>
    String(
      this.getInteractiveTargetNode(target)?.props.className ??
        HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public getTargetAccessibilityRole = (
    target: HistoryScreenInteractiveTarget,
  ): string | undefined =>
    this.getInteractiveTargetNode(target)?.props.accessibilityRole as
      | string
      | undefined;

  public getRenderedTexts = (): string[] => {
    const rootNode = this.screen.getByTestId(this.resolvedTestIds.root);
    return rootNode
      .findAll((node) => node.type === Text)
      .map((textNode) => this.extractTextFromNode(textNode))
      .filter((value) => value.length > 0);
  };

  public getAllDecorativeVectorAccessibilityProps =
    (): DecorativeVectorA11yProps[] => {
      const rootNode = this.screen.getByTestId(this.resolvedTestIds.root);
      const lucideNodes = rootNode
        .findAll(
          (node) =>
            typeof node.props?.iconName === 'string' &&
            typeof node.props?.size === 'number',
        )
        .map((iconNode) => ({
          accessible: iconNode.props.accessible,
          importantForAccessibility: iconNode.props.importantForAccessibility,
        }));

      const svgNodes = rootNode
        .findAll((node) => node.type === Svg)
        .map((svgNode) => ({
          accessible: svgNode.props.accessible,
          importantForAccessibility: svgNode.props.importantForAccessibility,
        }));

      return [...lucideNodes, ...svgNodes];
    };
}
