import type { DossierNotificationItem } from './history.types';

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

export interface NotificationsPanelViewProps {
  isVisible: boolean;
  notifications: readonly DossierNotificationItem[];
  onClose: () => void;
  onMarkAllRead?: () => void;
  onPressNotification?: (notification: DossierNotificationItem) => void;
  testID?: string;
  testIds?: NotificationsPanelViewTestIds;
  unreadCount: number;
}

export interface NotificationStatusStyle {
  iconColor: string;
  iconContainerClassName: string;
}
