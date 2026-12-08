import { fireEvent, render, type RenderResult } from '@testing-library/react-native';
import React from 'react';
import { Modal, StyleSheet, Text, type AccessibilityState } from 'react-native';
import type { ReactTestInstance } from 'react-test-renderer';
import { esCR } from '@/shared/i18n';
import {
  buildNotificationItemTestId,
  HISTORY_INTERNAL_STRINGS,
  NOTIFICATIONS_PANEL_TEST_IDS,
} from '../../constants';
import type {
  NotificationsPanelViewProps,
  NotificationsPanelViewTestIds,
} from '../../types';
import { NotificationsPanelView } from '../NotificationsPanelView';

const resolvePanelTestIds = (
  props: NotificationsPanelViewProps,
): Required<NotificationsPanelViewTestIds> => ({
  backdrop: props.testIds?.backdrop ?? NOTIFICATIONS_PANEL_TEST_IDS.BACKDROP,
  closeButton:
    props.testIds?.closeButton ?? NOTIFICATIONS_PANEL_TEST_IDS.CLOSE_BUTTON,
  emptyState:
    props.testIds?.emptyState ?? NOTIFICATIONS_PANEL_TEST_IDS.EMPTY_STATE,
  itemPrefix:
    props.testIds?.itemPrefix ?? NOTIFICATIONS_PANEL_TEST_IDS.ITEM_PREFIX,
  list: props.testIds?.list ?? NOTIFICATIONS_PANEL_TEST_IDS.LIST,
  markAllReadButton:
    props.testIds?.markAllReadButton ??
    NOTIFICATIONS_PANEL_TEST_IDS.MARK_ALL_READ_BUTTON,
  panel: props.testIds?.panel ?? props.testID ?? NOTIFICATIONS_PANEL_TEST_IDS.PANEL,
  unreadBadge:
    props.testIds?.unreadBadge ?? NOTIFICATIONS_PANEL_TEST_IDS.UNREAD_BADGE,
  unreadDotPrefix:
    props.testIds?.unreadDotPrefix ??
    NOTIFICATIONS_PANEL_TEST_IDS.UNREAD_DOT_PREFIX,
});

export interface DecorativeIconInspection {
  accessible: unknown;
  color: unknown;
  iconName: unknown;
  importantForAccessibility: unknown;
}

export interface TextEllipsisInspection {
  ellipsizeMode: unknown;
  numberOfLines: unknown;
}

export class NotificationsPanelViewPageObject {
  private readonly screen: RenderResult;
  private resolvedTestIds: Required<NotificationsPanelViewTestIds>;

  public constructor(
    screen: RenderResult,
    resolvedTestIds: Required<NotificationsPanelViewTestIds>,
  ) {
    this.screen = screen;
    this.resolvedTestIds = resolvedTestIds;
  }

  public static render = (
    props: NotificationsPanelViewProps,
  ): NotificationsPanelViewPageObject => {
    const resolvedTestIds = resolvePanelTestIds(props);
    const rendered = render(
      React.createElement(NotificationsPanelView, props),
    );

    return new NotificationsPanelViewPageObject(rendered, resolvedTestIds);
  };

  public rerender = (props: NotificationsPanelViewProps): this => {
    this.resolvedTestIds = resolvePanelTestIds(props);
    this.screen.rerender(React.createElement(NotificationsPanelView, props));
    return this;
  };

  public get backdrop(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.backdrop);
  }

  public get panel(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.panel);
  }

  public get unreadBadge(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.unreadBadge);
  }

  public get markAllReadButton(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.markAllReadButton);
  }

  public get list(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.list);
  }

  public get emptyState(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.emptyState);
  }

  public get closeButton(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.closeButton);
  }

  public queryBackdrop = (): ReactTestInstance | null =>
    this.screen.queryByTestId(this.resolvedTestIds.backdrop);

  public queryPanel = (): ReactTestInstance | null =>
    this.screen.queryByTestId(this.resolvedTestIds.panel);

  public queryUnreadBadge = (): ReactTestInstance | null =>
    this.screen.queryByTestId(this.resolvedTestIds.unreadBadge);

  public queryEmptyState = (): ReactTestInstance | null =>
    this.screen.queryByTestId(this.resolvedTestIds.emptyState);

  public getNotificationRow = (notificationId: string): ReactTestInstance =>
    this.screen.getByTestId(
      buildNotificationItemTestId(
        this.resolvedTestIds.itemPrefix,
        notificationId,
      ),
    );

  public queryUnreadDot = (
    notificationId: string,
  ): ReactTestInstance | null =>
    this.screen.queryByTestId(
      buildNotificationItemTestId(
        this.resolvedTestIds.unreadDotPrefix,
        notificationId,
      ),
    );

  public getRenderedUnreadDotCount = (): number => {
    const normalizedPrefix = buildNotificationItemTestId(
      this.resolvedTestIds.unreadDotPrefix,
      HISTORY_INTERNAL_STRINGS.EMPTY,
    );

    return this.panel.findAll(
      (node) =>
        typeof node.props?.testID === 'string' &&
        node.props.testID.startsWith(normalizedPrefix),
    ).length;
  };

  public hasElementWithTestId = (testId: string): boolean =>
    this.screen.queryByTestId(testId) !== null;

  public getByText = (text: string): ReactTestInstance =>
    this.screen.getByText(text);

  public queryByText = (text: string): ReactTestInstance | null =>
    this.screen.queryByText(text);

  public pressBackdrop = (): this => {
    fireEvent.press(this.backdrop);
    return this;
  };

  public pressPanelContainer = (): this => {
    fireEvent.press(this.panel);
    return this;
  };

  public pressMarkAllRead = (): this => {
    fireEvent.press(this.markAllReadButton);
    return this;
  };

  public pressNotification = (notificationId: string): this => {
    fireEvent.press(this.getNotificationRow(notificationId));
    return this;
  };

  public pressClose = (): this => {
    fireEvent.press(this.closeButton);
    return this;
  };

  public triggerModalRequestClose = (): this => {
    let cursor: ReactTestInstance | null = this.backdrop.parent;

    while (cursor) {
      if (
        cursor.type === Modal ||
        typeof cursor.props?.onRequestClose === 'function'
      ) {
        const onRequestClose = cursor.props.onRequestClose as
          | (() => void)
          | undefined;
        onRequestClose?.();
        return this;
      }
      cursor = cursor.parent;
    }

    throw new Error('Expected Modal ancestor with onRequestClose handler.');
  };

  public getBackdropAccessibilityLabel = (): string | undefined =>
    this.backdrop.props.accessibilityLabel as string | undefined;

  public getBackdropAccessibilityRole = (): string | undefined =>
    this.backdrop.props.accessibilityRole as string | undefined;

  private findDirectPanelChildContaining = (
    node: ReactTestInstance | null,
  ): ReactTestInstance | null => {
    let cursor: ReactTestInstance | null = node;

    while (cursor && cursor.parent) {
      if (cursor.parent === this.panel) {
        return cursor;
      }
      cursor = cursor.parent;
    }

    return null;
  };

  public getPanelContainerClasses = (): string =>
    String(this.panel.props.className ?? HISTORY_INTERNAL_STRINGS.EMPTY);

  public getHeaderTitleAccessibilityRole = (
    expectedTitle: string,
  ): string | undefined =>
    this.getByText(expectedTitle).props.accessibilityRole as string | undefined;

  public getHeaderTitleClasses = (expectedTitle: string): string =>
    String(
      this.getByText(expectedTitle).props.className ??
        HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public getHeaderRowClasses = (): string => {
    const headerTitleNode = this.screen.queryByText(
      esCR.history.notifications.title,
    );
    const headerRow = this.findDirectPanelChildContaining(headerTitleNode);
    return String(headerRow?.props?.className ?? HISTORY_INTERNAL_STRINGS.EMPTY);
  };

  public getFooterRowClasses = (): string => {
    const footerRow = this.findDirectPanelChildContaining(this.closeButton);
    return String(footerRow?.props?.className ?? HISTORY_INTERNAL_STRINGS.EMPTY);
  };

  public getListClasses = (): string =>
    String(this.list.props.className ?? HISTORY_INTERNAL_STRINGS.EMPTY);

  public getListResolvedStyle = (): Record<string, unknown> =>
    (StyleSheet.flatten(this.list.props.style) as
      | Record<string, unknown>
      | undefined) ?? {};

  public getUnreadBadgeClasses = (): string =>
    String(this.unreadBadge.props.className ?? HISTORY_INTERNAL_STRINGS.EMPTY);

  public getPanelAccessibilityViewIsModal = (): boolean => {
    let cursor: ReactTestInstance | null = this.panel;

    while (cursor && cursor.type !== Modal) {
      if (cursor.props?.accessibilityViewIsModal === true) {
        return true;
      }
      cursor = cursor.parent;
    }

    return false;
  };

  public getIsPanelNestedInsideBackdrop = (): boolean => {
    let cursor: ReactTestInstance | null = this.panel.parent;

    while (cursor) {
      if (cursor === this.backdrop || cursor.props?.testID === this.resolvedTestIds.backdrop) {
        return true;
      }
      cursor = cursor.parent;
    }

    return false;
  };

  public isMarkAllReadDisabled = (): boolean =>
    Boolean(
      this.markAllReadButton.props.disabled ??
        this.getMarkAllReadAccessibilityState()?.disabled,
    );

  public getMarkAllReadAccessibilityState = ():
    | AccessibilityState
    | undefined =>
    this.markAllReadButton.props.accessibilityState as
      | AccessibilityState
      | undefined;

  public getMarkAllReadAccessibilityLabel = (): string | undefined =>
    this.markAllReadButton.props.accessibilityLabel as string | undefined;

  public getMarkAllReadAccessibilityRole = (): string | undefined =>
    this.markAllReadButton.props.accessibilityRole as string | undefined;

  public getMarkAllReadButtonClasses = (): string =>
    String(
      this.markAllReadButton.props.className ?? HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public getCloseButtonAccessibilityLabel = (): string | undefined =>
    this.closeButton.props.accessibilityLabel as string | undefined;

  public getCloseButtonAccessibilityRole = (): string | undefined =>
    this.closeButton.props.accessibilityRole as string | undefined;

  public getCloseButtonClasses = (): string =>
    String(this.closeButton.props.className ?? HISTORY_INTERNAL_STRINGS.EMPTY);

  public getNotificationRowClasses = (notificationId: string): string =>
    String(
      this.getNotificationRow(notificationId).props.className ??
        HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public getNotificationRowAccessibilityLabel = (
    notificationId: string,
  ): string | undefined =>
    this.getNotificationRow(notificationId).props.accessibilityLabel as
      | string
      | undefined;

  public getNotificationRowAccessibilityHint = (
    notificationId: string,
  ): string | undefined =>
    this.getNotificationRow(notificationId).props.accessibilityHint as
      | string
      | undefined;

  public getNotificationRowAccessibilityRole = (
    notificationId: string,
  ): string | undefined =>
    this.getNotificationRow(notificationId).props.accessibilityRole as
      | string
      | undefined;

  public getNotificationRowAccessibilityState = (
    notificationId: string,
  ): AccessibilityState | undefined =>
    this.getNotificationRow(notificationId).props.accessibilityState as
      | AccessibilityState
      | undefined;

  public getNotificationTitleClasses = (
    notificationId: string,
    expectedTitle: string,
  ): string => {
    const titleNode = this.getNotificationRow(notificationId).findAll(
      (node) => node.type === Text && node.props?.children === expectedTitle,
    )[0];

    return String(titleNode?.props?.className ?? HISTORY_INTERNAL_STRINGS.EMPTY);
  };

  public getNotificationIconBadgeClasses = (notificationId: string): string => {
    const iconBadgeNode = this.getNotificationRow(notificationId).findAll(
      (node) =>
        typeof node.props?.className === 'string' &&
        node.props.className.includes('rounded-full'),
    )[0];

    return String(
      iconBadgeNode?.props.className ?? HISTORY_INTERNAL_STRINGS.EMPTY,
    );
  };

  public getNotificationContentClasses = (
    notificationId: string,
    expectedDescription: string,
  ): string => {
    const row = this.getNotificationRow(notificationId);
    const descriptionNode = row.findAll(
      (node) =>
        node.type === Text && node.props?.children === expectedDescription,
    )[0];
    const descriptionClassName = String(
      descriptionNode?.props?.className ?? HISTORY_INTERNAL_STRINGS.EMPTY,
    );
    let cursor = descriptionNode?.parent ?? null;

    while (cursor && cursor !== row) {
      const className = cursor.props?.className;
      if (typeof className === 'string' && className !== descriptionClassName) {
        return className;
      }
      cursor = cursor.parent;
    }

    return HISTORY_INTERNAL_STRINGS.EMPTY;
  };

  public getNotificationTextEllipsis = (
    notificationId: string,
    expectedText: string,
  ): TextEllipsisInspection => {
    const textNode = this.getNotificationRow(notificationId).findAll(
      (node) => node.type === Text && node.props?.children === expectedText,
    )[0];

    return {
      ellipsizeMode: textNode?.props?.ellipsizeMode,
      numberOfLines: textNode?.props?.numberOfLines,
    };
  };

  public getDecorativeIconAccessibilityProps = (
    scope: 'panel' | 'empty' | string = 'panel',
  ): DecorativeIconInspection[] => {
    const targetNode =
      scope === 'panel'
        ? this.panel
        : scope === 'empty'
          ? this.emptyState
          : this.getNotificationRow(scope);

    return targetNode
      .findAll(
        (node) =>
          typeof node.type === 'string' &&
          typeof node.props?.size === 'number' &&
          typeof node.props?.iconName === 'string',
      )
      .map((iconNode) => ({
        accessible: iconNode.props.accessible,
        color: iconNode.props.color,
        iconName: iconNode.props.iconName,
        importantForAccessibility: iconNode.props.importantForAccessibility,
      }));
  };

  public getRenderedTexts = (): string[] =>
    this.panel
      .findAll((node) => node.type === Text)
      .flatMap((textNode) => {
        const children: unknown = textNode.props.children;
        if (typeof children === 'string') {
          return [children];
        }
        if (Array.isArray(children)) {
          return children.filter(
            (child): child is string => typeof child === 'string',
          );
        }
        return [];
      });
}
