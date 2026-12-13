import type React from 'react';
import { esCR } from '@/shared/i18n';
import {
  FORM_PAGE_NAVIGATOR_COPY,
  FORM_PAGE_NAVIGATOR_DIMENSIONS,
  FORM_PAGE_NAVIGATOR_STYLES,
  PRINT_MANAGER_PAGE_COUNTS,
  PRINT_MANAGER_PAGE_NUMBERS,
  PRINT_MANAGER_TEMPLATE_TOKENS,
} from '../../constants';
import type { FormPageNavigatorProps } from '../../types';
import { FormPageNavigatorPageObject } from './FormPageNavigator.po';

jest.mock('lucide-react-native', () => {
  const MockReact = jest.requireActual<typeof import('react')>('react');
  const { View: MockView } =
    jest.requireActual<typeof import('react-native')>('react-native');

  const createMockIcon =
    (iconName: string) =>
    (props?: {
      accessible?: boolean;
      color?: string;
      importantForAccessibility?: string;
      size?: number;
      strokeWidth?: number;
    }) => {
      const viewProps = {
        accessible: props?.accessible,
        color: props?.color,
        iconName,
        importantForAccessibility: props?.importantForAccessibility,
        size: props?.size,
        strokeWidth: props?.strokeWidth,
      } as React.ComponentProps<typeof MockView> & {
        color?: string;
        iconName?: string;
        size?: number;
        strokeWidth?: number;
      };

      return MockReact.createElement(MockView, viewProps);
    };

  return {
    ChevronLeft: createMockIcon('ChevronLeft'),
    ChevronRight: createMockIcon('ChevronRight'),
  };
});

const formatCounter = (current: number): string =>
  esCR.printManager.header.pageCounterTemplate
    .replace(PRINT_MANAGER_TEMPLATE_TOKENS.CURRENT, String(current))
    .replace(
      PRINT_MANAGER_TEMPLATE_TOKENS.TOTAL,
      String(PRINT_MANAGER_PAGE_COUNTS.TOTAL_PAGES_COUNT),
    );

const COUNTER_PAGE_ONE = formatCounter(PRINT_MANAGER_PAGE_NUMBERS.MIN_PAGE);
const COUNTER_PAGE_FOUR = formatCounter(PRINT_MANAGER_PAGE_NUMBERS.MAX_PAGE);

const createNavigatorProps = (
  overrides: Partial<FormPageNavigatorProps> = {},
): FormPageNavigatorProps => ({
  canGoNext: true,
  canGoPrevious: false,
  currentPageTitle: esCR.printManager.pages.physical.page1,
  onNextPage: jest.fn(),
  onPreviousPage: jest.fn(),
  onTogglePrintCurrentPageOnly: jest.fn(),
  pageCounterLabel: COUNTER_PAGE_ONE,
  printCurrentPageOnly: false,
  ...overrides,
});

describe('FormPageNavigator Component', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders pagination card, title, counter badge, and unchecked single-page pill', () => {
    const page = FormPageNavigatorPageObject.render(createNavigatorProps());

    expect(page.container).toBeTruthy();
    expect(page.paginationCard).toBeTruthy();
    expect(page.paginationCard.props.className).toBe(
      FORM_PAGE_NAVIGATOR_STYLES.PAGINATION_CARD,
    );
    expect(page.getPageTitleText()).toBe(esCR.printManager.pages.physical.page1);
    expect(page.pageTitle.props.className).toBe(
      FORM_PAGE_NAVIGATOR_STYLES.TITLE_TEXT,
    );
    expect(page.pageTitle.props.numberOfLines).toBe(
      FORM_PAGE_NAVIGATOR_DIMENSIONS.TITLE_LINES,
    );
    expect(page.getPageCounterText()).toBe(COUNTER_PAGE_ONE);

    expect(page.previousButton.props.accessible).toBe(true);
    expect(page.previousButton.props.accessibilityRole).toBe('button');
    expect(page.previousButton.props.accessibilityLabel).toBe(
      FORM_PAGE_NAVIGATOR_COPY.PREVIOUS_PAGE_A11Y,
    );
    expect(page.previousButton.props.className).toContain('min-h-[48px]');
    expect(page.previousButton.props.className).toContain('min-w-[48px]');

    expect(page.nextButton.props.accessible).toBe(true);
    expect(page.nextButton.props.accessibilityRole).toBe('button');
    expect(page.nextButton.props.accessibilityLabel).toBe(
      FORM_PAGE_NAVIGATOR_COPY.NEXT_PAGE_A11Y,
    );
    expect(page.nextButton.props.className).toContain('min-h-[48px]');
    expect(page.nextButton.props.className).toContain('min-w-[48px]');

    expect(page.singlePageToggle.props.accessible).toBe(true);
    expect(page.singlePageToggle.props.accessibilityRole).toBe('checkbox');
    expect(page.singlePageToggle.props.accessibilityState).toEqual({
      checked: false,
      disabled: false,
    });
    expect(page.singlePageToggle.props.className).toContain('min-h-[48px]');
    expect(page.getSinglePageLabelText()).toBe(
      esCR.printManager.actions.printCurrentPageOnly,
    );
    expect(page.getCheckboxSvgCount()).toBe(0);
  });

  it('enforces canGoPrevious and canGoNext boundaries cleanly', () => {
    const onPreviousPage = jest.fn();
    const onNextPage = jest.fn();
    const page = FormPageNavigatorPageObject.render(
      createNavigatorProps({
        canGoNext: true,
        canGoPrevious: false,
        onNextPage,
        onPreviousPage,
      }),
    );

    expect(page.previousButton.props.accessibilityState).toEqual({
      disabled: true,
    });
    expect(page.nextButton.props.accessibilityState).toEqual({
      disabled: false,
    });

    page.pressPreviousPage().pressNextPage();

    expect(onPreviousPage).not.toHaveBeenCalled();
    expect(onNextPage).toHaveBeenCalledTimes(1);

    page.rerender(
      createNavigatorProps({
        canGoNext: false,
        canGoPrevious: true,
        currentPageTitle: esCR.printManager.pages.legal.page4,
        onNextPage,
        onPreviousPage,
        pageCounterLabel: COUNTER_PAGE_FOUR,
      }),
    );

    expect(page.getPageTitleText()).toBe(esCR.printManager.pages.legal.page4);
    expect(page.getPageCounterText()).toBe(COUNTER_PAGE_FOUR);
    expect(page.previousButton.props.accessibilityState).toEqual({
      disabled: false,
    });
    expect(page.nextButton.props.accessibilityState).toEqual({
      disabled: true,
    });

    page.pressNextPage().pressPreviousPage();

    expect(onNextPage).toHaveBeenCalledTimes(1);
    expect(onPreviousPage).toHaveBeenCalledTimes(1);
  });

  it('toggles single-page mode checkbox and reflects checked checkmark state', () => {
    const onTogglePrintCurrentPageOnly = jest.fn();
    const page = FormPageNavigatorPageObject.render(
      createNavigatorProps({
        onTogglePrintCurrentPageOnly,
        printCurrentPageOnly: false,
      }),
    );

    page.toggleSinglePage();

    expect(onTogglePrintCurrentPageOnly).toHaveBeenCalledTimes(1);
    expect(page.singlePageToggle.props.className).toContain(
      FORM_PAGE_NAVIGATOR_STYLES.SINGLE_PAGE_PILL_UNCHECKED,
    );

    page.rerender(
      createNavigatorProps({
        onTogglePrintCurrentPageOnly,
        printCurrentPageOnly: true,
      }),
    );

    expect(page.singlePageToggle.props.accessibilityState).toEqual({
      checked: true,
      disabled: false,
    });
    expect(page.singlePageToggle.props.className).toContain(
      FORM_PAGE_NAVIGATOR_STYLES.SINGLE_PAGE_PILL_CHECKED,
    );
    expect(page.checkbox.props.className).toContain(
      FORM_PAGE_NAVIGATOR_STYLES.CHECKBOX_CHECKED,
    );
    expect(page.getCheckboxSvgCount()).toBe(1);
  });

  it('disables all navigation and toggle actions when disabled is true', () => {
    const onPreviousPage = jest.fn();
    const onNextPage = jest.fn();
    const onTogglePrintCurrentPageOnly = jest.fn();

    const page = FormPageNavigatorPageObject.render(
      createNavigatorProps({
        canGoNext: true,
        canGoPrevious: true,
        disabled: true,
        onNextPage,
        onPreviousPage,
        onTogglePrintCurrentPageOnly,
      }),
    );

    expect(page.previousButton.props.accessibilityState).toEqual({
      disabled: true,
    });
    expect(page.nextButton.props.accessibilityState).toEqual({
      disabled: true,
    });
    expect(page.singlePageToggle.props.accessibilityState).toEqual({
      checked: false,
      disabled: true,
    });
    expect(page.singlePageToggle.props.className).toContain(
      FORM_PAGE_NAVIGATOR_STYLES.SINGLE_PAGE_PILL_DISABLED,
    );

    page.pressPreviousPage().pressNextPage().toggleSinglePage();

    expect(onPreviousPage).not.toHaveBeenCalled();
    expect(onNextPage).not.toHaveBeenCalled();
    expect(onTogglePrintCurrentPageOnly).not.toHaveBeenCalled();
  });
});
