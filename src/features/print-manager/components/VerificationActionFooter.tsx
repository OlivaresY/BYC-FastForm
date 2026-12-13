import { Lock, Pencil, Printer } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import {
  VERIFICATION_ACTION_FOOTER_COLORS,
  VERIFICATION_ACTION_FOOTER_COPY,
  VERIFICATION_ACTION_FOOTER_DIMENSIONS,
  VERIFICATION_ACTION_FOOTER_INTERNAL_STRINGS,
  VERIFICATION_ACTION_FOOTER_STYLES,
  VERIFICATION_ACTION_FOOTER_TEST_IDS,
} from '../constants';
import type { VerificationActionFooterProps } from '../types';

const resolveLockReason = (approvalLockReason?: string | null): string => {
  if (typeof approvalLockReason !== 'string') {
    return VERIFICATION_ACTION_FOOTER_COPY.DEFAULT_LOCK_REASON;
  }

  const trimmed = approvalLockReason.trim();
  return trimmed.length > 0
    ? trimmed
    : VERIFICATION_ACTION_FOOTER_COPY.DEFAULT_LOCK_REASON;
};

const VerificationActionFooterComponent = ({
  approvalLockReason,
  canExecutePrint,
  canPrint,
  className,
  isPrinting,
  onEditData,
  onPrintForms,
  testID,
  testIds,
}: VerificationActionFooterProps): React.JSX.Element => {
  const containerTestId =
    testIds?.container ??
    testID ??
    VERIFICATION_ACTION_FOOTER_TEST_IDS.CONTAINER;
  const lockNoticeTestId =
    testIds?.lockNotice ?? VERIFICATION_ACTION_FOOTER_TEST_IDS.LOCK_NOTICE;
  const lockNoticeTextTestId =
    testIds?.lockNoticeText ??
    VERIFICATION_ACTION_FOOTER_TEST_IDS.LOCK_NOTICE_TEXT;
  const editButtonTestId =
    testIds?.editButton ?? VERIFICATION_ACTION_FOOTER_TEST_IDS.EDIT_BUTTON;
  const editButtonLabelTestId =
    testIds?.editButtonLabel ??
    VERIFICATION_ACTION_FOOTER_TEST_IDS.EDIT_BUTTON_LABEL;
  const printButtonTestId =
    testIds?.printButton ?? VERIFICATION_ACTION_FOOTER_TEST_IDS.PRINT_BUTTON;
  const printButtonLabelTestId =
    testIds?.printButtonLabel ??
    VERIFICATION_ACTION_FOOTER_TEST_IDS.PRINT_BUTTON_LABEL;
  const printSpinnerTestId =
    testIds?.printSpinner ?? VERIFICATION_ACTION_FOOTER_TEST_IDS.PRINT_SPINNER;

  const isPrintDisabled = !canPrint || !canExecutePrint || isPrinting;
  const isPrintingState = canPrint && isPrinting;
  const isPrimaryRedSurface = isPrintingState || !isPrintDisabled;
  const resolvedLockReason = resolveLockReason(approvalLockReason);

  const containerClassName = [
    VERIFICATION_ACTION_FOOTER_STYLES.CONTAINER,
    className,
  ]
    .filter(Boolean)
    .join(VERIFICATION_ACTION_FOOTER_INTERNAL_STRINGS.SPACE);

  const editButtonClassName = [
    VERIFICATION_ACTION_FOOTER_STYLES.BUTTON_BASE,
    VERIFICATION_ACTION_FOOTER_STYLES.EDIT_BUTTON,
    isPrinting ? VERIFICATION_ACTION_FOOTER_STYLES.EDIT_BUTTON_DISABLED : null,
  ]
    .filter(Boolean)
    .join(VERIFICATION_ACTION_FOOTER_INTERNAL_STRINGS.SPACE);

  const printVariantClassName = isPrintingState
    ? VERIFICATION_ACTION_FOOTER_STYLES.PRINT_BUTTON_PRINTING
    : isPrintDisabled
      ? VERIFICATION_ACTION_FOOTER_STYLES.PRINT_BUTTON_DISABLED
      : VERIFICATION_ACTION_FOOTER_STYLES.PRINT_BUTTON_ACTIVE;

  const printButtonClassName = `${VERIFICATION_ACTION_FOOTER_STYLES.BUTTON_BASE} ${printVariantClassName}`;

  const printButtonLabelClassName = isPrimaryRedSurface
    ? VERIFICATION_ACTION_FOOTER_STYLES.PRINT_BUTTON_LABEL_ACTIVE
    : VERIFICATION_ACTION_FOOTER_STYLES.PRINT_BUTTON_LABEL_DISABLED;

  const printButtonLabel = isPrintingState
    ? VERIFICATION_ACTION_FOOTER_COPY.PRINT_IN_PROGRESS_LABEL
    : VERIFICATION_ACTION_FOOTER_COPY.PRINT_FORMS_LABEL;

  const handleEditData = useCallback((): void => {
    if (isPrinting) {
      return;
    }

    onEditData();
  }, [isPrinting, onEditData]);

  const handlePrintForms = useCallback((): void => {
    if (isPrintDisabled) {
      return;
    }

    onPrintForms();
  }, [isPrintDisabled, onPrintForms]);

  const renderPrintLeadingGraphic = (): React.JSX.Element => {
    if (!canPrint) {
      return (
        <Lock
          accessible={false}
          color={VERIFICATION_ACTION_FOOTER_COLORS.PRINT_DISABLED_ICON}
          importantForAccessibility='no'
          size={VERIFICATION_ACTION_FOOTER_DIMENSIONS.BUTTON_ICON_SIZE_PX}
          strokeWidth={VERIFICATION_ACTION_FOOTER_DIMENSIONS.ICON_STROKE_WIDTH}
        />
      );
    }

    if (isPrintingState) {
      return (
        <View className={VERIFICATION_ACTION_FOOTER_STYLES.SPINNER_CONTAINER}>
          <ActivityIndicator
            accessible={false}
            color={VERIFICATION_ACTION_FOOTER_COLORS.SPINNER}
            importantForAccessibility='no'
            size='small'
            testID={printSpinnerTestId}
          />
        </View>
      );
    }

    return (
      <Printer
        accessible={false}
        color={
          canExecutePrint
            ? VERIFICATION_ACTION_FOOTER_COLORS.PRINT_ACTIVE_ICON
            : VERIFICATION_ACTION_FOOTER_COLORS.PRINT_DISABLED_ICON
        }
        importantForAccessibility='no'
        size={VERIFICATION_ACTION_FOOTER_DIMENSIONS.BUTTON_ICON_SIZE_PX}
        strokeWidth={VERIFICATION_ACTION_FOOTER_DIMENSIONS.ICON_STROKE_WIDTH}
      />
    );
  };

  return (
    <View
      className={containerClassName}
      testID={containerTestId}
    >
      {!canPrint ? (
        <View
          accessible={true}
          className={VERIFICATION_ACTION_FOOTER_STYLES.LOCK_NOTICE_BANNER}
          testID={lockNoticeTestId}
        >
          <Lock
            accessible={false}
            color={VERIFICATION_ACTION_FOOTER_COLORS.LOCK_NOTICE_ICON}
            importantForAccessibility='no'
            size={
              VERIFICATION_ACTION_FOOTER_DIMENSIONS.LOCK_NOTICE_ICON_SIZE_PX
            }
            strokeWidth={
              VERIFICATION_ACTION_FOOTER_DIMENSIONS.ICON_STROKE_WIDTH
            }
          />
          <Text
            className={VERIFICATION_ACTION_FOOTER_STYLES.LOCK_NOTICE_TEXT}
            ellipsizeMode='tail'
            numberOfLines={
              VERIFICATION_ACTION_FOOTER_DIMENSIONS.LOCK_NOTICE_MAX_LINES
            }
            testID={lockNoticeTextTestId}
          >
            {resolvedLockReason}
          </Text>
        </View>
      ) : null}

      <View className={VERIFICATION_ACTION_FOOTER_STYLES.ACTIONS_ROW}>
        <Pressable
          accessibilityLabel={VERIFICATION_ACTION_FOOTER_COPY.EDIT_DATA_LABEL}
          accessibilityRole='button'
          accessibilityState={{ disabled: isPrinting }}
          accessible={true}
          className={editButtonClassName}
          disabled={isPrinting}
          onPress={isPrinting ? undefined : handleEditData}
          testID={editButtonTestId}
        >
          <Pencil
            accessible={false}
            color={VERIFICATION_ACTION_FOOTER_COLORS.EDIT_ICON}
            importantForAccessibility='no'
            size={VERIFICATION_ACTION_FOOTER_DIMENSIONS.BUTTON_ICON_SIZE_PX}
            strokeWidth={
              VERIFICATION_ACTION_FOOTER_DIMENSIONS.ICON_STROKE_WIDTH
            }
          />
          <Text
            className={VERIFICATION_ACTION_FOOTER_STYLES.EDIT_BUTTON_LABEL}
            ellipsizeMode='tail'
            numberOfLines={VERIFICATION_ACTION_FOOTER_DIMENSIONS.SINGLE_LINE}
            testID={editButtonLabelTestId}
          >
            {VERIFICATION_ACTION_FOOTER_COPY.EDIT_DATA_LABEL}
          </Text>
        </Pressable>

        <Pressable
          accessibilityHint={!canPrint ? resolvedLockReason : undefined}
          accessibilityLabel={printButtonLabel}
          accessibilityRole='button'
          accessibilityState={{
            busy: isPrintingState,
            disabled: isPrintDisabled,
          }}
          accessible={true}
          className={printButtonClassName}
          disabled={isPrintDisabled}
          onPress={isPrintDisabled ? undefined : handlePrintForms}
          testID={printButtonTestId}
        >
          {renderPrintLeadingGraphic()}
          <Text
            className={printButtonLabelClassName}
            ellipsizeMode='tail'
            numberOfLines={VERIFICATION_ACTION_FOOTER_DIMENSIONS.SINGLE_LINE}
            testID={printButtonLabelTestId}
          >
            {printButtonLabel}
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

export const VerificationActionFooter = React.memo(
  VerificationActionFooterComponent,
);

VerificationActionFooter.displayName = 'VerificationActionFooter';
