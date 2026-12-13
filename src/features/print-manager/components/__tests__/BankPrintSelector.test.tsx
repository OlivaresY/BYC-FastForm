import type React from 'react';
import { SELECTED_BANK_CODES } from '@/features/credit-wizard/types';
import { esCR } from '@/shared/i18n';
import {
  BANK_PRINT_SELECTOR_DIMENSIONS,
  BANK_PRINT_SELECTOR_STYLES,
  PRINT_MANAGER_BANK_CONFIG,
  PRINT_MANAGER_PAGE_COUNTS,
  PRINT_MANAGER_TEMPLATE_TOKENS,
} from '../../constants';
import type {
  BankPrintSelectorProps,
  PrintManagerBankId,
  PrintManagerBankOption,
} from '../../types';
import { BankPrintSelectorPageObject } from './BankPrintSelector.po';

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
    ChevronRight: createMockIcon('ChevronRight'),
  };
});

const TWO_BANKS_FIXTURE: readonly PrintManagerBankOption[] = [
  PRINT_MANAGER_BANK_CONFIG[SELECTED_BANK_CODES.BAC],
  {
    ...PRINT_MANAGER_BANK_CONFIG[SELECTED_BANK_CODES.BNCR],
    pageCount: BANK_PRINT_SELECTOR_DIMENSIONS.SINGULAR_PAGE_COUNT,
  },
];

const THREE_BANKS_FIXTURE: readonly PrintManagerBankOption[] = [
  PRINT_MANAGER_BANK_CONFIG[SELECTED_BANK_CODES.BAC],
  PRINT_MANAGER_BANK_CONFIG[SELECTED_BANK_CODES.BNCR],
  PRINT_MANAGER_BANK_CONFIG[SELECTED_BANK_CODES.SCOTIABANK],
];

const TWO_SELECTED_BANKS_COUNT = 2;
const FIVE_TOTAL_PAGES_COUNT = 5;
const SELECTED_BADGE_SAMPLE =
  esCR.printManager.badges.selectedBanksPlural.replace(
    PRINT_MANAGER_TEMPLATE_TOKENS.COUNT,
    String(TWO_SELECTED_BANKS_COUNT),
  );
const TOTAL_PAGES_SAMPLE = esCR.printManager.badges.totalPagesPlural.replace(
  PRINT_MANAGER_TEMPLATE_TOKENS.COUNT,
  String(FIVE_TOTAL_PAGES_COUNT),
);
const BAC_EXPECTED_PAGE_COUNT_LABEL =
  esCR.printManager.banks.pageCountPluralTemplate.replace(
    PRINT_MANAGER_TEMPLATE_TOKENS.COUNT,
    String(PRINT_MANAGER_PAGE_COUNTS.TOTAL_PAGES_COUNT),
  );
const INITIAL_SCROLL_OFFSET_PX = 40;

const createSelectorProps = (
  overrides: Partial<BankPrintSelectorProps> = {},
): BankPrintSelectorProps => ({
  availableBanks: TWO_BANKS_FIXTURE,
  isBankSelected: (bankId: PrintManagerBankId) =>
    bankId === SELECTED_BANK_CODES.BAC,
  onToggleBank: jest.fn(),
  selectedBanksBadgeLabel: SELECTED_BADGE_SAMPLE,
  totalPagesBadgeLabel: TOTAL_PAGES_SAMPLE,
  ...overrides,
});

describe('BankPrintSelector Component', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders summary row and bank cards with selected and unselected visual states', () => {
    const page = BankPrintSelectorPageObject.render(createSelectorProps());

    expect(page.container).toBeTruthy();
    expect(page.sectionTitle.props.numberOfLines).toBe(
      BANK_PRINT_SELECTOR_DIMENSIONS.SINGLE_LINE,
    );
    expect(page.getSectionTitleText()).toBe(esCR.printManager.banks.sectionTitle);
    expect(page.getSelectedBadgeText()).toBe(SELECTED_BADGE_SAMPLE);
    expect(page.getTotalPagesBadgeText()).toBe(TOTAL_PAGES_SAMPLE);
    expect(page.totalPagesBadge.props.numberOfLines).toBe(
      BANK_PRINT_SELECTOR_DIMENSIONS.SINGLE_LINE,
    );

    const bacCard = page.getBankCard(SELECTED_BANK_CODES.BAC);
    const bncCard = page.getBankCard(SELECTED_BANK_CODES.BNCR);

    expect(bacCard.props.accessible).toBe(true);
    expect(bacCard.props.accessibilityRole).toBe('checkbox');
    expect(bacCard.props.accessibilityState).toEqual({
      checked: true,
      disabled: false,
    });
    expect(bacCard.props.className).toContain('min-h-[48px]');
    expect(bacCard.props.className).toContain('min-w-[48px]');
    expect(bacCard.props.className).toContain(
      BANK_PRINT_SELECTOR_STYLES.CARD_SELECTED,
    );
    expect(bacCard.props.className.split(' ')).not.toContain('border');
    expect(
      page.getBankCheckbox(SELECTED_BANK_CODES.BAC).props.className,
    ).toContain(BANK_PRINT_SELECTOR_STYLES.CHECKBOX_SELECTED);
    expect(page.getBankCardTexts(SELECTED_BANK_CODES.BAC)).toEqual([
      esCR.printManager.banks.bac.shortCode,
      esCR.printManager.banks.bac.label,
      BAC_EXPECTED_PAGE_COUNT_LABEL,
    ]);

    expect(bncCard.props.accessibilityState).toEqual({
      checked: false,
      disabled: false,
    });
    expect(bncCard.props.className).toContain(
      BANK_PRINT_SELECTOR_STYLES.CARD_UNSELECTED,
    );
    expect(page.getBankCardTexts(SELECTED_BANK_CODES.BNCR)).toEqual([
      esCR.printManager.banks.bncr.shortCode,
      esCR.printManager.banks.bncr.label,
      esCR.printManager.banks.pageCountSingular,
    ]);
    expect(page.scrollCueButton).toBeNull();
  });

  it('calls onToggleBank when pressing a card and blocks presses when disabled', () => {
    const onToggleBank = jest.fn();
    const page = BankPrintSelectorPageObject.render(
      createSelectorProps({ onToggleBank }),
    );

    page
      .toggleBank(SELECTED_BANK_CODES.BAC)
      .toggleBank(SELECTED_BANK_CODES.BNCR);

    expect(onToggleBank).toHaveBeenCalledTimes(2);
    expect(onToggleBank).toHaveBeenNthCalledWith(1, SELECTED_BANK_CODES.BAC);
    expect(onToggleBank).toHaveBeenNthCalledWith(2, SELECTED_BANK_CODES.BNCR);

    onToggleBank.mockClear();
    page.rerender(
      createSelectorProps({
        disabled: true,
        onToggleBank,
      }),
    );

    expect(page.getBankCard(SELECTED_BANK_CODES.BAC).props.accessibilityState).toEqual({
      checked: true,
      disabled: true,
    });
    expect(
      page.getBankCard(SELECTED_BANK_CODES.BAC).props.className,
    ).toContain(BANK_PRINT_SELECTOR_STYLES.CARD_DISABLED);

    page.toggleBank(SELECTED_BANK_CODES.BAC);
    expect(onToggleBank).not.toHaveBeenCalled();
  });

  it('shows scroll cue button when more than two banks are available and scrolls forward on press', () => {
    const page = BankPrintSelectorPageObject.render(
      createSelectorProps({
        availableBanks: THREE_BANKS_FIXTURE,
      }),
    );

    const scrollToSpy = page.spyOnScrollTo();

    expect(page.scrollCueButton).not.toBeNull();
    expect(page.scrollCueButton?.props.accessible).toBe(true);
    expect(page.scrollCueButton?.props.accessibilityRole).toBe('button');
    expect(page.scrollCueButton?.props.accessibilityLabel).toBe(
      esCR.printManager.accessibility.scrollBanksRight,
    );
    expect(page.scrollCueButton?.props.className).toContain('min-h-[48px]');
    expect(page.scrollCueButton?.props.className).toContain('min-w-[48px]');

    page
      .scrollHorizontallyTo(INITIAL_SCROLL_OFFSET_PX)
      .pressScrollCue()
      .pressScrollCue();

    expect(scrollToSpy).toHaveBeenNthCalledWith(1, {
      animated: true,
      x: INITIAL_SCROLL_OFFSET_PX + BANK_PRINT_SELECTOR_DIMENSIONS.SCROLL_STEP_PX,
    });
    expect(scrollToSpy).toHaveBeenNthCalledWith(2, {
      animated: true,
      x:
        INITIAL_SCROLL_OFFSET_PX +
        BANK_PRINT_SELECTOR_DIMENSIONS.SCROLL_STEP_PX * 2,
    });

    page.rerender(
      createSelectorProps({
        availableBanks: THREE_BANKS_FIXTURE,
        disabled: true,
      }),
    );
    page.pressScrollCue();
    expect(scrollToSpy).toHaveBeenCalledTimes(2);
  });

  it('renders empty state banner without scroll list when no banks are available', () => {
    const page = BankPrintSelectorPageObject.render(
      createSelectorProps({
        availableBanks: [],
      }),
    );

    expect(page.emptyState).not.toBeNull();
    expect(page.getEmptyStateText()).toBe(esCR.printManager.errors.noBanksSelected);
    expect(page.scrollView).toBeNull();
    expect(page.scrollCueButton).toBeNull();
  });
});
