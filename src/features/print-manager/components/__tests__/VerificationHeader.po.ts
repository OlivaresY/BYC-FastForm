import {
  fireEvent,
  render,
  type RenderResult,
} from '@testing-library/react-native';
import React from 'react';
import { Text } from 'react-native';
import type { ReactTestInstance } from 'react-test-renderer';
import { VERIFICATION_HEADER_TEST_IDS } from '../../constants';
import type {
  VerificationHeaderProps,
  VerificationHeaderTestIds,
} from '../../types';
import { VerificationHeader } from '../VerificationHeader';

const OVERRIDE_TEST_ID = 'custom-verification-header-root' as const;

const resolveHeaderTestIds = (
  props: VerificationHeaderProps,
): Required<VerificationHeaderTestIds> => ({
  brandBadge: props.testIds?.brandBadge ?? VERIFICATION_HEADER_TEST_IDS.BRAND_BADGE,
  closeButton:
    props.testIds?.closeButton ?? VERIFICATION_HEADER_TEST_IDS.CLOSE_BUTTON,
  container:
    props.testIds?.container ??
    props.testID ??
    VERIFICATION_HEADER_TEST_IDS.CONTAINER,
  title: props.testIds?.title ?? VERIFICATION_HEADER_TEST_IDS.TITLE,
});

export class VerificationHeaderPageObject {
  public static readonly CUSTOM_ROOT_TEST_ID = OVERRIDE_TEST_ID;

  private readonly screen: RenderResult;
  private resolvedTestIds: Required<VerificationHeaderTestIds>;

  public constructor(
    screen: RenderResult,
    resolvedTestIds: Required<VerificationHeaderTestIds>,
  ) {
    this.screen = screen;
    this.resolvedTestIds = resolvedTestIds;
  }

  public static render = (
    props: VerificationHeaderProps,
  ): VerificationHeaderPageObject => {
    const resolvedTestIds = resolveHeaderTestIds(props);
    const rendered = render(React.createElement(VerificationHeader, props));
    return new VerificationHeaderPageObject(rendered, resolvedTestIds);
  };

  public rerender = (props: VerificationHeaderProps): this => {
    this.resolvedTestIds = resolveHeaderTestIds(props);
    this.screen.rerender(React.createElement(VerificationHeader, props));
    return this;
  };

  public get container(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.container);
  }

  public get closeButton(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.closeButton);
  }

  public get title(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.title);
  }

  public get brandBadge(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.brandBadge);
  }

  public getTitleText = (): string => String(this.title.props.children);

  public getCloseLabelText = (): string | null => {
    const textNode = this.closeButton.findAllByType(Text)[0];
    return textNode ? String(textNode.props.children) : null;
  };

  public getBrandBadgeText = (): string | null => {
    const textNode = this.brandBadge.findAllByType(Text)[0];
    return textNode ? String(textNode.props.children) : null;
  };

  public pressClose = (): this => {
    fireEvent.press(this.closeButton);
    return this;
  };
}
