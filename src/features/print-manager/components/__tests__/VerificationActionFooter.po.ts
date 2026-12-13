import {
  fireEvent,
  render,
  type RenderResult,
} from '@testing-library/react-native';
import React from 'react';
import type { ReactTestInstance } from 'react-test-renderer';
import { VERIFICATION_ACTION_FOOTER_TEST_IDS } from '../../constants';
import type {
  VerificationActionFooterProps,
  VerificationActionFooterTestIds,
} from '../../types';
import { VerificationActionFooter } from '../VerificationActionFooter';

const resolveFooterTestIds = (
  props: VerificationActionFooterProps,
): Required<VerificationActionFooterTestIds> => ({
  container:
    props.testIds?.container ??
    props.testID ??
    VERIFICATION_ACTION_FOOTER_TEST_IDS.CONTAINER,
  editButton:
    props.testIds?.editButton ??
    VERIFICATION_ACTION_FOOTER_TEST_IDS.EDIT_BUTTON,
  editButtonLabel:
    props.testIds?.editButtonLabel ??
    VERIFICATION_ACTION_FOOTER_TEST_IDS.EDIT_BUTTON_LABEL,
  lockNotice:
    props.testIds?.lockNotice ??
    VERIFICATION_ACTION_FOOTER_TEST_IDS.LOCK_NOTICE,
  lockNoticeText:
    props.testIds?.lockNoticeText ??
    VERIFICATION_ACTION_FOOTER_TEST_IDS.LOCK_NOTICE_TEXT,
  printButton:
    props.testIds?.printButton ??
    VERIFICATION_ACTION_FOOTER_TEST_IDS.PRINT_BUTTON,
  printButtonLabel:
    props.testIds?.printButtonLabel ??
    VERIFICATION_ACTION_FOOTER_TEST_IDS.PRINT_BUTTON_LABEL,
  printSpinner:
    props.testIds?.printSpinner ??
    VERIFICATION_ACTION_FOOTER_TEST_IDS.PRINT_SPINNER,
});

export class VerificationActionFooterPageObject {
  private readonly screen: RenderResult;
  private resolvedTestIds: Required<VerificationActionFooterTestIds>;

  public constructor(
    screen: RenderResult,
    resolvedTestIds: Required<VerificationActionFooterTestIds>,
  ) {
    this.screen = screen;
    this.resolvedTestIds = resolvedTestIds;
  }

  public static render = (
    props: VerificationActionFooterProps,
  ): VerificationActionFooterPageObject => {
    const resolvedTestIds = resolveFooterTestIds(props);
    const rendered = render(
      React.createElement(VerificationActionFooter, props),
    );
    return new VerificationActionFooterPageObject(rendered, resolvedTestIds);
  };

  public rerender = (props: VerificationActionFooterProps): this => {
    this.resolvedTestIds = resolveFooterTestIds(props);
    this.screen.rerender(React.createElement(VerificationActionFooter, props));
    return this;
  };

  public get container(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.container);
  }

  public get lockNotice(): ReactTestInstance | null {
    return this.screen.queryByTestId(this.resolvedTestIds.lockNotice);
  }

  private get lockNoticeText(): ReactTestInstance | null {
    return this.screen.queryByTestId(this.resolvedTestIds.lockNoticeText);
  }

  public get editButton(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.editButton);
  }

  public get editButtonLabel(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.editButtonLabel);
  }

  public get printButton(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.printButton);
  }

  public get printButtonLabel(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.printButtonLabel);
  }

  public get printSpinner(): ReactTestInstance | null {
    return this.screen.queryByTestId(this.resolvedTestIds.printSpinner);
  }

  public getLockNoticeMessage = (): string | null =>
    this.lockNoticeText ? String(this.lockNoticeText.props.children) : null;

  public getEditLabelText = (): string =>
    String(this.editButtonLabel.props.children);

  public getPrintLabelText = (): string =>
    String(this.printButtonLabel.props.children);

  public getRenderedIconNames = (): string[] =>
    this.container
      .findAll(
        (node) =>
          typeof node.type === 'string' &&
          typeof node.props?.iconName === 'string',
      )
      .map((node) => String(node.props.iconName));

  public pressEditData = (): this => {
    fireEvent.press(this.editButton);
    return this;
  };

  public pressPrintForms = (): this => {
    fireEvent.press(this.printButton);
    return this;
  };
}
