import { fireEvent, render, type RenderResult } from '@testing-library/react-native';
import React from 'react';
import {
  ActivityIndicator,
  Text,
  type AccessibilityState,
} from 'react-native';
import type { ReactTestInstance } from 'react-test-renderer';
import { esCR } from '@/shared/i18n';
import {
  DOSSIER_CARD_TEST_IDS,
  HISTORY_INTERNAL_STRINGS,
} from '../../constants';
import type { DossierCardProps, DossierCardTestIds } from '../../types';
import { DossierCard } from '../DossierCard';

export type DossierCardButtonTarget = 'quickPrint' | 'retry' | 'viewDossier';

const resolveCardTestIds = (
  props: DossierCardProps,
): Required<DossierCardTestIds> => ({
  quickPrintButton:
    props.testIds?.quickPrintButton ?? DOSSIER_CARD_TEST_IDS.QUICK_PRINT_BUTTON,
  retryButton: props.testIds?.retryButton ?? DOSSIER_CARD_TEST_IDS.RETRY_BUTTON,
  root: props.testIds?.root ?? props.testID ?? DOSSIER_CARD_TEST_IDS.CARD_ROOT,
  statusBadge:
    props.testIds?.statusBadge ?? DOSSIER_CARD_TEST_IDS.STATUS_BADGE,
  viewDossierButton:
    props.testIds?.viewDossierButton ??
    DOSSIER_CARD_TEST_IDS.VIEW_DOSSIER_BUTTON,
});

export class DossierCardPageObject {
  private readonly screen: RenderResult;
  private resolvedTestIds: Required<DossierCardTestIds>;

  public constructor(
    screen: RenderResult,
    resolvedTestIds: Required<DossierCardTestIds>,
  ) {
    this.screen = screen;
    this.resolvedTestIds = resolvedTestIds;
  }

  public static render = (props: DossierCardProps): DossierCardPageObject => {
    const resolvedTestIds = resolveCardTestIds(props);
    const rendered = render(React.createElement(DossierCard, props));

    return new DossierCardPageObject(rendered, resolvedTestIds);
  };

  public rerender = (props: DossierCardProps): this => {
    this.resolvedTestIds = resolveCardTestIds(props);
    this.screen.rerender(React.createElement(DossierCard, props));
    return this;
  };

  public get cardRoot(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.root);
  }

  public get statusBadge(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.statusBadge);
  }

  public get quickPrintButton(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.quickPrintButton);
  }

  public get retryButton(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.retryButton);
  }

  public get viewDossierButton(): ReactTestInstance {
    return this.screen.getByTestId(this.resolvedTestIds.viewDossierButton);
  }

  public queryQuickPrintButton = (): ReactTestInstance | null =>
    this.screen.queryByTestId(this.resolvedTestIds.quickPrintButton);

  public queryRetryButton = (): ReactTestInstance | null =>
    this.screen.queryByTestId(this.resolvedTestIds.retryButton);

  public queryActivityIndicator = (): ReactTestInstance | null =>
    this.quickPrintButton.findAll(
      (node) => node.type === ActivityIndicator,
    )[0] ?? null;

  public getApplicantNameNode = (expectedName: string): ReactTestInstance =>
    this.screen.getByText(expectedName);

  public getIdentificationNode = (expectedId: string): ReactTestInstance =>
    this.screen.getByText(
      `${esCR.history.cards.idPrefix}${HISTORY_INTERNAL_STRINGS.SPACE}${expectedId}`,
    );

  public getVehicleSummaryNode = (expectedVehicle: string): ReactTestInstance =>
    this.screen.getByText(expectedVehicle);

  public getPrimaryBankNode = (expectedBank: string): ReactTestInstance =>
    this.screen.getByText(expectedBank);

  public getFormattedDateNode = (expectedDate: string): ReactTestInstance =>
    this.screen.getByText(expectedDate);

  public getStatusHelperMessageNode = (
    expectedMessage: string,
  ): ReactTestInstance => this.screen.getByText(expectedMessage);

  public getByText = (text: string): ReactTestInstance =>
    this.screen.getByText(text);

  public queryByText = (text: string): ReactTestInstance | null =>
    this.screen.queryByText(text);

  public pressQuickPrint = (): this => {
    fireEvent.press(this.quickPrintButton);
    return this;
  };

  public pressRetry = (): this => {
    fireEvent.press(this.retryButton);
    return this;
  };

  public pressViewDossier = (): this => {
    fireEvent.press(this.viewDossierButton);
    return this;
  };

  public isQuickPrintDisabled = (): boolean =>
    Boolean(
      this.quickPrintButton.props.disabled ??
        this.getQuickPrintAccessibilityState()?.disabled,
    );

  public isRetryDisabled = (): boolean =>
    Boolean(
      this.retryButton.props.disabled ??
        this.getRetryAccessibilityState()?.disabled,
    );

  public getQuickPrintAccessibilityState = (): AccessibilityState | undefined =>
    this.quickPrintButton.props.accessibilityState as
      | AccessibilityState
      | undefined;

  public getRetryAccessibilityState = (): AccessibilityState | undefined =>
    this.retryButton.props.accessibilityState as AccessibilityState | undefined;

  public getQuickPrintAccessibilityLabel = (): string | undefined =>
    this.quickPrintButton.props.accessibilityLabel as string | undefined;

  public getRetryAccessibilityLabel = (): string | undefined =>
    this.retryButton.props.accessibilityLabel as string | undefined;

  public getViewDossierAccessibilityLabel = (): string | undefined =>
    this.viewDossierButton.props.accessibilityLabel as string | undefined;

  public getViewDossierAccessibilityRole = (): string | undefined =>
    this.viewDossierButton.props.accessibilityRole as string | undefined;

  public getStatusBadgeAccessibilityRole = (): string | undefined =>
    this.statusBadge.props.accessibilityRole as string | undefined;

  public hasElementWithTestId = (testId: string): boolean =>
    this.screen.queryByTestId(testId) !== null;

  public getStatusBadgeContainerClasses = (): string =>
    String(
      this.statusBadge.props.className ?? HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public getStatusBadgeTextClasses = (): string =>
    String(
      this.statusBadge.findAll((node) => node.type === Text)[0]?.props
        .className ?? HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public getButtonStyleClasses = (target: DossierCardButtonTarget): string => {
    if (target === 'quickPrint') {
      return String(
        this.quickPrintButton.props.className ?? HISTORY_INTERNAL_STRINGS.EMPTY,
      );
    }

    if (target === 'retry') {
      return String(
        this.retryButton.props.className ?? HISTORY_INTERNAL_STRINGS.EMPTY,
      );
    }

    return String(
      this.viewDossierButton.props.className ?? HISTORY_INTERNAL_STRINGS.EMPTY,
    );
  };

  public getCardRootStyleClasses = (): string =>
    String(this.cardRoot.props.className ?? HISTORY_INTERNAL_STRINGS.EMPTY);

  public getHeaderInfoStyleClasses = (
    expectedApplicantName: string,
  ): string => {
    const applicantNode = this.getApplicantNameNode(expectedApplicantName);
    const applicantClassName = String(
      applicantNode.props?.className ?? HISTORY_INTERNAL_STRINGS.EMPTY,
    );
    let cursor = applicantNode.parent;

    while (cursor && cursor !== this.cardRoot) {
      const className = cursor.props?.className;
      if (typeof className === 'string' && className !== applicantClassName) {
        return className;
      }
      cursor = cursor.parent;
    }

    return HISTORY_INTERNAL_STRINGS.EMPTY;
  };

  public getActionsRowStyleClasses = (): string => {
    const actionsRow = this.cardRoot.children[
      this.cardRoot.children.length - 1
    ] as ReactTestInstance | undefined;
    return String(actionsRow?.props.className ?? HISTORY_INTERNAL_STRINGS.EMPTY);
  };

  public getRetryButtonTextClasses = (): string =>
    String(
      this.retryButton.findAll((node) => node.type === Text)[0]?.props
        .className ?? HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public getApplicantEllipsizeMode = (
    expectedName: string,
  ): string | undefined =>
    this.getApplicantNameNode(expectedName).props.ellipsizeMode as
      | string
      | undefined;

  public getIdEllipsizeMode = (expectedId: string): string | undefined =>
    this.getIdentificationNode(expectedId).props.ellipsizeMode as
      | string
      | undefined;

  public getStatusBadgeEllipsizeMode = (): string | undefined =>
    this.statusBadge.findAll((node) => node.type === Text)[0]?.props
      .ellipsizeMode as string | undefined;

  public getRenderedTexts = (): string[] =>
    this.cardRoot
      .findAll((node) => node.type === Text)
      .flatMap((textNode) => {
        const children: unknown = textNode.props.children;
        if (typeof children === 'string') {
          return [children];
        }
        if (Array.isArray(children)) {
          return children.filter(
            (child): child is string => typeof child === 'string',
          );
        }
        return [];
      });

  public getDecorativeIconAccessibilityProps = (): {
    accessible: unknown;
    color: unknown;
    importantForAccessibility: unknown;
  }[] =>
    this.cardRoot
      .findAll((node) => typeof node.props?.size === 'number')
      .map((iconNode) => ({
        accessible: iconNode.props.accessible,
        color: iconNode.props.color,
        importantForAccessibility: iconNode.props.importantForAccessibility,
      }));
}
