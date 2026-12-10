import {
  AlertCircle,
  Bell,
  Car,
  ClipboardList,
  Search,
  X,
} from 'lucide-react-native';
import React, { useCallback, useMemo } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { esCR } from '@/shared/i18n';
import { ErrorBanner } from '@/shared/ui';
import {
  buildHistoryScreenItemTestId,
  HISTORY_INTERNAL_STRINGS,
  HISTORY_SCREEN_COLORS,
  HISTORY_SCREEN_DIMENSIONS,
  HISTORY_SCREEN_FILTER_ORDER,
  HISTORY_SCREEN_INTERNAL_STRINGS,
  HISTORY_SCREEN_STYLES,
  HISTORY_SCREEN_TEMPLATE_TOKENS,
  HISTORY_SCREEN_TEST_IDS,
  HISTORY_STATUS_FILTERS,
  HISTORY_TEST_IDS,
} from '../constants';
import { useHistoryViewModel } from '../hooks';
import type {
  DossierCardTestIds,
  DossierNotificationItem,
  HistoryDossierItem,
  HistoryFilterOption,
  HistoryScreenViewProps,
  HistoryScreenViewTestIds,
  HistoryStatusFilter,
} from '../types';
import { DossierCard } from './DossierCard';
import { NotificationsPanelView } from './NotificationsPanelView';

const FILTER_LABELS_BY_KEY: Readonly<Record<HistoryStatusFilter, string>> = {
  [HISTORY_STATUS_FILTERS.ALL]: esCR.history.filters.all,
  [HISTORY_STATUS_FILTERS.APPROVED]: esCR.history.filters.approved,
  [HISTORY_STATUS_FILTERS.PENDING]: esCR.history.filters.pending,
  [HISTORY_STATUS_FILTERS.REJECTED]: esCR.history.filters.rejected,
} as const;

const resolveAgencySubtitle = (agencyName?: string): string => {
  if (typeof agencyName !== 'string') {
    return esCR.history.header.defaultAgency;
  }

  const trimmedAgency = agencyName.trim();
  return trimmedAgency || esCR.history.header.defaultAgency;
};

const resolveScreenTestIds = (
  testID?: string,
  testIds?: HistoryScreenViewTestIds,
): Required<HistoryScreenViewTestIds> => ({
  agencySubtitle:
    testIds?.agencySubtitle ?? HISTORY_SCREEN_TEST_IDS.AGENCY_SUBTITLE,
  brandBadge: testIds?.brandBadge ?? HISTORY_SCREEN_TEST_IDS.BRAND_BADGE,
  clearSearchButton:
    testIds?.clearSearchButton ?? HISTORY_SCREEN_TEST_IDS.CLEAR_SEARCH_BUTTON,
  dossierList: testIds?.dossierList ?? HISTORY_SCREEN_TEST_IDS.DOSSIER_LIST,
  emptyState: testIds?.emptyState ?? HISTORY_SCREEN_TEST_IDS.EMPTY_STATE,
  errorBanner: testIds?.errorBanner ?? HISTORY_SCREEN_TEST_IDS.ERROR_BANNER,
  errorRetryButton:
    testIds?.errorRetryButton ?? HISTORY_SCREEN_TEST_IDS.ERROR_RETRY_BUTTON,
  filterList: testIds?.filterList ?? HISTORY_SCREEN_TEST_IDS.FILTER_LIST,
  filterPillPrefix:
    testIds?.filterPillPrefix ?? HISTORY_SCREEN_TEST_IDS.FILTER_PILL_PREFIX,
  header: testIds?.header ?? HISTORY_SCREEN_TEST_IDS.HEADER,
  loadingIndicator:
    testIds?.loadingIndicator ?? HISTORY_SCREEN_TEST_IDS.LOADING_INDICATOR,
  loadingMoreIndicator:
    testIds?.loadingMoreIndicator ??
    HISTORY_SCREEN_TEST_IDS.LOADING_MORE_INDICATOR,
  notificationBellButton:
    testIds?.notificationBellButton ??
    HISTORY_SCREEN_TEST_IDS.NOTIFICATION_BELL_BUTTON,
  notificationBellUnreadDot:
    testIds?.notificationBellUnreadDot ??
    HISTORY_SCREEN_TEST_IDS.NOTIFICATION_BELL_UNREAD_DOT,
  notificationsPanel:
    testIds?.notificationsPanel ?? HISTORY_SCREEN_TEST_IDS.NOTIFICATIONS_PANEL,
  quickPrintErrorBanner:
    testIds?.quickPrintErrorBanner ??
    HISTORY_SCREEN_TEST_IDS.QUICK_PRINT_ERROR_BANNER,
  quickPrintErrorDismissButton:
    testIds?.quickPrintErrorDismissButton ??
    HISTORY_SCREEN_TEST_IDS.QUICK_PRINT_ERROR_DISMISS_BUTTON,
  root: testIds?.root ?? testID ?? HISTORY_SCREEN_TEST_IDS.ROOT,
  screenTitle: testIds?.screenTitle ?? HISTORY_SCREEN_TEST_IDS.SCREEN_TITLE,
  searchInput: testIds?.searchInput ?? HISTORY_SCREEN_TEST_IDS.SEARCH_INPUT,
});

const formatFilterPillDisplayText = (label: string, count: number): string =>
  `${label}${HISTORY_INTERNAL_STRINGS.SPACE}${HISTORY_SCREEN_INTERNAL_STRINGS.OPEN_PAREN}${String(count)}${HISTORY_SCREEN_INTERNAL_STRINGS.CLOSE_PAREN}`;

const formatFilterTabA11yLabel = (label: string, count: number): string =>
  esCR.history.filters.filterTabA11y
    .replace(HISTORY_SCREEN_TEMPLATE_TOKENS.LABEL, label)
    .replace(HISTORY_SCREEN_TEMPLATE_TOKENS.COUNT, String(count));

const buildScopedDossierCardTestIds = (
  dossierId: string,
): DossierCardTestIds => ({
  quickPrintButton: buildHistoryScreenItemTestId(
    HISTORY_TEST_IDS.CARD_PRINT_BUTTON_PREFIX,
    dossierId,
  ),
  retryButton: buildHistoryScreenItemTestId(
    HISTORY_TEST_IDS.CARD_RETRY_BUTTON_PREFIX,
    dossierId,
  ),
  root: buildHistoryScreenItemTestId(HISTORY_TEST_IDS.CARD_PREFIX, dossierId),
  statusBadge: buildHistoryScreenItemTestId(
    HISTORY_TEST_IDS.CARD_BADGE_PREFIX,
    dossierId,
  ),
  viewDossierButton: buildHistoryScreenItemTestId(
    HISTORY_TEST_IDS.CARD_VIEW_BUTTON_PREFIX,
    dossierId,
  ),
});

const extractDossierKey = (item: HistoryDossierItem, index: number): string => {
  const trimmedId =
    typeof item?.id === 'string'
      ? item.id.trim()
      : HISTORY_INTERNAL_STRINGS.EMPTY;
  return trimmedId || String(index);
};

const renderItemSeparator = (): React.JSX.Element => (
  <View className={HISTORY_SCREEN_STYLES.CARD_SEPARATOR} />
);

const HistoryScreenViewComponent = ({
  agencyName,
  client,
  onNavigateToDossier,
  onPressRetryDossier,
  onQuickPrint,
  testID,
  testIds,
}: HistoryScreenViewProps): React.JSX.Element => {
  const {
    clearQuickPrintError,
    clearSearch,
    closeNotifications,
    dossiers,
    error,
    filterCounts,
    hasMore,
    isLoading,
    isLoadingMore,
    isNotificationsOpen,
    isRefreshing,
    loadMore,
    markAllAsRead,
    markAsRead,
    notifications,
    openNotifications,
    printingDossierId,
    quickPrintError,
    refresh,
    requestQuickPrint,
    retry,
    searchQuery,
    selectedFilter,
    setSearchQuery,
    setSelectedFilter,
    unreadCount,
  } = useHistoryViewModel({
    client,
    onQuickPrint,
  });

  const resolvedTestIds = useMemo<Required<HistoryScreenViewTestIds>>(
    () => resolveScreenTestIds(testID, testIds),
    [testID, testIds],
  );

  const resolvedAgencyName = resolveAgencySubtitle(agencyName);
  const hasUnreadNotifications =
    unreadCount >= HISTORY_SCREEN_DIMENSIONS.UNREAD_MIN_COUNT;
  const bellAccessibilityLabel = hasUnreadNotifications
    ? esCR.history.header.notificationBellUnreadA11y.replace(
        HISTORY_SCREEN_TEMPLATE_TOKENS.COUNT,
        String(unreadCount),
      )
    : esCR.history.header.notificationBellA11y;
  const hasSearchQuery = Boolean(searchQuery);
  const isDossierListEmpty = !dossiers.length;
  const isFilteredOrSearching =
    Boolean(searchQuery.trim()) || selectedFilter !== HISTORY_STATUS_FILTERS.ALL;

  const filterOptions = useMemo<readonly HistoryFilterOption[]>(
    () =>
      HISTORY_SCREEN_FILTER_ORDER.map((filterKey) => ({
        count: filterCounts[filterKey],
        key: filterKey,
        label: FILTER_LABELS_BY_KEY[filterKey],
      })),
    [filterCounts],
  );

  const handlePressViewDossier = useCallback(
    (dossier: HistoryDossierItem): void => {
      const targetId =
        typeof dossier?.id === 'string'
          ? dossier.id.trim()
          : HISTORY_INTERNAL_STRINGS.EMPTY;
      if (targetId) {
        onNavigateToDossier?.(targetId);
      }
    },
    [onNavigateToDossier],
  );

  const handlePressNotification = useCallback(
    (notification: DossierNotificationItem): void => {
      const notificationId =
        typeof notification?.id === 'string'
          ? notification.id.trim()
          : HISTORY_INTERNAL_STRINGS.EMPTY;
      const targetDossierId =
        typeof notification?.dossierId === 'string'
          ? notification.dossierId.trim()
          : HISTORY_INTERNAL_STRINGS.EMPTY;

      if (notificationId) {
        markAsRead(notificationId);
      }

      closeNotifications();

      if (targetDossierId) {
        onNavigateToDossier?.(targetDossierId);
      }
    },
    [closeNotifications, markAsRead, onNavigateToDossier],
  );

  const handleRefresh = useCallback((): void => {
    void refresh();
  }, [refresh]);

  const handlePressRetry = useCallback((): void => {
    void retry();
  }, [retry]);

  const handleEndReached = useCallback((): void => {
    if (hasMore && !isLoadingMore && !isLoading) {
      void loadMore();
    }
  }, [hasMore, isLoading, isLoadingMore, loadMore]);

  const resolvedQuickPrintHandler = onQuickPrint
    ? requestQuickPrint
    : undefined;

  const renderDossierItem = useCallback(
    ({ item }: ListRenderItemInfo<HistoryDossierItem>): React.JSX.Element => (
      <DossierCard
        dossier={item}
        isPrinting={printingDossierId === item.id}
        onPressQuickPrint={resolvedQuickPrintHandler}
        onPressRetry={onPressRetryDossier}
        onPressViewDossier={handlePressViewDossier}
        testIds={buildScopedDossierCardTestIds(item.id)}
      />
    ),
    [
      handlePressViewDossier,
      onPressRetryDossier,
      printingDossierId,
      resolvedQuickPrintHandler,
    ],
  );

  const renderListFooter = useCallback((): React.JSX.Element | null => {
    if (!isLoadingMore) {
      return null;
    }

    return (
      <View
        className={HISTORY_SCREEN_STYLES.LIST_FOOTER_LOADING}
        testID={resolvedTestIds.loadingMoreIndicator}
      >
        <ActivityIndicator
          accessible={false}
          color={HISTORY_SCREEN_COLORS.REFRESH_CONTROL_TINT}
          importantForAccessibility='no'
          size='small'
        />
        <Text className={HISTORY_SCREEN_STYLES.LIST_FOOTER_TEXT}>
          {esCR.history.list.loadingMoreLabel}
        </Text>
      </View>
    );
  }, [isLoadingMore, resolvedTestIds.loadingMoreIndicator]);

  const renderEmptyState = useCallback((): React.JSX.Element => {
    if (isFilteredOrSearching) {
      return (
        <View
          className={HISTORY_SCREEN_STYLES.EMPTY_CONTAINER}
          testID={resolvedTestIds.emptyState}
        >
          <View className={HISTORY_SCREEN_STYLES.EMPTY_ICON_CIRCLE}>
            <Search
              accessible={false}
              color={HISTORY_SCREEN_COLORS.EMPTY_ICON}
              importantForAccessibility='no'
              size={HISTORY_SCREEN_DIMENSIONS.EMPTY_ICON_SIZE_PX}
            />
          </View>
          <Text className={HISTORY_SCREEN_STYLES.EMPTY_TITLE}>
            {esCR.history.empty.filteredTitle}
          </Text>
          <Text className={HISTORY_SCREEN_STYLES.EMPTY_SUBTITLE}>
            {esCR.history.empty.filteredSubtitle}
          </Text>
        </View>
      );
    }

    return (
      <View
        className={HISTORY_SCREEN_STYLES.EMPTY_CONTAINER}
        testID={resolvedTestIds.emptyState}
      >
        <View className={HISTORY_SCREEN_STYLES.EMPTY_ICON_CIRCLE}>
          <ClipboardList
            accessible={false}
            color={HISTORY_SCREEN_COLORS.EMPTY_ICON}
            importantForAccessibility='no'
            size={HISTORY_SCREEN_DIMENSIONS.EMPTY_ICON_SIZE_PX}
          />
        </View>
        <Text className={HISTORY_SCREEN_STYLES.EMPTY_TITLE}>
          {esCR.history.empty.title}
        </Text>
        <Text className={HISTORY_SCREEN_STYLES.EMPTY_SUBTITLE}>
          {esCR.history.empty.subtitle}
        </Text>
        <View className={HISTORY_SCREEN_STYLES.HEADING_BLOCK}>
          <Pressable
            accessibilityLabel={esCR.history.empty.retryButton}
            accessibilityRole='button'
            accessible={true}
            className={`${HISTORY_SCREEN_STYLES.FILTER_PILL_BASE} ${HISTORY_SCREEN_STYLES.FILTER_PILL_ACTIVE}`}
            onPress={handlePressRetry}
            testID={resolvedTestIds.errorRetryButton}
          >
            <Text className={HISTORY_SCREEN_STYLES.FILTER_PILL_TEXT_ACTIVE}>
              {esCR.history.empty.retryButton}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }, [
    handlePressRetry,
    isFilteredOrSearching,
    resolvedTestIds.emptyState,
    resolvedTestIds.errorRetryButton,
  ]);

  return (
    <View
      className={HISTORY_SCREEN_STYLES.ROOT}
      testID={resolvedTestIds.root}
    >
      <View
        className={HISTORY_SCREEN_STYLES.HEADER_SECTION}
        testID={resolvedTestIds.header}
      >
        <View className={HISTORY_SCREEN_STYLES.TOP_BAR_ROW}>
          <View
            className={HISTORY_SCREEN_STYLES.BRAND_BADGE}
            testID={resolvedTestIds.brandBadge}
          >
            <Car
              accessible={false}
              color={HISTORY_SCREEN_COLORS.BRAND_BADGE_ICON}
              importantForAccessibility='no'
              size={HISTORY_SCREEN_DIMENSIONS.BRAND_ICON_SIZE_PX}
            />
            <Text
              className={HISTORY_SCREEN_STYLES.BRAND_BADGE_TEXT}
              ellipsizeMode='tail'
              numberOfLines={HISTORY_SCREEN_DIMENSIONS.SINGLE_LINE}
            >
              {esCR.history.header.brandBadgeLabel}
            </Text>
          </View>

          <Pressable
            accessibilityLabel={bellAccessibilityLabel}
            accessibilityRole='button'
            accessible={true}
            className={HISTORY_SCREEN_STYLES.BELL_BUTTON}
            onPress={openNotifications}
            testID={resolvedTestIds.notificationBellButton}
          >
            <Bell
              accessible={false}
              color={HISTORY_SCREEN_COLORS.BELL_ICON}
              importantForAccessibility='no'
              size={HISTORY_SCREEN_DIMENSIONS.BELL_ICON_SIZE_PX}
            />
            {hasUnreadNotifications ? (
              <View
                accessible={false}
                className={HISTORY_SCREEN_STYLES.BELL_UNREAD_DOT}
                importantForAccessibility='no'
                testID={resolvedTestIds.notificationBellUnreadDot}
              />
            ) : null}
          </Pressable>
        </View>

        <View className={HISTORY_SCREEN_STYLES.HEADING_BLOCK}>
          <Text
            accessibilityRole='header'
            className={HISTORY_SCREEN_STYLES.SCREEN_TITLE}
            testID={resolvedTestIds.screenTitle}
          >
            {esCR.history.header.screenTitle}
          </Text>
          <Text
            className={HISTORY_SCREEN_STYLES.AGENCY_SUBTITLE}
            ellipsizeMode='tail'
            numberOfLines={HISTORY_SCREEN_DIMENSIONS.SUBTITLE_MAX_LINES}
            testID={resolvedTestIds.agencySubtitle}
          >
            {resolvedAgencyName}
          </Text>
        </View>

        <View className={HISTORY_SCREEN_STYLES.SEARCH_CONTAINER}>
          <View
            accessible={false}
            className={HISTORY_SCREEN_STYLES.SEARCH_ICON_WRAPPER}
            importantForAccessibility='no'
          >
            <Search
              accessible={false}
              color={HISTORY_SCREEN_COLORS.SEARCH_ICON}
              importantForAccessibility='no'
              size={HISTORY_SCREEN_DIMENSIONS.SEARCH_ICON_SIZE_PX}
            />
          </View>
          <TextInput
            accessibilityLabel={esCR.history.search.searchInputA11y}
            autoCapitalize='none'
            autoCorrect={false}
            className={HISTORY_SCREEN_STYLES.SEARCH_INPUT}
            onChangeText={setSearchQuery}
            placeholder={esCR.history.search.searchPlaceholder}
            placeholderTextColor={HISTORY_SCREEN_COLORS.SEARCH_PLACEHOLDER}
            returnKeyType='search'
            testID={resolvedTestIds.searchInput}
            value={searchQuery}
          />
          {hasSearchQuery ? (
            <Pressable
              accessibilityLabel={esCR.history.search.clearSearchLabel}
              accessibilityRole='button'
              accessible={true}
              className={HISTORY_SCREEN_STYLES.CLEAR_SEARCH_BUTTON}
              onPress={clearSearch}
              testID={resolvedTestIds.clearSearchButton}
            >
              <X
                accessible={false}
                color={HISTORY_SCREEN_COLORS.CLEAR_SEARCH_ICON}
                importantForAccessibility='no'
                size={HISTORY_SCREEN_DIMENSIONS.CLEAR_ICON_SIZE_PX}
              />
            </Pressable>
          ) : null}
        </View>
      </View>

      <View
        accessibilityRole='tablist'
        className={HISTORY_SCREEN_STYLES.FILTER_ROW_WRAPPER}
      >
        <ScrollView
          className={HISTORY_SCREEN_STYLES.FILTER_SCROLL_VIEW}
          contentContainerClassName={
            HISTORY_SCREEN_STYLES.FILTER_CONTENT_CONTAINER
          }
          horizontal={true}
          keyboardShouldPersistTaps='handled'
          showsHorizontalScrollIndicator={false}
          testID={resolvedTestIds.filterList}
        >
          {filterOptions.map((option) => {
            const isSelected = selectedFilter === option.key;
            const pillClassName = isSelected
              ? `${HISTORY_SCREEN_STYLES.FILTER_PILL_BASE} ${HISTORY_SCREEN_STYLES.FILTER_PILL_ACTIVE}`
              : `${HISTORY_SCREEN_STYLES.FILTER_PILL_BASE} ${HISTORY_SCREEN_STYLES.FILTER_PILL_INACTIVE}`;
            const pillTextClassName = isSelected
              ? HISTORY_SCREEN_STYLES.FILTER_PILL_TEXT_ACTIVE
              : HISTORY_SCREEN_STYLES.FILTER_PILL_TEXT_INACTIVE;

            return (
              <Pressable
                accessibilityLabel={formatFilterTabA11yLabel(
                  option.label,
                  option.count,
                )}
                accessibilityRole='tab'
                accessibilityState={{ selected: isSelected }}
                accessible={true}
                className={pillClassName}
                key={option.key}
                onPress={(): void => {
                  setSelectedFilter(option.key);
                }}
                testID={buildHistoryScreenItemTestId(
                  resolvedTestIds.filterPillPrefix,
                  option.key,
                )}
              >
                <Text
                  className={pillTextClassName}
                  ellipsizeMode='tail'
                  numberOfLines={HISTORY_SCREEN_DIMENSIONS.SINGLE_LINE}
                >
                  {formatFilterPillDisplayText(option.label, option.count)}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {quickPrintError ? (
        <View
          accessibilityLiveRegion='polite'
          accessibilityRole='alert'
          className={HISTORY_SCREEN_STYLES.QUICK_PRINT_ERROR_CONTAINER}
          testID={resolvedTestIds.quickPrintErrorBanner}
        >
          <AlertCircle
            accessible={false}
            color={HISTORY_SCREEN_COLORS.QUICK_PRINT_DISMISS_ICON}
            importantForAccessibility='no'
            size={HISTORY_SCREEN_DIMENSIONS.QUICK_PRINT_DISMISS_ICON_SIZE_PX}
          />
          <Text className={HISTORY_SCREEN_STYLES.QUICK_PRINT_ERROR_TEXT}>
            {quickPrintError}
          </Text>
          <Pressable
            accessibilityLabel={esCR.history.list.quickPrintErrorDismissA11y}
            accessibilityRole='button'
            accessible={true}
            className={HISTORY_SCREEN_STYLES.QUICK_PRINT_ERROR_DISMISS_BUTTON}
            onPress={clearQuickPrintError}
            testID={resolvedTestIds.quickPrintErrorDismissButton}
          >
            <X
              accessible={false}
              color={HISTORY_SCREEN_COLORS.QUICK_PRINT_DISMISS_ICON}
              importantForAccessibility='no'
              size={HISTORY_SCREEN_DIMENSIONS.CLEAR_ICON_SIZE_PX}
            />
          </Pressable>
        </View>
      ) : null}

      {isLoading && isDossierListEmpty ? (
        <View
          className={HISTORY_SCREEN_STYLES.LOADING_CONTAINER}
          testID={resolvedTestIds.loadingIndicator}
        >
          <ActivityIndicator
            accessible={false}
            color={HISTORY_SCREEN_COLORS.REFRESH_CONTROL_TINT}
            importantForAccessibility='no'
            size='large'
          />
          <Text className={HISTORY_SCREEN_STYLES.LOADING_TEXT}>
            {esCR.history.list.loadingLabel}
          </Text>
        </View>
      ) : error !== null && isDossierListEmpty ? (
        <View className={HISTORY_SCREEN_STYLES.EMPTY_CONTAINER}>
          <ErrorBanner
            message={error}
            testID={resolvedTestIds.errorBanner}
          />
          <View className={HISTORY_SCREEN_STYLES.HEADING_BLOCK}>
            <Pressable
              accessibilityLabel={esCR.history.empty.retryButton}
              accessibilityRole='button'
              accessible={true}
              className={`${HISTORY_SCREEN_STYLES.FILTER_PILL_BASE} ${HISTORY_SCREEN_STYLES.FILTER_PILL_ACTIVE}`}
              onPress={handlePressRetry}
              testID={resolvedTestIds.errorRetryButton}
            >
              <Text className={HISTORY_SCREEN_STYLES.FILTER_PILL_TEXT_ACTIVE}>
                {esCR.history.empty.retryButton}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <>
          {error !== null ? (
            <View className={HISTORY_SCREEN_STYLES.ERROR_CONTAINER}>
              <ErrorBanner
                message={error}
                testID={resolvedTestIds.errorBanner}
              />
              <View className={HISTORY_SCREEN_STYLES.HEADING_BLOCK}>
                <Pressable
                  accessibilityLabel={esCR.history.empty.retryButton}
                  accessibilityRole='button'
                  accessible={true}
                  className={`${HISTORY_SCREEN_STYLES.FILTER_PILL_BASE} ${HISTORY_SCREEN_STYLES.FILTER_PILL_ACTIVE}`}
                  onPress={handlePressRetry}
                  testID={resolvedTestIds.errorRetryButton}
                >
                  <Text
                    className={HISTORY_SCREEN_STYLES.FILTER_PILL_TEXT_ACTIVE}
                  >
                    {esCR.history.empty.retryButton}
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          <FlatList
            className={HISTORY_SCREEN_STYLES.DOSSIER_LIST}
            contentContainerClassName={
              isDossierListEmpty
                ? HISTORY_SCREEN_STYLES.DOSSIER_LIST_EMPTY_CONTENT
                : HISTORY_SCREEN_STYLES.DOSSIER_LIST_CONTENT
            }
            data={dossiers}
            initialNumToRender={
              HISTORY_SCREEN_DIMENSIONS.FLATLIST_INITIAL_NUM_TO_RENDER
            }
            ItemSeparatorComponent={renderItemSeparator}
            keyboardShouldPersistTaps='handled'
            keyExtractor={extractDossierKey}
            ListEmptyComponent={renderEmptyState}
            ListFooterComponent={renderListFooter}
            maxToRenderPerBatch={
              HISTORY_SCREEN_DIMENSIONS.FLATLIST_MAX_TO_RENDER_PER_BATCH
            }
            onEndReached={handleEndReached}
            onEndReachedThreshold={
              HISTORY_SCREEN_DIMENSIONS.ON_END_REACHED_THRESHOLD
            }
            refreshControl={
              <RefreshControl
                accessibilityLabel={esCR.history.list.refreshControlLabel}
                colors={[HISTORY_SCREEN_COLORS.REFRESH_CONTROL_TINT]}
                onRefresh={handleRefresh}
                refreshing={isRefreshing}
                tintColor={HISTORY_SCREEN_COLORS.REFRESH_CONTROL_TINT}
              />
            }
            renderItem={renderDossierItem}
            showsVerticalScrollIndicator={false}
            testID={resolvedTestIds.dossierList}
            windowSize={HISTORY_SCREEN_DIMENSIONS.FLATLIST_WINDOW_SIZE}
          />
        </>
      )}

      <NotificationsPanelView
        isVisible={isNotificationsOpen}
        notifications={notifications}
        onClose={closeNotifications}
        onMarkAllRead={markAllAsRead}
        onPressNotification={handlePressNotification}
        testID={resolvedTestIds.notificationsPanel}
        unreadCount={unreadCount}
      />
    </View>
  );
};

export const HistoryScreenView = React.memo(HistoryScreenViewComponent);

HistoryScreenView.displayName = 'HistoryScreenView';
