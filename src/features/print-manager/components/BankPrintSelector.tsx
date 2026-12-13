import { ChevronRight } from 'lucide-react-native';
import React, { useCallback, useMemo, useRef } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';
import { CheckmarkIcon } from '@/shared/ui';
import {
  BANK_PRINT_SELECTOR_COLORS,
  BANK_PRINT_SELECTOR_COPY,
  BANK_PRINT_SELECTOR_DIMENSIONS,
  BANK_PRINT_SELECTOR_INTERNAL_STRINGS,
  BANK_PRINT_SELECTOR_STYLES,
  BANK_PRINT_SELECTOR_TEST_IDS,
  buildBankCardTestId,
} from '../constants';
import type {
  BankPrintSelectorProps,
  PrintManagerBankId,
  PrintManagerBankOption,
} from '../types';

const selectorStyles = StyleSheet.create({
  scrollCueShadow: {
    elevation: BANK_PRINT_SELECTOR_DIMENSIONS.SHADOW_ELEVATION_DP,
    shadowColor: BANK_PRINT_SELECTOR_COLORS.SHADOW,
    shadowOffset: {
      height: BANK_PRINT_SELECTOR_DIMENSIONS.SHADOW_OFFSET_Y_PX,
      width: BANK_PRINT_SELECTOR_DIMENSIONS.SHADOW_OFFSET_X_PX,
    },
    shadowOpacity: BANK_PRINT_SELECTOR_DIMENSIONS.SHADOW_OPACITY_RATIO,
    shadowRadius: BANK_PRINT_SELECTOR_DIMENSIONS.SHADOW_RADIUS_PX,
  },
});

const formatBankPageCountLabel = (pageCount: number): string => {
  if (pageCount === BANK_PRINT_SELECTOR_DIMENSIONS.SINGULAR_PAGE_COUNT) {
    return BANK_PRINT_SELECTOR_COPY.PAGE_COUNT_SINGULAR;
  }

  return BANK_PRINT_SELECTOR_COPY.PAGE_COUNT_PLURAL_TEMPLATE.replace(
    BANK_PRINT_SELECTOR_INTERNAL_STRINGS.COUNT_TOKEN,
    String(pageCount),
  );
};

const formatBankCardA11yLabel = (
  bankLabel: string,
  pageCountLabel: string,
): string =>
  BANK_PRINT_SELECTOR_COPY.CARD_A11Y_TEMPLATE.replace(
    BANK_PRINT_SELECTOR_INTERNAL_STRINGS.BANK_TOKEN,
    bankLabel,
  ).replace(BANK_PRINT_SELECTOR_INTERNAL_STRINGS.PAGES_TOKEN, pageCountLabel);

interface BankOptionCardProps {
  bank: PrintManagerBankOption;
  cardTestId: string;
  checkboxTestId: string;
  disabled: boolean;
  isSelected: boolean;
  onToggleBank: (bankId: PrintManagerBankId) => void;
}

const BankOptionCard = React.memo(
  ({
    bank,
    cardTestId,
    checkboxTestId,
    disabled,
    isSelected,
    onToggleBank,
  }: BankOptionCardProps): React.JSX.Element => {
    const pageCountLabel = formatBankPageCountLabel(bank.pageCount);
    const cardA11yLabel = formatBankCardA11yLabel(bank.label, pageCountLabel);

    const cardClassName = [
      BANK_PRINT_SELECTOR_STYLES.CARD_BASE,
      isSelected
        ? BANK_PRINT_SELECTOR_STYLES.CARD_SELECTED
        : BANK_PRINT_SELECTOR_STYLES.CARD_UNSELECTED,
      disabled ? BANK_PRINT_SELECTOR_STYLES.CARD_DISABLED : null,
    ]
      .filter(Boolean)
      .join(BANK_PRINT_SELECTOR_INTERNAL_STRINGS.SPACE);

    const checkboxClassName = `${BANK_PRINT_SELECTOR_STYLES.CHECKBOX_BASE} ${
      isSelected
        ? BANK_PRINT_SELECTOR_STYLES.CHECKBOX_SELECTED
        : BANK_PRINT_SELECTOR_STYLES.CHECKBOX_UNSELECTED
    }`;

    const monogramContainerClassName = `${BANK_PRINT_SELECTOR_STYLES.MONOGRAM_BADGE_BASE} ${
      isSelected
        ? BANK_PRINT_SELECTOR_STYLES.MONOGRAM_BADGE_SELECTED
        : BANK_PRINT_SELECTOR_STYLES.MONOGRAM_BADGE_UNSELECTED
    }`;

    const monogramTextClassName = `${BANK_PRINT_SELECTOR_STYLES.MONOGRAM_TEXT_BASE} ${
      isSelected
        ? BANK_PRINT_SELECTOR_STYLES.MONOGRAM_TEXT_SELECTED
        : BANK_PRINT_SELECTOR_STYLES.MONOGRAM_TEXT_UNSELECTED
    }`;

    const handlePressCard = useCallback((): void => {
      if (disabled) {
        return;
      }

      onToggleBank(bank.code);
    }, [bank.code, disabled, onToggleBank]);

    return (
      <Pressable
        accessibilityLabel={cardA11yLabel}
        accessibilityRole='checkbox'
        accessibilityState={{ checked: isSelected, disabled }}
        accessible={true}
        className={cardClassName}
        disabled={disabled}
        onPress={disabled ? undefined : handlePressCard}
        testID={cardTestId}
      >
        <View className={BANK_PRINT_SELECTOR_STYLES.CARD_TOP_ROW}>
          <View
            className={checkboxClassName}
            testID={checkboxTestId}
          >
            {isSelected ? (
              <CheckmarkIcon
                accessible={false}
                color={BANK_PRINT_SELECTOR_COLORS.CHECKBOX_ICON}
                importantForAccessibility='no'
                size={BANK_PRINT_SELECTOR_DIMENSIONS.CHECKBOX_ICON_SIZE_PX}
                strokeWidth={
                  BANK_PRINT_SELECTOR_DIMENSIONS.CHECKBOX_STROKE_WIDTH
                }
              />
            ) : null}
          </View>

          <View className={monogramContainerClassName}>
            <Text
              className={monogramTextClassName}
              numberOfLines={BANK_PRINT_SELECTOR_DIMENSIONS.SINGLE_LINE}
            >
              {bank.shortCode}
            </Text>
          </View>
        </View>

        <View className={BANK_PRINT_SELECTOR_STYLES.CARD_FOOTER}>
          <Text
            className={BANK_PRINT_SELECTOR_STYLES.CARD_NAME}
            ellipsizeMode='tail'
            numberOfLines={BANK_PRINT_SELECTOR_DIMENSIONS.SINGLE_LINE}
          >
            {bank.label}
          </Text>
          <Text
            className={BANK_PRINT_SELECTOR_STYLES.CARD_PAGE_COUNT}
            ellipsizeMode='tail'
            numberOfLines={BANK_PRINT_SELECTOR_DIMENSIONS.SINGLE_LINE}
          >
            {pageCountLabel}
          </Text>
        </View>
      </Pressable>
    );
  },
);

BankOptionCard.displayName = 'BankOptionCard';

const BankPrintSelectorComponent = ({
  availableBanks,
  className,
  disabled = false,
  isBankSelected,
  onToggleBank,
  selectedBanksBadgeLabel,
  testID,
  testIds,
  totalPagesBadgeLabel,
}: BankPrintSelectorProps): React.JSX.Element => {
  const scrollViewRef = useRef<ScrollViewInstance>(null);
  const scrollOffsetRef = useRef<number>(
    BANK_PRINT_SELECTOR_DIMENSIONS.MIN_SCROLL_OFFSET_PX,
  );

  const safeBanks = useMemo<readonly PrintManagerBankOption[]>(
    () => (Array.isArray(availableBanks) ? availableBanks : []),
    [availableBanks],
  );

  const containerTestId =
    testIds?.container ?? testID ?? BANK_PRINT_SELECTOR_TEST_IDS.CONTAINER;
  const sectionTitleTestId =
    testIds?.sectionTitle ?? BANK_PRINT_SELECTOR_TEST_IDS.SECTION_TITLE;
  const selectedBadgeTestId =
    testIds?.selectedBadge ?? BANK_PRINT_SELECTOR_TEST_IDS.SELECTED_BADGE;
  const totalPagesBadgeTestId =
    testIds?.totalPagesBadge ?? BANK_PRINT_SELECTOR_TEST_IDS.TOTAL_PAGES_BADGE;
  const scrollViewTestId =
    testIds?.scrollView ?? BANK_PRINT_SELECTOR_TEST_IDS.SCROLL_VIEW;
  const scrollCueButtonTestId =
    testIds?.scrollCueButton ?? BANK_PRINT_SELECTOR_TEST_IDS.SCROLL_CUE_BUTTON;
  const emptyStateTestId =
    testIds?.emptyState ?? BANK_PRINT_SELECTOR_TEST_IDS.EMPTY_STATE;
  const cardPrefix =
    testIds?.cardPrefix ?? BANK_PRINT_SELECTOR_TEST_IDS.CARD_PREFIX;
  const checkboxPrefix =
    testIds?.checkboxPrefix ?? BANK_PRINT_SELECTOR_TEST_IDS.CHECKBOX_PREFIX;

  const containerClassName = [BANK_PRINT_SELECTOR_STYLES.CONTAINER, className]
    .filter(Boolean)
    .join(BANK_PRINT_SELECTOR_INTERNAL_STRINGS.SPACE);

  const scrollCueButtonClassName = disabled
    ? `${BANK_PRINT_SELECTOR_STYLES.SCROLL_CUE_BUTTON} ${BANK_PRINT_SELECTOR_STYLES.SCROLL_CUE_BUTTON_DISABLED}`
    : BANK_PRINT_SELECTOR_STYLES.SCROLL_CUE_BUTTON;

  const shouldShowScrollCue =
    safeBanks.length >
    BANK_PRINT_SELECTOR_DIMENSIONS.SCROLL_CUE_MIN_BANKS_COUNT;

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>): void => {
      const rawOffsetX = event?.nativeEvent?.contentOffset?.x;
      if (typeof rawOffsetX !== 'number' || !Number.isFinite(rawOffsetX)) {
        return;
      }

      scrollOffsetRef.current = Math.max(
        BANK_PRINT_SELECTOR_DIMENSIONS.MIN_SCROLL_OFFSET_PX,
        rawOffsetX,
      );
    },
    [],
  );

  const handleScrollForward = useCallback((): void => {
    if (disabled || !scrollViewRef.current) {
      return;
    }

    const nextOffset =
      scrollOffsetRef.current + BANK_PRINT_SELECTOR_DIMENSIONS.SCROLL_STEP_PX;
    scrollOffsetRef.current = nextOffset;
    scrollViewRef.current.scrollTo?.({ animated: true, x: nextOffset });
  }, [disabled]);

  return (
    <View
      className={containerClassName}
      testID={containerTestId}
    >
      <View className={BANK_PRINT_SELECTOR_STYLES.SUMMARY_ROW}>
        <View className={BANK_PRINT_SELECTOR_STYLES.SUMMARY_LEFT}>
          <Text
            className={BANK_PRINT_SELECTOR_STYLES.SECTION_TITLE}
            numberOfLines={BANK_PRINT_SELECTOR_DIMENSIONS.SINGLE_LINE}
            testID={sectionTitleTestId}
          >
            {BANK_PRINT_SELECTOR_COPY.SECTION_TITLE}
          </Text>
          <View
            className={BANK_PRINT_SELECTOR_STYLES.SELECTED_BADGE}
            testID={selectedBadgeTestId}
          >
            <Text
              className={BANK_PRINT_SELECTOR_STYLES.SELECTED_BADGE_TEXT}
              numberOfLines={BANK_PRINT_SELECTOR_DIMENSIONS.SINGLE_LINE}
            >
              {selectedBanksBadgeLabel}
            </Text>
          </View>
        </View>

        <Text
          className={BANK_PRINT_SELECTOR_STYLES.TOTAL_PAGES_BADGE}
          numberOfLines={BANK_PRINT_SELECTOR_DIMENSIONS.SINGLE_LINE}
          testID={totalPagesBadgeTestId}
        >
          {totalPagesBadgeLabel}
        </Text>
      </View>

      {safeBanks.length === 0 ? (
        <View
          className={BANK_PRINT_SELECTOR_STYLES.EMPTY_CONTAINER}
          testID={emptyStateTestId}
        >
          <Text className={BANK_PRINT_SELECTOR_STYLES.EMPTY_TEXT}>
            {BANK_PRINT_SELECTOR_COPY.EMPTY_BANKS_MESSAGE}
          </Text>
        </View>
      ) : (
        <View className={BANK_PRINT_SELECTOR_STYLES.LIST_WRAPPER}>
          <ScrollView
            contentContainerClassName={BANK_PRINT_SELECTOR_STYLES.LIST_CONTENT}
            horizontal={true}
            onScroll={handleScroll}
            ref={scrollViewRef}
            scrollEventThrottle={
              BANK_PRINT_SELECTOR_DIMENSIONS.SCROLL_EVENT_THROTTLE_MS
            }
            showsHorizontalScrollIndicator={false}
            testID={scrollViewTestId}
          >
            {safeBanks.map((bank) => (
              <BankOptionCard
                bank={bank}
                cardTestId={buildBankCardTestId(cardPrefix, bank.code)}
                checkboxTestId={buildBankCardTestId(checkboxPrefix, bank.code)}
                disabled={disabled}
                isSelected={isBankSelected(bank.code)}
                key={bank.code}
                onToggleBank={onToggleBank}
              />
            ))}
          </ScrollView>

          {shouldShowScrollCue ? (
            <View
              className={BANK_PRINT_SELECTOR_STYLES.SCROLL_CUE_OVERLAY}
              pointerEvents='box-none'
            >
              <Pressable
                accessibilityLabel={
                  BANK_PRINT_SELECTOR_COPY.SCROLL_RIGHT_ACCESSIBILITY_LABEL
                }
                accessibilityRole='button'
                accessibilityState={{ disabled }}
                accessible={true}
                className={scrollCueButtonClassName}
                disabled={disabled}
                onPress={disabled ? undefined : handleScrollForward}
                style={selectorStyles.scrollCueShadow}
                testID={scrollCueButtonTestId}
              >
                <ChevronRight
                  accessible={false}
                  color={BANK_PRINT_SELECTOR_COLORS.SCROLL_CUE_ICON}
                  importantForAccessibility='no'
                  size={BANK_PRINT_SELECTOR_DIMENSIONS.CHEVRON_ICON_SIZE_PX}
                  strokeWidth={
                    BANK_PRINT_SELECTOR_DIMENSIONS.CHEVRON_STROKE_WIDTH
                  }
                />
              </Pressable>
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
};

export const BankPrintSelector = React.memo(BankPrintSelectorComponent);

BankPrintSelector.displayName = 'BankPrintSelector';
