import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  HistoryDossierItem,
  HistoryStatusFilter,
} from './history.types';

export interface HistoryFilterOption {
  count: number;
  key: HistoryStatusFilter;
  label: string;
}

export interface HistoryScreenViewProps {
  /**
   * Advisor agency or branch subtitle displayed beneath the screen heading.
   * Defaults to `esCR.history.header.defaultAgency`.
   */
  agencyName?: string;
  /**
   * Optional Supabase client forwarded to `useHistoryViewModel` for dependency injection.
   */
  client?: SupabaseClient;
  /**
   * Invoked with `dossier.id` on `Ver expediente >` and atomically after
   * `markAsRead(notification.id)` when pressing an item in `NotificationsPanelView`.
   */
  onNavigateToDossier?: (dossierId: string) => void;
  /**
   * Optional callback invoked when pressing `Reintentar` on a rejected `DossierCard`.
   */
  onPressRetryDossier?: (dossier: HistoryDossierItem) => void;
  /**
   * Optional async print handler forwarded to `useHistoryViewModel` (`requestQuickPrint`).
   */
  onQuickPrint?: (dossier: HistoryDossierItem) => Promise<void>;
  testID?: string;
  testIds?: HistoryScreenViewTestIds;
}

export interface HistoryScreenViewTestIds {
  agencySubtitle?: string;
  brandBadge?: string;
  clearSearchButton?: string;
  dossierList?: string;
  emptyState?: string;
  errorBanner?: string;
  errorRetryButton?: string;
  filterList?: string;
  filterPillPrefix?: string;
  header?: string;
  loadingIndicator?: string;
  loadingMoreIndicator?: string;
  notificationBellButton?: string;
  notificationBellUnreadDot?: string;
  notificationsPanel?: string;
  quickPrintErrorBanner?: string;
  quickPrintErrorDismissButton?: string;
  root?: string;
  screenTitle?: string;
  searchInput?: string;
}
