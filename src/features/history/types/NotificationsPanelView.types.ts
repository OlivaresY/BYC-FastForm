import type {
  DossierNotificationItem,
  DossierNotificationStatus,
} from './history.types';

export interface NotificationsPanelViewProps {
  isVisible: boolean;
  notifications: readonly DossierNotificationItem[];
  onClose: () => void;
  onMarkAllRead?: () => void;
  /**
   * Emits the full `DossierNotificationItem` so parent containers
   * (`HistoryScreenView` in `BYC-44`) can invoke `markAsRead(notification.id)`
   * and navigate using `notification.dossierId`.
   */
  onPressNotification?: (notification: DossierNotificationItem) => void;
  testID?: string;
  testIds?: NotificationsPanelViewTestIds;
  unreadCount?: number;
}

export interface NotificationsPanelViewTestIds {
  backdrop?: string;
  closeButton?: string;
  emptyState?: string;
  itemPrefix?: string;
  list?: string;
  markAllReadButton?: string;
  panel?: string;
  unreadBadge?: string;
  unreadDotPrefix?: string;
}

export type NotificationStatusKey = DossierNotificationStatus | 'UNKNOWN';

export interface NotificationStatusStyle {
  iconColor: string;
  iconContainerClassName: string;
  textClassName: string;
}
