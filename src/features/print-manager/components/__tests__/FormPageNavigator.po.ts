import {
  fireEvent,
  render,
  type RenderResult,
} from '@testing-library/react-native';
import React from 'react';
import { Text } from 'react-native';
import Svg from 'react-native-svg';
import type { ReactTestInstance } from 'react-test-renderer';
import { FORM_PAGE_NAVIGATOR_TEST_IDS } from '../../constants';
import type {
  FormPageNavigatorProps,
  FormPageNavigatorTestIds,
} from '../../types';
import { FormPageNavigator } from '../FormPageNavigator';

const resolveNavigatorTestIds = (
  props: FormPageNavigatorProps,
): Required<FormPageNavigatorTestIds> => ({
  checkbox: props.testIds?.checkbox ?? FORM_PAGE_NAVIGATOR_TEST_IDS.CHECKBOX,
  container:
    props.testIds?.container ??
    props.testID ??
    FORM_PAGE_NAVIGATOR_TEST_IDS.CONTAINER,
  nextButton:
    props.testIds?.nextButton ?? FORM_PAGE_NAVIGATOR_TEST_IDS.NEXT_BUTTON,
  pageCounter:
    props.testIds?.pageCounter ?? FORM_PAGE_NAVIGATOR_TEST_IDS.PAGE_COUNTER,
  pageTitle:
    props.testIds?.pageTitle ?? FORM_PAGE_NAVIGATOR_TEST_IDS.PAGE_TITLE,
  paginationCard:
    props.testIds?.paginationCard ??
    FORM_PAGE_NAVIGATOR_TEST_IDS.PAGINATION_CARD,
  previousButton:
    props.testIds?.previousButton ??
    FORM_PAGE_NAVIGATOR_TEST_IDS.PREVIOUS_BUTTON,
  singlePageToggle:
    props.testIds?.singlePageToggle ??
    FORM_PAGE_NAVIGATOR_TEST_IDS.SINGLE_PAGE_TOGGLE,
  singlePageToggleLabel:
    props.testIds?.singlePageToggleLabel ??
    FORM_PAGE_NAVIGATOR_TEST_IDS.SINGLE_PAGE_TOGGLE_LABEL,
});

export class FormPageNavigatorPageObject {
  private readonly screen: RenderResult;
  private resolvedTestIds: Required<FormPageNavigatorTestIds>;

  public constructor(
    screen: RenderResult,
    resolvedTestIds: Required<FormPageNavigatorTestIds>,
  ) {
    this.screen = screen;
    this.resolvedTestIds = resolvedTestIds;
  }

  public static render = (
    props: FormPageNavigatorProps,
  ): FormPageNavigatorPageObject => {
    const resolvedTestIds = resolveNavigatorTestIds(props);
    const rendered = render(React.createElement(FormPageNavigator, props));
    return new FormPageNavigatorPageObject(rendered, resolvedTestIds);
  };

  public rerender = (props: FormPageNavigatorProps): this => {
    this.resolvedTestIds = resolveNavigatorTestIds(props);
    this.screen.rerender(React.createElement(FormPageNavigator, props));
    return this;
  };

  public get container(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.container);
  }

  public get paginationCard(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.paginationCard);
  }

  public get previousButton(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.previousButton);
  }

  public get nextButton(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.nextButton);
  }

  public get pageTitle(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.pageTitle);
  }

  private get pageCounter(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.pageCounter);
  }

  public get singlePageToggle(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.singlePageToggle);
  }

  public get checkbox(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.checkbox);
  }

  private get singlePageToggleLabel(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.singlePageToggleLabel);
  }

  public getPageTitleText = (): string => String(this.pageTitle.props.children);

  public getPageCounterText = (): string | null => {
    const textNode = this.pageCounter.findAllByType(Text)[0];
    return textNode ? String(textNode.props.children) : null;
  };

  public getSinglePageLabelText = (): string =>
    String(this.singlePageToggleLabel.props.children);

  public getCheckboxSvgCount = (): number =>
    this.checkbox.findAllByType(Svg).length;

  public pressPreviousPage = (): this => {
    fireEvent.press(this.previousButton);
    return this;
  };

  public pressNextPage = (): this => {
    fireEvent.press(this.nextButton);
    return this;
  };

  public toggleSinglePage = (): this => {
    fireEvent.press(this.singlePageToggle);
    return this;
  };
}
