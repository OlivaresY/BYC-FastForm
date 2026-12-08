import {
  AlertCircle,
  Calendar,
  Car,
  CheckCircle2,
  ChevronRight,
  CircleEllipsis,
  FileEdit,
  Lock,
  Printer,
} from 'lucide-react-native';
import React, { useCallback, useEffect } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { esCR } from '@/shared/i18n';
import { CheckSolidIcon, CloseSolidIcon, RetryIcon } from '@/shared/ui';
import {
  APPLICATION_STATUS_VALUES,
  DOSSIER_CARD_COLORS,
  DOSSIER_CARD_DIMENSIONS,
  DOSSIER_CARD_INTERNAL_STRINGS,
  DOSSIER_CARD_STATUS_STYLES,
  DOSSIER_CARD_STYLES,
  DOSSIER_CARD_TEST_IDS,
  HISTORY_INTERNAL_STRINGS,
  HISTORY_TEMPLATE_TOKENS,
} from '../constants';
import { formatDossierDateTime } from '../services';
import type {
  ApplicationStatus,
  DossierCardProps,
  DossierCardStatusStyle,
} from '../types';

const STATUS_BADGE_LABELS: Readonly<Record<ApplicationStatus, string>> = {
  [APPLICATION_STATUS_VALUES.APPROVED]: esCR.history.badges.approved,
  [APPLICATION_STATUS_VALUES.DRAFT]: esCR.history.badges.draft,
  [APPLICATION_STATUS_VALUES.PENDING]: esCR.history.badges.pending,
  [APPLICATION_STATUS_VALUES.REJECTED]: esCR.history.badges.rejected,
} as const;

const formatApplicantA11yLabel = (
  template: string,
  applicantName: string,
): string => template.replace(HISTORY_TEMPLATE_TOKENS.APPLICANT, applicantName);

const resolveDisplayText = (value: unknown, fallback: string): string => {
  if (typeof value !== 'string') {
    return fallback;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : fallback;
};

type HelperStatusConfig = {
  icon: React.JSX.Element;
  text: string;
  textClassName: string;
};

type ResolveHelperStatusConfigParams = {
  approvedStyle: DossierCardStatusStyle;
  canShowReadyToPrint: boolean;
  draftStyle: DossierCardStatusStyle;
  isApprovedWithMissingHandler: boolean;
  isRejected: boolean;
  rejectedStyle: DossierCardStatusStyle;
};

const resolveHelperStatusConfig = ({
  approvedStyle,
  canShowReadyToPrint,
  draftStyle,
  isApprovedWithMissingHandler,
  isRejected,
  rejectedStyle,
}: ResolveHelperStatusConfigParams): HelperStatusConfig => {
  if (canShowReadyToPrint) {
    return {
      icon: (
        <CheckCircle2
          accessible={false}
          color={approvedStyle.stateColor}
          importantForAccessibility='no'
          size={DOSSIER_CARD_DIMENSIONS.STATUS_ICON_SIZE_PX}
        />
      ),
      text: esCR.history.cards.readyToPrint,
      textClassName: approvedStyle.helperTextClassName,
    };
  }

  if (isRejected) {
    return {
      icon: (
        <AlertCircle
          accessible={false}
          color={rejectedStyle.stateColor}
          importantForAccessibility='no'
          size={DOSSIER_CARD_DIMENSIONS.STATUS_ICON_SIZE_PX}
        />
      ),
      text: esCR.history.cards.rejectedMessage,
      textClassName: rejectedStyle.helperTextClassName,
    };
  }

  if (isApprovedWithMissingHandler) {
    return {
      icon: (
        <AlertCircle
          accessible={false}
          color={DOSSIER_CARD_COLORS.MUTED_ICON}
          importantForAccessibility='no'
          size={DOSSIER_CARD_DIMENSIONS.STATUS_ICON_SIZE_PX}
        />
      ),
      text: esCR.history.cards.printUnavailableMessage,
      textClassName: draftStyle.helperTextClassName,
    };
  }

  return {
    icon: (
      <Lock
        accessible={false}
        color={DOSSIER_CARD_COLORS.MUTED_ICON}
        importantForAccessibility='no'
        size={DOSSIER_CARD_DIMENSIONS.STATUS_ICON_SIZE_PX}
      />
    ),
    text: esCR.history.cards.printLockedMessage,
    textClassName: draftStyle.helperTextClassName,
  };
};

const renderStatusBadgeIcon = (
  status: ApplicationStatus,
  statusStyle: DossierCardStatusStyle,
): React.JSX.Element => {
  if (status === APPLICATION_STATUS_VALUES.APPROVED) {
    return (
      <CheckSolidIcon
        accessible={false}
        color={statusStyle.stateColor}
        importantForAccessibility='no'
        innerColor={statusStyle.iconInner}
        size={DOSSIER_CARD_DIMENSIONS.BADGE_ICON_SIZE_PX}
      />
    );
  }

  if (status === APPLICATION_STATUS_VALUES.REJECTED) {
    return (
      <CloseSolidIcon
        accessible={false}
        color={statusStyle.stateColor}
        importantForAccessibility='no'
        innerColor={statusStyle.iconInner}
        size={DOSSIER_CARD_DIMENSIONS.BADGE_ICON_SIZE_PX}
      />
    );
  }

  if (status === APPLICATION_STATUS_VALUES.PENDING) {
    return (
      <CircleEllipsis
        accessible={false}
        color={statusStyle.stateColor}
        importantForAccessibility='no'
        size={DOSSIER_CARD_DIMENSIONS.BADGE_ICON_SIZE_PX}
      />
    );
  }

  return (
    <FileEdit
      accessible={false}
      color={statusStyle.stateColor}
      importantForAccessibility='no'
      size={DOSSIER_CARD_DIMENSIONS.BADGE_ICON_SIZE_PX}
    />
  );
};

const DossierCardComponent = ({
  dossier,
  isPrinting = false,
  onPressQuickPrint,
  onPressRetry,
  onPressViewDossier,
  testID,
  testIds,
}: DossierCardProps): React.JSX.Element => {
  const isKnownStatus =
    typeof dossier.status === 'string' &&
    Object.prototype.hasOwnProperty.call(
      DOSSIER_CARD_STATUS_STYLES,
      dossier.status,
    );
  const resolvedStatus: ApplicationStatus = isKnownStatus
    ? dossier.status
    : APPLICATION_STATUS_VALUES.DRAFT;
  const isApprovedForQuickPrint =
    resolvedStatus === APPLICATION_STATUS_VALUES.APPROVED &&
    dossier.canQuickPrint === true;
  const isRejected = resolvedStatus === APPLICATION_STATUS_VALUES.REJECTED;
  const isQuickPrintHandlerMissing = !onPressQuickPrint;
  const canShowReadyToPrint =
    isApprovedForQuickPrint && !isQuickPrintHandlerMissing;
  const isApprovedWithMissingHandler =
    isApprovedForQuickPrint && isQuickPrintHandlerMissing;
  const isPrintingActive = Boolean(isPrinting) && canShowReadyToPrint;
  const isQuickPrintDisabled = isPrintingActive || isQuickPrintHandlerMissing;
  const isRetryDisabled = !onPressRetry;

  useEffect(() => {
    if (__DEV__ && !isKnownStatus) {
      console.warn(DOSSIER_CARD_INTERNAL_STRINGS.LOG_UNKNOWN_STATUS, {
        dossierId: dossier.id,
        status: dossier.status,
      });
    }
  }, [dossier.id, dossier.status, isKnownStatus]);

  const statusStyle = DOSSIER_CARD_STATUS_STYLES[resolvedStatus];
  const statusLabel = STATUS_BADGE_LABELS[resolvedStatus];
  const approvedStyle =
    DOSSIER_CARD_STATUS_STYLES[APPLICATION_STATUS_VALUES.APPROVED];
  const draftStyle =
    DOSSIER_CARD_STATUS_STYLES[APPLICATION_STATUS_VALUES.DRAFT];
  const rejectedStyle =
    DOSSIER_CARD_STATUS_STYLES[APPLICATION_STATUS_VALUES.REJECTED];
  const helperStatusConfig = resolveHelperStatusConfig({
    approvedStyle,
    canShowReadyToPrint,
    draftStyle,
    isApprovedWithMissingHandler,
    isRejected,
    rejectedStyle,
  });

  const applicantDisplayName = resolveDisplayText(
    dossier.applicantName,
    esCR.history.cards.applicantFallback,
  );
  const identificationDisplayNumber = resolveDisplayText(
    dossier.identificationNumber,
    esCR.history.cards.identificationFallback,
  );
  const vehicleDisplaySummary = resolveDisplayText(
    dossier.vehicleSummary,
    esCR.history.cards.vehicleFallback,
  );
  const formattedCreatedAt =
    typeof dossier.createdAt === 'string' &&
    dossier.createdAt.trim().length > 0
      ? formatDossierDateTime(dossier.createdAt)
      : esCR.history.cards.dateFallback;
  const footerDateDisplay =
    formattedCreatedAt !== esCR.history.cards.dateFallback
      ? formattedCreatedAt
      : resolveDisplayText(
          dossier.formattedDate,
          esCR.history.cards.dateFallback,
        );

  const rootTestId =
    testIds?.root ?? testID ?? DOSSIER_CARD_TEST_IDS.CARD_ROOT;
  const statusBadgeTestId =
    testIds?.statusBadge ?? DOSSIER_CARD_TEST_IDS.STATUS_BADGE;
  const quickPrintTestId =
    testIds?.quickPrintButton ?? DOSSIER_CARD_TEST_IDS.QUICK_PRINT_BUTTON;
  const retryTestId = testIds?.retryButton ?? DOSSIER_CARD_TEST_IDS.RETRY_BUTTON;
  const viewDossierTestId =
    testIds?.viewDossierButton ?? DOSSIER_CARD_TEST_IDS.VIEW_DOSSIER_BUTTON;

  const quickPrintA11yLabel = formatApplicantA11yLabel(
    esCR.history.cards.printButtonA11y,
    applicantDisplayName,
  );
  const retryA11yLabel = formatApplicantA11yLabel(
    esCR.history.cards.retryButtonA11y,
    applicantDisplayName,
  );
  const viewDossierA11yLabel = formatApplicantA11yLabel(
    esCR.history.cards.viewDossierButtonA11y,
    applicantDisplayName,
  );

  const handlePressQuickPrint = useCallback((): void => {
    if (!isApprovedForQuickPrint || isQuickPrintDisabled) {
      return;
    }

    void onPressQuickPrint?.(dossier);
  }, [
    dossier,
    isApprovedForQuickPrint,
    isQuickPrintDisabled,
    onPressQuickPrint,
  ]);

  const handlePressRetry = useCallback((): void => {
    if (!onPressRetry) {
      return;
    }

    onPressRetry(dossier);
  }, [dossier, onPressRetry]);

  const handlePressViewDossier = useCallback((): void => {
    onPressViewDossier(dossier);
  }, [dossier, onPressViewDossier]);

  return (
    <View
      className={DOSSIER_CARD_STYLES.CARD_ROOT}
      testID={rootTestId}
    >
      <View className={DOSSIER_CARD_STYLES.HEADER_ROW}>
        <View className={DOSSIER_CARD_STYLES.HEADER_INFO}>
          <Text
            className={DOSSIER_CARD_STYLES.APPLICANT_NAME}
            ellipsizeMode='tail'
            numberOfLines={DOSSIER_CARD_DIMENSIONS.APPLICANT_MAX_LINES}
          >
            {applicantDisplayName}
          </Text>
          <Text
            className={DOSSIER_CARD_STYLES.ID_SUBTITLE}
            ellipsizeMode='tail'
            numberOfLines={DOSSIER_CARD_DIMENSIONS.SINGLE_LINE}
          >
            {[
              esCR.history.cards.idPrefix,
              identificationDisplayNumber,
            ].join(HISTORY_INTERNAL_STRINGS.SPACE)}
          </Text>
        </View>

        <View
          accessibilityRole='text'
          className={`${DOSSIER_CARD_STYLES.STATUS_BADGE_BASE} ${statusStyle.containerClassName}`}
          testID={statusBadgeTestId}
        >
          {renderStatusBadgeIcon(resolvedStatus, statusStyle)}
          <Text
            className={`${DOSSIER_CARD_STYLES.STATUS_BADGE_TEXT_BASE} ${statusStyle.textClassName}`}
            ellipsizeMode='tail'
            numberOfLines={DOSSIER_CARD_DIMENSIONS.SINGLE_LINE}
          >
            {statusLabel}
          </Text>
        </View>
      </View>

      <View className={DOSSIER_CARD_STYLES.DETAILS_BOX}>
        <View className={DOSSIER_CARD_STYLES.DETAILS_LEFT_COLUMN}>
          <View className={DOSSIER_CARD_STYLES.DETAILS_VEHICLE_ROW}>
            <Car
              accessible={false}
              color={DOSSIER_CARD_COLORS.PRIMARY_TEXT}
              importantForAccessibility='no'
              size={DOSSIER_CARD_DIMENSIONS.META_ICON_SIZE_PX}
            />
            <Text
              className={DOSSIER_CARD_STYLES.DETAILS_VEHICLE_TEXT}
              ellipsizeMode='tail'
              numberOfLines={DOSSIER_CARD_DIMENSIONS.TITLE_MAX_LINES}
            >
              {vehicleDisplaySummary}
            </Text>
          </View>

          <View className={DOSSIER_CARD_STYLES.DETAILS_STATUS_ROW}>
            {helperStatusConfig.icon}
            <Text
              className={`${DOSSIER_CARD_STYLES.DETAILS_STATUS_TEXT_BASE} ${helperStatusConfig.textClassName}`}
              ellipsizeMode='tail'
              numberOfLines={DOSSIER_CARD_DIMENSIONS.TITLE_MAX_LINES}
            >
              {helperStatusConfig.text}
            </Text>
          </View>
        </View>

        {isRejected ? (
          <Pressable
            accessibilityLabel={retryA11yLabel}
            accessibilityRole='button'
            accessibilityState={{ disabled: isRetryDisabled }}
            accessible={true}
            className={
              isRetryDisabled
                ? `${DOSSIER_CARD_STYLES.ACTION_BUTTON_BASE} ${rejectedStyle.buttonClassName} ${DOSSIER_CARD_STYLES.RETRY_BUTTON_DISABLED}`
                : `${DOSSIER_CARD_STYLES.ACTION_BUTTON_BASE} ${rejectedStyle.buttonClassName}`
            }
            disabled={isRetryDisabled}
            onPress={isRetryDisabled ? undefined : handlePressRetry}
            testID={retryTestId}
          >
            <RetryIcon
              accessible={false}
              color={rejectedStyle.buttonText}
              importantForAccessibility='no'
              size={DOSSIER_CARD_DIMENSIONS.ACTION_ICON_SIZE_PX}
            />
            <Text
              className={`${DOSSIER_CARD_STYLES.ACTION_BUTTON_TEXT} ${rejectedStyle.buttonTextClassName}`}
              ellipsizeMode='tail'
              numberOfLines={DOSSIER_CARD_DIMENSIONS.SINGLE_LINE}
            >
              {esCR.history.cards.retryButton}
            </Text>
          </Pressable>
        ) : isApprovedForQuickPrint ? (
          <Pressable
            accessibilityLabel={quickPrintA11yLabel}
            accessibilityRole='button'
            accessibilityState={
              isQuickPrintHandlerMissing
                ? { disabled: true }
                : {
                    busy: isPrintingActive,
                    disabled: isQuickPrintDisabled,
                  }
            }
            accessible={true}
            className={
              isQuickPrintHandlerMissing
                ? `${DOSSIER_CARD_STYLES.ACTION_BUTTON_BASE} ${approvedStyle.buttonClassName} ${DOSSIER_CARD_STYLES.QUICK_PRINT_BUTTON_DISABLED}`
                : `${DOSSIER_CARD_STYLES.ACTION_BUTTON_BASE} ${approvedStyle.buttonClassName}`
            }
            disabled={isQuickPrintDisabled}
            onPress={isQuickPrintDisabled ? undefined : handlePressQuickPrint}
            testID={quickPrintTestId}
          >
            {isPrintingActive ? (
              <>
                <View className={DOSSIER_CARD_STYLES.SPINNER_CONTAINER}>
                  <ActivityIndicator
                    accessible={false}
                    color={approvedStyle.buttonText}
                    importantForAccessibility='no'
                    size='small'
                  />
                </View>
                <Text
                  className={`${DOSSIER_CARD_STYLES.ACTION_BUTTON_TEXT} ${approvedStyle.buttonTextClassName}`}
                  ellipsizeMode='tail'
                  numberOfLines={DOSSIER_CARD_DIMENSIONS.SINGLE_LINE}
                >
                  {esCR.history.cards.printInProgress}
                </Text>
              </>
            ) : (
              <>
                <Printer
                  accessible={false}
                  color={approvedStyle.buttonText}
                  importantForAccessibility='no'
                  size={DOSSIER_CARD_DIMENSIONS.ACTION_ICON_SIZE_PX}
                />
                <Text
                  className={`${DOSSIER_CARD_STYLES.ACTION_BUTTON_TEXT} ${approvedStyle.buttonTextClassName}`}
                  ellipsizeMode='tail'
                  numberOfLines={DOSSIER_CARD_DIMENSIONS.SINGLE_LINE}
                >
                  {esCR.history.cards.printButton}
                </Text>
              </>
            )}
          </Pressable>
        ) : (
          <Pressable
            accessibilityLabel={quickPrintA11yLabel}
            accessibilityRole='button'
            accessibilityState={{ disabled: true }}
            accessible={true}
            className={`${DOSSIER_CARD_STYLES.ACTION_BUTTON_BASE} ${draftStyle.buttonClassName}`}
            disabled={true}
            onPress={undefined}
            testID={quickPrintTestId}
          >
            <Lock
              accessible={false}
              color={DOSSIER_CARD_COLORS.LOCKED_BUTTON_ICON}
              importantForAccessibility='no'
              size={DOSSIER_CARD_DIMENSIONS.ACTION_ICON_SIZE_PX}
            />
            <Text
              className={`${DOSSIER_CARD_STYLES.ACTION_BUTTON_TEXT} ${draftStyle.buttonTextClassName}`}
              ellipsizeMode='tail'
              numberOfLines={DOSSIER_CARD_DIMENSIONS.SINGLE_LINE}
            >
              {esCR.history.cards.printButton}
            </Text>
          </Pressable>
        )}
      </View>

      <View className={DOSSIER_CARD_STYLES.FOOTER_ROW}>
        <View className={DOSSIER_CARD_STYLES.FOOTER_DATE_ROW}>
          <Calendar
            accessible={false}
            color={DOSSIER_CARD_COLORS.SECONDARY_TEXT}
            importantForAccessibility='no'
            size={DOSSIER_CARD_DIMENSIONS.FOOTER_ICON_SIZE_PX}
          />
          <Text
            className={DOSSIER_CARD_STYLES.FOOTER_DATE_TEXT}
            ellipsizeMode='tail'
            numberOfLines={DOSSIER_CARD_DIMENSIONS.SINGLE_LINE}
          >
            {footerDateDisplay}
          </Text>
        </View>

        <Pressable
          accessibilityLabel={viewDossierA11yLabel}
          accessibilityRole='button'
          accessible={true}
          className={DOSSIER_CARD_STYLES.VIEW_DOSSIER_BUTTON}
          onPress={handlePressViewDossier}
          testID={viewDossierTestId}
        >
          <Text
            className={DOSSIER_CARD_STYLES.VIEW_DOSSIER_TEXT}
            ellipsizeMode='tail'
            numberOfLines={DOSSIER_CARD_DIMENSIONS.SINGLE_LINE}
          >
            {esCR.history.cards.viewDossierButton}
          </Text>
          <ChevronRight
            accessible={false}
            color={DOSSIER_CARD_COLORS.PRIMARY_TEXT}
            importantForAccessibility='no'
            size={DOSSIER_CARD_DIMENSIONS.CHEVRON_ICON_SIZE_PX}
          />
        </Pressable>
      </View>
    </View>
  );
};

export const DossierCard = React.memo(DossierCardComponent);

DossierCard.displayName = 'DossierCard';
