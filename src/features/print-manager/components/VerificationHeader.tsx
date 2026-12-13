import React, { useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';
import { CarIcon, CloseIcon } from '@/shared/ui';
import {
  VERIFICATION_HEADER_COLORS,
  VERIFICATION_HEADER_COPY,
  VERIFICATION_HEADER_DIMENSIONS,
  VERIFICATION_HEADER_INTERNAL_STRINGS,
  VERIFICATION_HEADER_STYLES,
  VERIFICATION_HEADER_TEST_IDS,
} from '../constants';
import type { VerificationHeaderProps } from '../types';

const resolveHeaderTitle = (rawTitle?: string): string => {
  if (typeof rawTitle !== 'string') {
    return VERIFICATION_HEADER_COPY.SCREEN_TITLE;
  }

  const trimmed = rawTitle.trim();
  return trimmed.length > 0 ? trimmed : VERIFICATION_HEADER_COPY.SCREEN_TITLE;
};

const VerificationHeaderComponent = ({
  className,
  disabled = false,
  onClose,
  testID,
  testIds,
  title,
}: VerificationHeaderProps): React.JSX.Element => {
  const containerTestId =
    testIds?.container ?? testID ?? VERIFICATION_HEADER_TEST_IDS.CONTAINER;
  const closeButtonTestId =
    testIds?.closeButton ?? VERIFICATION_HEADER_TEST_IDS.CLOSE_BUTTON;
  const titleTestId = testIds?.title ?? VERIFICATION_HEADER_TEST_IDS.TITLE;
  const brandBadgeTestId =
    testIds?.brandBadge ?? VERIFICATION_HEADER_TEST_IDS.BRAND_BADGE;

  const containerClassName = [VERIFICATION_HEADER_STYLES.CONTAINER, className]
    .filter(Boolean)
    .join(VERIFICATION_HEADER_INTERNAL_STRINGS.SPACE);

  const closeButtonClassName = disabled
    ? `${VERIFICATION_HEADER_STYLES.CLOSE_BUTTON} ${VERIFICATION_HEADER_STYLES.CLOSE_BUTTON_DISABLED}`
    : VERIFICATION_HEADER_STYLES.CLOSE_BUTTON;

  const resolvedTitle = resolveHeaderTitle(title);

  const handleClose = useCallback((): void => {
    if (disabled) {
      return;
    }

    onClose();
  }, [disabled, onClose]);

  return (
    <View
      className={containerClassName}
      testID={containerTestId}
    >
      <Pressable
        accessibilityLabel={VERIFICATION_HEADER_COPY.CLOSE_ACCESSIBILITY_LABEL}
        accessibilityRole='button'
        accessibilityState={{ disabled }}
        accessible={true}
        className={closeButtonClassName}
        disabled={disabled}
        onPress={disabled ? undefined : handleClose}
        testID={closeButtonTestId}
      >
        <CloseIcon
          accessible={false}
          color={VERIFICATION_HEADER_COLORS.CLOSE_ICON}
          importantForAccessibility='no'
          size={VERIFICATION_HEADER_DIMENSIONS.CLOSE_ICON_SIZE_PX}
          strokeWidth={VERIFICATION_HEADER_DIMENSIONS.ICON_STROKE_WIDTH}
        />
        <Text
          className={VERIFICATION_HEADER_STYLES.CLOSE_LABEL}
          ellipsizeMode='tail'
          numberOfLines={VERIFICATION_HEADER_DIMENSIONS.SINGLE_LINE}
        >
          {VERIFICATION_HEADER_COPY.CLOSE_LABEL}
        </Text>
      </Pressable>

      <View className={VERIFICATION_HEADER_STYLES.TITLE_CONTAINER}>
        <Text
          accessibilityRole='header'
          className={VERIFICATION_HEADER_STYLES.TITLE_TEXT}
          ellipsizeMode='tail'
          numberOfLines={VERIFICATION_HEADER_DIMENSIONS.SINGLE_LINE}
          testID={titleTestId}
        >
          {resolvedTitle}
        </Text>
      </View>

      <View
        className={VERIFICATION_HEADER_STYLES.BADGE_CONTAINER}
        testID={brandBadgeTestId}
      >
        <CarIcon
          accessible={false}
          color={VERIFICATION_HEADER_COLORS.BADGE_ICON}
          importantForAccessibility='no'
          size={VERIFICATION_HEADER_DIMENSIONS.BADGE_CAR_ICON_SIZE_PX}
          strokeWidth={VERIFICATION_HEADER_DIMENSIONS.ICON_STROKE_WIDTH}
        />
        <Text
          className={VERIFICATION_HEADER_STYLES.BADGE_TEXT}
          numberOfLines={VERIFICATION_HEADER_DIMENSIONS.SINGLE_LINE}
        >
          {VERIFICATION_HEADER_COPY.BRAND_SHORT_LABEL}
        </Text>
      </View>
    </View>
  );
};

export const VerificationHeader = React.memo(VerificationHeaderComponent);

VerificationHeader.displayName = 'VerificationHeader';
