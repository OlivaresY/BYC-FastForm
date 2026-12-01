import { BellOff, CheckCircle, XCircle } from 'lucide-react-native';
import React, { useCallback, useEffect } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { esCR } from '@/shared/i18n';
import {
  APPLICATION_STATUS_VALUES,
  buildNotificationItemTestId,
  HISTORY_TEMPLATE_TOKENS,
  NOTIFICATIONS_PANEL_COLORS,
  NOTIFICATIONS_PANEL_DIMENSIONS,
  NOTIFICATIONS_PANEL_INTERNAL_STRINGS,
  NOTIFICATIONS_PANEL_STATUS_STYLES,
  NOTIFICATIONS_PANEL_STYLES,
  NOTIFICATIONS_PANEL_TEMPLATE_TOKENS,
  NOTIFICATIONS_PANEL_TEST_IDS,
} from '../constants';
import type {
  DossierNotificationItem,
  DossierNotificationStatus,
  NotificationsPanelViewProps,
} from '../types';

const panelStyles = StyleSheet.create({
  backdrop: {
    backgroundColor: NOTIFICATIONS_PANEL_COLORS.BACKDROP_OVERLAY,
  },
  cardShadow: {
    elevation: NOTIFICATIONS_PANEL_DIMENSIONS.SHADOW_ELEVATION_DP,
    shadowColor: NOTIFICATIONS_PANEL_COLORS.SHADOW,
    shadowOffset: {
      height: NOTIFICATIONS_PANEL_DIMENSIONS.SHADOW_OFFSET_Y_PX,
      width: 0,
    },
    shadowOpacity: NOTIFICATIONS_PANEL_DIMENSIONS.SHADOW_OPACITY_RATIO,
    shadowRadius: NOTIFICATIONS_PANEL_DIMENSIONS.SHADOW_RADIUS_PX,
  },
});

const resolveDisplayText = (value: unknown, fallback: string): string =>
  typeof value === 'string' && value.trim().length > 0 ? value : fallback;

const formatUnreadBadgeLabel = (unreadCount: number): string => {
  if (unreadCount === NOTIFICATIONS_PANEL_DIMENSIONS.UNREAD_SINGULAR_COUNT) {
    return esCR.history.notifications.unreadCountSingular;
  }

  return esCR.history.notifications.unreadCountBadge.replace(
    HISTORY_TEMPLATE_TOKENS.COUNT,
    String(unreadCount),
  );
};

const formatNotificationA11yLabel = (
  stateLabel: string,
  title: string,
  description: string,
  relativeTime: string,
): string =>
  esCR.history.notifications.itemA11yTemplate
    .replace(NOTIFICATIONS_PANEL_TEMPLATE_TOKENS.STATE, stateLabel)
    .replace(NOTIFICATIONS_PANEL_TEMPLATE_TOKENS.TITLE, title)
    .replace(NOTIFICATIONS_PANEL_TEMPLATE_TOKENS.DESCRIPTION, description)
    .replace(NOTIFICATIONS_PANEL_TEMPLATE_TOKENS.TIME, relativeTime);

const extractNotificationKey = (
  item: DossierNotificationItem,
  index: number,
): string => (typeof item.id === 'string' && item.id.length > 0 ? item.id : String(index));

interface NotificationRowProps {
  item: DossierNotificationItem;
  itemTestId: string;
  onPressNotification?: (notification: DossierNotificationItem) => void;
  unreadDotTestId: string;
}

const NotificationRow = ({
  item,
  itemTestId,
  onPressNotification,
  unreadDotTestId,
}: NotificationRowProps): React.JSX.Element => {
  const isKnownStatus =
    typeof item.status === 'string' &&
    Object.prototype.hasOwnProperty.call(
      NOTIFICATIONS_PANEL_STATUS_STYLES,
      item.status,
    );

  useEffect(() => {
    if (__DEV__ && !isKnownStatus) {
      console.warn(NOTIFICATIONS_PANEL_INTERNAL_STRINGS.LOG_UNKNOWN_STATUS, {
        notificationId: item.id,
        status: item.status,
      });
    }
  }, [isKnownStatus, item.id, item.status]);

  const resolvedStatus: DossierNotificationStatus = isKnownStatus
    ? item.status
    : APPLICATION_STATUS_VALUES.REJECTED;
  const statusStyle = NOTIFICATIONS_PANEL_STATUS_STYLES[resolvedStatus];
  const isApproved = resolvedStatus === APPLICATION_STATUS_VALUES.APPROVED;
  const isRead = Boolean(item.isRead);

  const fallbackTitle = isApproved
    ? esCR.history.notifications.approvedTitle
    : esCR.history.notifications.rejectedTitle;
  const titleText = resolveDisplayText(item.title, fallbackTitle);
  const descriptionText = resolveDisplayText(item.description, titleText);
  const relativeTimeText = resolveDisplayText(
    item.relativeTime,
    esCR.history.cards.dateFallback,
  );
  const stateLabel = isRead
    ? esCR.history.notifications.readStateLabel
    : esCR.history.notifications.unreadStateLabel;

  const accessibilityLabel = formatNotificationA11yLabel(
    stateLabel,
    titleText,
    descriptionText,
    relativeTimeText,
  );

  const handlePressRow = useCallback((): void => {
    onPressNotification?.(item);
  }, [item, onPressNotification]);

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole='button'
      className={`${NOTIFICATIONS_PANEL_STYLES.ITEM_ROW_BASE} ${
        isRead
          ? NOTIFICATIONS_PANEL_STYLES.ITEM_ROW_READ
          : NOTIFICATIONS_PANEL_STYLES.ITEM_ROW_UNREAD
      }`}
      onPress={handlePressRow}
      testID={itemTestId}
    >
      <View className={statusStyle.iconContainerClassName}>
        {isApproved ? (
          <CheckCircle
            accessible={false}
            color={statusStyle.iconColor}
            importantForAccessibility='no'
            size={NOTIFICATIONS_PANEL_DIMENSIONS.ITEM_ICON_SIZE_PX}
            strokeWidth={NOTIFICATIONS_PANEL_DIMENSIONS.STROKE_WIDTH_PX}
          />
        ) : (
          <XCircle
            accessible={false}
            color={statusStyle.iconColor}
            importantForAccessibility='no'
            size={NOTIFICATIONS_PANEL_DIMENSIONS.ITEM_ICON_SIZE_PX}
            strokeWidth={NOTIFICATIONS_PANEL_DIMENSIONS.STROKE_WIDTH_PX}
          />
        )}
      </View>

      <View className={NOTIFICATIONS_PANEL_STYLES.ITEM_CONTENT}>
        <View className={NOTIFICATIONS_PANEL_STYLES.ITEM_TITLE_ROW}>
          <Text
            className={NOTIFICATIONS_PANEL_STYLES.ITEM_TITLE}
            ellipsizeMode='tail'
            numberOfLines={1}
          >
            {titleText}
          </Text>
          {!isRead ? (
            <View
              className={NOTIFICATIONS_PANEL_STYLES.UNREAD_DOT}
              testID={unreadDotTestId}
            />
          ) : null}
        </View>

        <Text
          className={NOTIFICATIONS_PANEL_STYLES.ITEM_DESCRIPTION}
          ellipsizeMode='tail'
          numberOfLines={2}
        >
          {descriptionText}
        </Text>

        <Text
          className={NOTIFICATIONS_PANEL_STYLES.ITEM_TIMESTAMP}
          ellipsizeMode='tail'
          numberOfLines={1}
        >
          {relativeTimeText}
        </Text>
      </View>
    </Pressable>
  );
};

const NotificationsPanelViewComponent = ({
  isVisible,
  notifications,
  onClose,
  onMarkAllRead,
  onPressNotification,
  testID,
  testIds,
  unreadCount,
}: NotificationsPanelViewProps): React.JSX.Element => {
  const safeUnreadCount = Number.isFinite(unreadCount)
    ? Math.max(0, Math.floor(unreadCount))
    : 0;
  const hasUnread = safeUnreadCount > 0;
  const isMarkAllReadDisabled = !hasUnread || !onMarkAllRead;

  const backdropTestId =
    testIds?.backdrop ?? NOTIFICATIONS_PANEL_TEST_IDS.BACKDROP;
  const panelTestId =
    testIds?.panel ?? testID ?? NOTIFICATIONS_PANEL_TEST_IDS.PANEL;
  const unreadBadgeTestId =
    testIds?.unreadBadge ?? NOTIFICATIONS_PANEL_TEST_IDS.UNREAD_BADGE;
  const markAllReadTestId =
    testIds?.markAllReadButton ??
    NOTIFICATIONS_PANEL_TEST_IDS.MARK_ALL_READ_BUTTON;
  const listTestId = testIds?.list ?? NOTIFICATIONS_PANEL_TEST_IDS.LIST;
  const emptyStateTestId =
    testIds?.emptyState ?? NOTIFICATIONS_PANEL_TEST_IDS.EMPTY_STATE;
  const closeButtonTestId =
    testIds?.closeButton ?? NOTIFICATIONS_PANEL_TEST_IDS.CLOSE_BUTTON;
  const itemPrefix =
    testIds?.itemPrefix ?? NOTIFICATIONS_PANEL_TEST_IDS.ITEM_PREFIX;
  const unreadDotPrefix =
    testIds?.unreadDotPrefix ?? NOTIFICATIONS_PANEL_TEST_IDS.UNREAD_DOT_PREFIX;

  const handlePressBackdrop = useCallback((): void => {
    onClose();
  }, [onClose]);

  const handlePressMarkAllRead = useCallback((): void => {
    if (isMarkAllReadDisabled) {
      return;
    }

    onMarkAllRead?.();
  }, [isMarkAllReadDisabled, onMarkAllRead]);

  const handlePressClose = useCallback((): void => {
    onClose();
  }, [onClose]);

  const renderNotificationItem = useCallback(
    ({ item }: ListRenderItemInfo<DossierNotificationItem>): React.JSX.Element => (
      <NotificationRow
        item={item}
        itemTestId={buildNotificationItemTestId(itemPrefix, item.id)}
        onPressNotification={onPressNotification}
        unreadDotTestId={buildNotificationItemTestId(unreadDotPrefix, item.id)}
      />
    ),
    [itemPrefix, onPressNotification, unreadDotPrefix],
  );

  const renderEmptyState = useCallback(
    (): React.JSX.Element => (
      <View
        className={NOTIFICATIONS_PANEL_STYLES.EMPTY_CONTAINER}
        testID={emptyStateTestId}
      >
        <View className={NOTIFICATIONS_PANEL_STYLES.EMPTY_ICON_CIRCLE}>
          <BellOff
            accessible={false}
            color={NOTIFICATIONS_PANEL_COLORS.EMPTY_ICON}
            importantForAccessibility='no'
            size={NOTIFICATIONS_PANEL_DIMENSIONS.EMPTY_ICON_SIZE_PX}
            strokeWidth={NOTIFICATIONS_PANEL_DIMENSIONS.STROKE_WIDTH_PX}
          />
        </View>
        <Text
          className={NOTIFICATIONS_PANEL_STYLES.EMPTY_TITLE}
          ellipsizeMode='tail'
          numberOfLines={1}
        >
          {esCR.history.notifications.emptyTitle}
        </Text>
        <Text className={NOTIFICATIONS_PANEL_STYLES.EMPTY_MESSAGE}>
          {esCR.history.notifications.emptyMessage}
        </Text>
      </View>
    ),
    [emptyStateTestId],
  );

  return (
    <Modal
      animationType='fade'
      onRequestClose={handlePressClose}
      statusBarTranslucent
      transparent
      visible={isVisible}
    >
      <View
        accessibilityViewIsModal
        className={NOTIFICATIONS_PANEL_STYLES.OVERLAY_CONTAINER}
      >
        <Pressable
          accessibilityLabel={esCR.history.notifications.backdropA11y}
          accessibilityRole='button'
          className={NOTIFICATIONS_PANEL_STYLES.BACKDROP}
          onPress={handlePressBackdrop}
          style={panelStyles.backdrop}
          testID={backdropTestId}
        />

        <View
          className={NOTIFICATIONS_PANEL_STYLES.PANEL_CONTAINER}
          style={panelStyles.cardShadow}
          testID={panelTestId}
        >
          <View className={NOTIFICATIONS_PANEL_STYLES.HEADER_ROW}>
            <View className={NOTIFICATIONS_PANEL_STYLES.HEADER_LEFT}>
              <Text
                accessibilityRole='header'
                className={NOTIFICATIONS_PANEL_STYLES.HEADER_TITLE}
                ellipsizeMode='tail'
                numberOfLines={1}
              >
                {esCR.history.notifications.title}
              </Text>
              {hasUnread ? (
                <View
                  className={NOTIFICATIONS_PANEL_STYLES.UNREAD_BADGE_PILL}
                  testID={unreadBadgeTestId}
                >
                  <Text
                    className={NOTIFICATIONS_PANEL_STYLES.UNREAD_BADGE_TEXT}
                    ellipsizeMode='tail'
                    numberOfLines={1}
                  >
                    {formatUnreadBadgeLabel(safeUnreadCount)}
                  </Text>
                </View>
              ) : null}
            </View>

            <Pressable
              accessibilityLabel={esCR.history.notifications.markAllReadA11y}
              accessibilityRole='button'
              accessibilityState={{ disabled: isMarkAllReadDisabled }}
              className={
                isMarkAllReadDisabled
                  ? `${NOTIFICATIONS_PANEL_STYLES.MARK_ALL_READ_BUTTON} ${NOTIFICATIONS_PANEL_STYLES.MARK_ALL_READ_BUTTON_DISABLED}`
                  : NOTIFICATIONS_PANEL_STYLES.MARK_ALL_READ_BUTTON
              }
              disabled={isMarkAllReadDisabled}
              onPress={isMarkAllReadDisabled ? undefined : handlePressMarkAllRead}
              testID={markAllReadTestId}
            >
              <Text
                className={NOTIFICATIONS_PANEL_STYLES.MARK_ALL_READ_TEXT}
                ellipsizeMode='tail'
                numberOfLines={1}
              >
                {esCR.history.notifications.markAsRead}
              </Text>
            </Pressable>
          </View>

          <FlatList
            className={NOTIFICATIONS_PANEL_STYLES.LIST}
            data={notifications}
            keyExtractor={extractNotificationKey}
            ListEmptyComponent={renderEmptyState}
            renderItem={renderNotificationItem}
            showsVerticalScrollIndicator={false}
            testID={listTestId}
          />

          <View className={NOTIFICATIONS_PANEL_STYLES.FOOTER_ROW}>
            <Pressable
              accessibilityLabel={esCR.history.notifications.closePanelA11y}
              accessibilityRole='button'
              className={NOTIFICATIONS_PANEL_STYLES.CLOSE_BUTTON}
              onPress={handlePressClose}
              testID={closeButtonTestId}
            >
              <Text
                className={NOTIFICATIONS_PANEL_STYLES.CLOSE_BUTTON_TEXT}
                ellipsizeMode='tail'
                numberOfLines={1}
              >
                {esCR.history.notifications.closePanel}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export const NotificationsPanelView = React.memo(
  NotificationsPanelViewComponent,
);

NotificationsPanelView.displayName = 'NotificationsPanelView';
