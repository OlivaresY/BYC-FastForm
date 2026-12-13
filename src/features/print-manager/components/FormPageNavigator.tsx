import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';
import { CheckmarkIcon } from '@/shared/ui';
import {
  FORM_PAGE_NAVIGATOR_COLORS,
  FORM_PAGE_NAVIGATOR_COPY,
  FORM_PAGE_NAVIGATOR_DIMENSIONS,
  FORM_PAGE_NAVIGATOR_INTERNAL_STRINGS,
  FORM_PAGE_NAVIGATOR_STYLES,
  FORM_PAGE_NAVIGATOR_TEST_IDS,
} from '../constants';
import type { FormPageNavigatorProps } from '../types';

const FormPageNavigatorComponent = ({
  canGoNext,
  canGoPrevious,
  className,
  currentPageTitle,
  disabled = false,
  onNextPage,
  onPreviousPage,
  onTogglePrintCurrentPageOnly,
  pageCounterLabel,
  printCurrentPageOnly,
  testID,
  testIds,
}: FormPageNavigatorProps): React.JSX.Element => {
  const containerTestId =
    testIds?.container ?? testID ?? FORM_PAGE_NAVIGATOR_TEST_IDS.CONTAINER;
  const paginationCardTestId =
    testIds?.paginationCard ?? FORM_PAGE_NAVIGATOR_TEST_IDS.PAGINATION_CARD;
  const previousButtonTestId =
    testIds?.previousButton ?? FORM_PAGE_NAVIGATOR_TEST_IDS.PREVIOUS_BUTTON;
  const nextButtonTestId =
    testIds?.nextButton ?? FORM_PAGE_NAVIGATOR_TEST_IDS.NEXT_BUTTON;
  const pageTitleTestId =
    testIds?.pageTitle ?? FORM_PAGE_NAVIGATOR_TEST_IDS.PAGE_TITLE;
  const pageCounterTestId =
    testIds?.pageCounter ?? FORM_PAGE_NAVIGATOR_TEST_IDS.PAGE_COUNTER;
  const singlePageToggleTestId =
    testIds?.singlePageToggle ??
    FORM_PAGE_NAVIGATOR_TEST_IDS.SINGLE_PAGE_TOGGLE;
  const checkboxTestId =
    testIds?.checkbox ?? FORM_PAGE_NAVIGATOR_TEST_IDS.CHECKBOX;
  const singlePageToggleLabelTestId =
    testIds?.singlePageToggleLabel ??
    FORM_PAGE_NAVIGATOR_TEST_IDS.SINGLE_PAGE_TOGGLE_LABEL;

  const isPreviousDisabled = disabled || !canGoPrevious;
  const isNextDisabled = disabled || !canGoNext;

  const containerClassName = [FORM_PAGE_NAVIGATOR_STYLES.CONTAINER, className]
    .filter(Boolean)
    .join(FORM_PAGE_NAVIGATOR_INTERNAL_STRINGS.SPACE);

  const previousButtonClassName = isPreviousDisabled
    ? `${FORM_PAGE_NAVIGATOR_STYLES.NAV_BUTTON_BASE} ${FORM_PAGE_NAVIGATOR_STYLES.NAV_BUTTON_DISABLED}`
    : FORM_PAGE_NAVIGATOR_STYLES.NAV_BUTTON_BASE;

  const nextButtonClassName = isNextDisabled
    ? `${FORM_PAGE_NAVIGATOR_STYLES.NAV_BUTTON_BASE} ${FORM_PAGE_NAVIGATOR_STYLES.NAV_BUTTON_DISABLED}`
    : FORM_PAGE_NAVIGATOR_STYLES.NAV_BUTTON_BASE;

  const singlePagePillClassName = [
    FORM_PAGE_NAVIGATOR_STYLES.SINGLE_PAGE_PILL_BASE,
    printCurrentPageOnly
      ? FORM_PAGE_NAVIGATOR_STYLES.SINGLE_PAGE_PILL_CHECKED
      : FORM_PAGE_NAVIGATOR_STYLES.SINGLE_PAGE_PILL_UNCHECKED,
    disabled ? FORM_PAGE_NAVIGATOR_STYLES.SINGLE_PAGE_PILL_DISABLED : null,
  ]
    .filter(Boolean)
    .join(FORM_PAGE_NAVIGATOR_INTERNAL_STRINGS.SPACE);

  const checkboxClassName = `${FORM_PAGE_NAVIGATOR_STYLES.CHECKBOX_BASE} ${
    printCurrentPageOnly
      ? FORM_PAGE_NAVIGATOR_STYLES.CHECKBOX_CHECKED
      : FORM_PAGE_NAVIGATOR_STYLES.CHECKBOX_UNCHECKED
  }`;

  const handlePreviousPage = useCallback((): void => {
    if (isPreviousDisabled) {
      return;
    }

    onPreviousPage();
  }, [isPreviousDisabled, onPreviousPage]);

  const handleNextPage = useCallback((): void => {
    if (isNextDisabled) {
      return;
    }

    onNextPage();
  }, [isNextDisabled, onNextPage]);

  const handleToggleSinglePage = useCallback((): void => {
    if (disabled) {
      return;
    }

    onTogglePrintCurrentPageOnly();
  }, [disabled, onTogglePrintCurrentPageOnly]);

  return (
    <View
      className={containerClassName}
      testID={containerTestId}
    >
      <View
        className={FORM_PAGE_NAVIGATOR_STYLES.PAGINATION_CARD}
        testID={paginationCardTestId}
      >
        <Pressable
          accessibilityLabel={FORM_PAGE_NAVIGATOR_COPY.PREVIOUS_PAGE_A11Y}
          accessibilityRole='button'
          accessibilityState={{ disabled: isPreviousDisabled }}
          accessible={true}
          className={previousButtonClassName}
          disabled={isPreviousDisabled}
          onPress={isPreviousDisabled ? undefined : handlePreviousPage}
          testID={previousButtonTestId}
        >
          <ChevronLeft
            accessible={false}
            color={
              isPreviousDisabled
                ? FORM_PAGE_NAVIGATOR_COLORS.CHEVRON_DISABLED
                : FORM_PAGE_NAVIGATOR_COLORS.CHEVRON_ACTIVE
            }
            importantForAccessibility='no'
            size={FORM_PAGE_NAVIGATOR_DIMENSIONS.CHEVRON_ICON_SIZE_PX}
            strokeWidth={FORM_PAGE_NAVIGATOR_DIMENSIONS.CHEVRON_STROKE_WIDTH}
          />
        </Pressable>

        <View className={FORM_PAGE_NAVIGATOR_STYLES.TITLE_ROW}>
          <Text
            className={FORM_PAGE_NAVIGATOR_STYLES.TITLE_TEXT}
            ellipsizeMode='tail'
            numberOfLines={FORM_PAGE_NAVIGATOR_DIMENSIONS.TITLE_LINES}
            testID={pageTitleTestId}
          >
            {currentPageTitle}
          </Text>

          <View
            className={FORM_PAGE_NAVIGATOR_STYLES.COUNTER_BADGE}
            testID={pageCounterTestId}
          >
            <Text
              className={FORM_PAGE_NAVIGATOR_STYLES.COUNTER_TEXT}
              numberOfLines={FORM_PAGE_NAVIGATOR_DIMENSIONS.COUNTER_LINES}
            >
              {pageCounterLabel}
            </Text>
          </View>
        </View>

        <Pressable
          accessibilityLabel={FORM_PAGE_NAVIGATOR_COPY.NEXT_PAGE_A11Y}
          accessibilityRole='button'
          accessibilityState={{ disabled: isNextDisabled }}
          accessible={true}
          className={nextButtonClassName}
          disabled={isNextDisabled}
          onPress={isNextDisabled ? undefined : handleNextPage}
          testID={nextButtonTestId}
        >
          <ChevronRight
            accessible={false}
            color={
              isNextDisabled
                ? FORM_PAGE_NAVIGATOR_COLORS.CHEVRON_DISABLED
                : FORM_PAGE_NAVIGATOR_COLORS.CHEVRON_ACTIVE
            }
            importantForAccessibility='no'
            size={FORM_PAGE_NAVIGATOR_DIMENSIONS.CHEVRON_ICON_SIZE_PX}
            strokeWidth={FORM_PAGE_NAVIGATOR_DIMENSIONS.CHEVRON_STROKE_WIDTH}
          />
        </Pressable>
      </View>

      <Pressable
        accessibilityLabel={
          FORM_PAGE_NAVIGATOR_COPY.PRINT_CURRENT_PAGE_ONLY_LABEL
        }
        accessibilityRole='checkbox'
        accessibilityState={{
          checked: printCurrentPageOnly,
          disabled,
        }}
        accessible={true}
        className={singlePagePillClassName}
        disabled={disabled}
        onPress={disabled ? undefined : handleToggleSinglePage}
        testID={singlePageToggleTestId}
      >
        <View
          className={checkboxClassName}
          testID={checkboxTestId}
        >
          {printCurrentPageOnly ? (
            <CheckmarkIcon
              accessible={false}
              color={FORM_PAGE_NAVIGATOR_COLORS.CHECKBOX_ICON}
              importantForAccessibility='no'
              size={FORM_PAGE_NAVIGATOR_DIMENSIONS.CHECKBOX_ICON_SIZE_PX}
              strokeWidth={FORM_PAGE_NAVIGATOR_DIMENSIONS.CHECKBOX_STROKE_WIDTH}
            />
          ) : null}
        </View>

        <Text
          className={FORM_PAGE_NAVIGATOR_STYLES.SINGLE_PAGE_PILL_TEXT}
          ellipsizeMode='tail'
          numberOfLines={FORM_PAGE_NAVIGATOR_DIMENSIONS.LABEL_MAX_LINES}
          testID={singlePageToggleLabelTestId}
        >
          {FORM_PAGE_NAVIGATOR_COPY.PRINT_CURRENT_PAGE_ONLY_LABEL}
        </Text>
      </Pressable>
    </View>
  );
};

export const FormPageNavigator = React.memo(FormPageNavigatorComponent);

FormPageNavigator.displayName = 'FormPageNavigator';
