import {
  fireEvent,
  render,
  type RenderResult,
} from '@testing-library/react-native';
import React from 'react';
import { ScrollView, Text } from 'react-native';
import type { ReactTestInstance } from 'react-test-renderer';
import {
  BANK_PRINT_SELECTOR_TEST_IDS,
  buildBankCardTestId,
} from '../../constants';
import type {
  BankPrintSelectorProps,
  BankPrintSelectorTestIds,
  PrintManagerBankId,
} from '../../types';
import { BankPrintSelector } from '../BankPrintSelector';

const resolveBankSelectorTestIds = (
  props: BankPrintSelectorProps,
): Required<BankPrintSelectorTestIds> => ({
  cardPrefix:
    props.testIds?.cardPrefix ?? BANK_PRINT_SELECTOR_TEST_IDS.CARD_PREFIX,
  checkboxPrefix:
    props.testIds?.checkboxPrefix ??
    BANK_PRINT_SELECTOR_TEST_IDS.CHECKBOX_PREFIX,
  container:
    props.testIds?.container ??
    props.testID ??
    BANK_PRINT_SELECTOR_TEST_IDS.CONTAINER,
  emptyState:
    props.testIds?.emptyState ?? BANK_PRINT_SELECTOR_TEST_IDS.EMPTY_STATE,
  scrollCueButton:
    props.testIds?.scrollCueButton ??
    BANK_PRINT_SELECTOR_TEST_IDS.SCROLL_CUE_BUTTON,
  scrollView:
    props.testIds?.scrollView ?? BANK_PRINT_SELECTOR_TEST_IDS.SCROLL_VIEW,
  sectionTitle:
    props.testIds?.sectionTitle ?? BANK_PRINT_SELECTOR_TEST_IDS.SECTION_TITLE,
  selectedBadge:
    props.testIds?.selectedBadge ?? BANK_PRINT_SELECTOR_TEST_IDS.SELECTED_BADGE,
  totalPagesBadge:
    props.testIds?.totalPagesBadge ??
    BANK_PRINT_SELECTOR_TEST_IDS.TOTAL_PAGES_BADGE,
});

export class BankPrintSelectorPageObject {
  private readonly screen: RenderResult;
  private resolvedTestIds: Required<BankPrintSelectorTestIds>;

  public constructor(
    screen: RenderResult,
    resolvedTestIds: Required<BankPrintSelectorTestIds>,
  ) {
    this.screen = screen;
    this.resolvedTestIds = resolvedTestIds;
  }

  public static render = (
    props: BankPrintSelectorProps,
  ): BankPrintSelectorPageObject => {
    const resolvedTestIds = resolveBankSelectorTestIds(props);
    const rendered = render(React.createElement(BankPrintSelector, props));
    return new BankPrintSelectorPageObject(rendered, resolvedTestIds);
  };

  public rerender = (props: BankPrintSelectorProps): this => {
    this.resolvedTestIds = resolveBankSelectorTestIds(props);
    this.screen.rerender(React.createElement(BankPrintSelector, props));
    return this;
  };

  public get container(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.container);
  }

  public get sectionTitle(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.sectionTitle);
  }

  private get selectedBadge(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.selectedBadge);
  }

  public get totalPagesBadge(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.totalPagesBadge);
  }

  public get scrollView(): ReactTestInstance | null {
    return this.screen.queryByTestId(this.resolvedTestIds.scrollView);
  }

  public get scrollCueButton(): ReactTestInstance | null {
    return this.screen.queryByTestId(this.resolvedTestIds.scrollCueButton);
  }

  public get emptyState(): ReactTestInstance | null {
    return this.screen.queryByTestId(this.resolvedTestIds.emptyState);
  }

  public getBankCard = (bankId: PrintManagerBankId): ReactTestInstance =>
    this.screen.getByTestId(
      buildBankCardTestId(this.resolvedTestIds.cardPrefix, bankId),
    );

  public getBankCheckbox = (bankId: PrintManagerBankId): ReactTestInstance =>
    this.screen.getByTestId(
      buildBankCardTestId(this.resolvedTestIds.checkboxPrefix, bankId),
    );

  public getBankCardTexts = (bankId: PrintManagerBankId): string[] =>
    this.getBankCard(bankId)
      .findAllByType(Text)
      .map((node) => String(node.props.children));

  public getSectionTitleText = (): string =>
    String(this.sectionTitle.props.children);

  public getSelectedBadgeText = (): string | null => {
    const textNode = this.selectedBadge.findAllByType(Text)[0];
    return textNode ? String(textNode.props.children) : null;
  };

  public getTotalPagesBadgeText = (): string =>
    String(this.totalPagesBadge.props.children);

  public getEmptyStateText = (): string | null => {
    if (!this.emptyState) {
      return null;
    }

    const textNode = this.emptyState.findAllByType(Text)[0];
    return textNode ? String(textNode.props.children) : null;
  };

  public toggleBank = (bankId: PrintManagerBankId): this => {
    fireEvent.press(this.getBankCard(bankId));
    return this;
  };

  public pressScrollCue = (): this => {
    if (this.scrollCueButton) {
      fireEvent.press(this.scrollCueButton);
    }

    return this;
  };

  public scrollHorizontallyTo = (offsetX: number): this => {
    if (this.scrollView) {
      fireEvent.scroll(this.scrollView, {
        nativeEvent: {
          contentOffset: { x: offsetX, y: 0 },
        },
      });
    }

    return this;
  };

  public spyOnScrollTo = (): jest.SpyInstance =>
    jest.spyOn(ScrollView.prototype, 'scrollTo').mockImplementation(() => {});
}
