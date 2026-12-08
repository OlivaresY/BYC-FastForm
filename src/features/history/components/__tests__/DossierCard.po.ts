import {
  fireEvent,
  render,
  type RenderResult,
} from '@testing-library/react-native';
import React from 'react';
import {
  ActivityIndicator,
  Text,
  type AccessibilityState,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import type { ReactTestInstance } from 'react-test-renderer';
import { esCR } from '@/shared/i18n';
import { CheckSolidIcon, CloseSolidIcon, RetryIcon } from '@/shared/ui';
import {
  DOSSIER_CARD_STYLES,
  DOSSIER_CARD_TEST_IDS,
  HISTORY_INTERNAL_STRINGS,
} from '../../constants';
import type { DossierCardProps, DossierCardTestIds } from '../../types';
import { DossierCard } from '../DossierCard';

export type DossierCardButtonTarget = 'quickPrint' | 'retry' | 'viewDossier';

export interface RenderedLucideIconInfo {
  accessible: unknown;
  color: unknown;
  iconName: unknown;
  importantForAccessibility: unknown;
  size: unknown;
}

export interface RenderedSolidSvgIconInfo {
  accessible: unknown;
  circleFill: unknown;
  componentName: 'CheckSolidIcon' | 'CloseSolidIcon';
  importantForAccessibility: unknown;
  pathCount: number;
  pathStrokes: unknown[];
  size: unknown;
}

export interface RenderedRetrySvgIconInfo {
  accessible: unknown;
  componentName: 'RetryIcon';
  importantForAccessibility: unknown;
  pathCount: number;
  size: unknown;
  svgStroke: unknown;
}

export interface RenderedActivityIndicatorInfo {
  accessible: unknown;
  color: unknown;
  importantForAccessibility: unknown;
  size: unknown;
}

export interface DecorativeVectorA11yInfo {
  accessible: unknown;
  importantForAccessibility: unknown;
}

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

  private findContainerNodeByClass = (
    targetClassName: string,
  ): ReactTestInstance | undefined =>
    this.cardRoot.findAll(
      (node) => node.props?.className === targetClassName,
    )[0];

  private getDetailsBoxNode = (): ReactTestInstance | undefined =>
    this.findContainerNodeByClass(DOSSIER_CARD_STYLES.DETAILS_BOX);

  private getDetailsLeftColumnNode = (): ReactTestInstance | undefined =>
    this.findContainerNodeByClass(DOSSIER_CARD_STYLES.DETAILS_LEFT_COLUMN);

  private getDetailsVehicleRowNode = (): ReactTestInstance | undefined =>
    this.getDetailsLeftColumnNode()?.findAll(
      (node) =>
        node.props?.className === DOSSIER_CARD_STYLES.DETAILS_VEHICLE_ROW &&
        this.findFirstLucideIconInfo(node)?.iconName === 'Car',
    )[0];

  private getDetailsStatusRowNode = (): ReactTestInstance | undefined =>
    this.getDetailsLeftColumnNode()?.findAll(
      (node) =>
        node.props?.className === DOSSIER_CARD_STYLES.DETAILS_STATUS_ROW &&
        this.findFirstLucideIconInfo(node)?.iconName !== 'Car',
    )[0];

  private getFooterRowNode = (): ReactTestInstance | undefined =>
    this.findContainerNodeByClass(DOSSIER_CARD_STYLES.FOOTER_ROW);

  private getFooterDateRowNode = (): ReactTestInstance | undefined =>
    this.findContainerNodeByClass(DOSSIER_CARD_STYLES.FOOTER_DATE_ROW);

  private getButtonNode = (
    target: DossierCardButtonTarget,
  ): ReactTestInstance | null => {
    if (target === 'quickPrint') {
      return this.queryQuickPrintButton();
    }

    if (target === 'retry') {
      return this.queryRetryButton();
    }

    return this.screen.queryByTestId(this.resolvedTestIds.viewDossierButton);
  };

  private extractTextFromNode = (node: ReactTestInstance | undefined): string => {
    if (!node) {
      return HISTORY_INTERNAL_STRINGS.EMPTY;
    }

    const children: unknown = node.props.children;
    if (typeof children === 'string') {
      return children;
    }

    if (Array.isArray(children)) {
      return children
        .filter((child): child is string => typeof child === 'string')
        .join(HISTORY_INTERNAL_STRINGS.EMPTY);
    }

    return HISTORY_INTERNAL_STRINGS.EMPTY;
  };

  private findFirstTextNode = (
    container: ReactTestInstance | undefined,
  ): ReactTestInstance | undefined =>
    container?.findAll((node) => node.type === Text)[0];

  private isMockLucideNode = (node: ReactTestInstance): boolean =>
    typeof node.props?.size === 'number' &&
    typeof node.props?.iconName === 'string';

  private extractLucideIconInfo = (
    iconNode: ReactTestInstance,
  ): RenderedLucideIconInfo => ({
    accessible: iconNode.props.accessible,
    color: iconNode.props.color,
    iconName: iconNode.props.iconName,
    importantForAccessibility: iconNode.props.importantForAccessibility,
    size: iconNode.props.size,
  });

  private findFirstLucideIconInfo = (
    container: ReactTestInstance | undefined,
  ): RenderedLucideIconInfo | null => {
    if (!container) {
      return null;
    }

    const iconNode = container.findAll((node) =>
      this.isMockLucideNode(node),
    )[0];

    return iconNode ? this.extractLucideIconInfo(iconNode) : null;
  };

  private isNodeInsideContainer = (
    container: ReactTestInstance | undefined,
    node: ReactTestInstance | null | undefined,
  ): boolean => {
    if (!container || !node) {
      return false;
    }

    let cursor: ReactTestInstance | null = node;
    while (cursor) {
      if (cursor === container) {
        return true;
      }
      cursor = cursor.parent;
    }

    return false;
  };

  public queryQuickPrintButton = (): ReactTestInstance | null =>
    this.screen.queryByTestId(this.resolvedTestIds.quickPrintButton);

  public queryRetryButton = (): ReactTestInstance | null =>
    this.screen.queryByTestId(this.resolvedTestIds.retryButton);

  public queryActivityIndicator = (): ReactTestInstance | null =>
    this.quickPrintButton.findAll(
      (node) => node.type === ActivityIndicator,
    )[0] ?? null;

  public getActivityIndicatorInfo =
    (): RenderedActivityIndicatorInfo | null => {
      const indicator = this.queryActivityIndicator();
      if (!indicator) {
        return null;
      }

      return {
        accessible: indicator.props.accessible,
        color: indicator.props.color,
        importantForAccessibility: indicator.props.importantForAccessibility,
        size: indicator.props.size,
      };
    };

  public getSpinnerContainerClasses = (): string =>
    String(
      this.quickPrintButton.findAll(
        (node) => node.props?.className === DOSSIER_CARD_STYLES.SPINNER_CONTAINER,
      )[0]?.props.className ?? HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public isActivityIndicatorInsideSpinnerContainer = (): boolean => {
    const spinnerContainer = this.quickPrintButton.findAll(
      (node) => node.props?.className === DOSSIER_CARD_STYLES.SPINNER_CONTAINER,
    )[0];

    return this.isNodeInsideContainer(
      spinnerContainer,
      this.queryActivityIndicator(),
    );
  };

  public getButtonTextNumberOfLines = (
    target: DossierCardButtonTarget,
  ): number | undefined =>
    this.findFirstTextNode(this.getButtonNode(target) ?? undefined)?.props
      .numberOfLines as number | undefined;

  public getApplicantNameNode = (expectedName: string): ReactTestInstance =>
    this.screen.getByText(expectedName);

  public getIdentificationNode = (expectedId: string): ReactTestInstance =>
    this.screen.getByText(
      `${esCR.history.cards.idPrefix}${HISTORY_INTERNAL_STRINGS.SPACE}${expectedId}`,
    );

  public getFormattedDateNode = (expectedDate: string): ReactTestInstance =>
    this.screen.getByText(expectedDate);

  private getStatusHelperMessageNode = (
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

  public getButtonAccessible = (target: DossierCardButtonTarget): unknown =>
    this.getButtonNode(target)?.props.accessible;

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
      this.findFirstTextNode(this.statusBadge)?.props.className ??
        HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public getButtonStyleClasses = (target: DossierCardButtonTarget): string =>
    String(
      this.getButtonNode(target)?.props.className ??
        HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public getButtonTextClasses = (target: DossierCardButtonTarget): string =>
    String(
      this.findFirstTextNode(this.getButtonNode(target) ?? undefined)?.props
        .className ?? HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public getCardRootStyleClasses = (): string =>
    String(this.cardRoot.props.className ?? HISTORY_INTERNAL_STRINGS.EMPTY);

  public getDetailsBoxStyleClasses = (): string =>
    String(
      this.getDetailsBoxNode()?.props.className ??
        HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public getDetailsLeftColumnStyleClasses = (): string =>
    String(
      this.getDetailsLeftColumnNode()?.props.className ??
        HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public getDetailsVehicleRowStyleClasses = (): string =>
    String(
      this.getDetailsVehicleRowNode()?.props.className ??
        HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public getVehicleTextClasses = (): string =>
    String(
      this.findFirstTextNode(this.getDetailsVehicleRowNode())?.props
        .className ?? HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public getVehicleEllipsizeMode = (): string | undefined =>
    this.findFirstTextNode(this.getDetailsVehicleRowNode())?.props
      .ellipsizeMode as string | undefined;

  public getVehicleNumberOfLines = (): number | undefined =>
    this.findFirstTextNode(this.getDetailsVehicleRowNode())?.props
      .numberOfLines as number | undefined;

  public getDetailsStatusRowStyleClasses = (): string =>
    String(
      this.getDetailsStatusRowNode()?.props.className ??
        HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public getDetailsStatusHelperText = (): string =>
    this.extractTextFromNode(
      this.findFirstTextNode(this.getDetailsStatusRowNode()),
    );

  public getDetailsStatusHelperTextClasses = (): string =>
    String(
      this.findFirstTextNode(this.getDetailsStatusRowNode())?.props.className ??
        HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public getStatusHelperTextClasses = (expectedMessage: string): string =>
    String(
      this.getStatusHelperMessageNode(expectedMessage).props.className ??
        HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public getStatusHelperEllipsizeMode = (
    expectedMessage: string,
  ): string | undefined =>
    this.getStatusHelperMessageNode(expectedMessage).props.ellipsizeMode as
      | string
      | undefined;

  public getStatusHelperNumberOfLines = (
    expectedMessage: string,
  ): number | undefined =>
    this.getStatusHelperMessageNode(expectedMessage).props.numberOfLines as
      | number
      | undefined;

  public hasHorizontalDividerInsideDetailsBox = (): boolean => {
    const detailsBox = this.getDetailsBoxNode();
    if (!detailsBox) {
      return false;
    }

    return detailsBox.findAll((node) => {
      if (node === detailsBox || typeof node.props?.className !== 'string') {
        return false;
      }

      const tokens = node.props.className.split(/\s+/);
      return tokens.includes('border-t') || tokens.includes('border-b');
    }).length > 0;
  };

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

  public getFooterRowStyleClasses = (): string =>
    String(
      this.getFooterRowNode()?.props.className ?? HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public getFooterDateRowStyleClasses = (): string =>
    String(
      this.getFooterDateRowNode()?.props.className ??
        HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public getFooterDateTextClasses = (): string =>
    String(
      this.findFirstTextNode(this.getFooterDateRowNode())?.props.className ??
        HISTORY_INTERNAL_STRINGS.EMPTY,
    );

  public getFooterDateRenderedText = (): string =>
    this.extractTextFromNode(
      this.findFirstTextNode(this.getFooterDateRowNode()),
    );

  public getFooterDateEllipsizeMode = (): string | undefined =>
    this.findFirstTextNode(this.getFooterDateRowNode())?.props
      .ellipsizeMode as string | undefined;

  public getFooterDateNumberOfLines = (): number | undefined =>
    this.findFirstTextNode(this.getFooterDateRowNode())?.props
      .numberOfLines as number | undefined;

  public getApplicantEllipsizeMode = (
    expectedName: string,
  ): string | undefined =>
    this.getApplicantNameNode(expectedName).props.ellipsizeMode as
      | string
      | undefined;

  public getApplicantNumberOfLines = (
    expectedName: string,
  ): number | undefined =>
    this.getApplicantNameNode(expectedName).props.numberOfLines as
      | number
      | undefined;

  public getIdEllipsizeMode = (expectedId: string): string | undefined =>
    this.getIdentificationNode(expectedId).props.ellipsizeMode as
      | string
      | undefined;

  public getIdNumberOfLines = (expectedId: string): number | undefined =>
    this.getIdentificationNode(expectedId).props.numberOfLines as
      | number
      | undefined;

  public getStatusBadgeEllipsizeMode = (): string | undefined =>
    this.findFirstTextNode(this.statusBadge)?.props.ellipsizeMode as
      | string
      | undefined;

  public getSolidStatusBadgeIcon = (): RenderedSolidSvgIconInfo | null => {
    const checkNode = this.statusBadge.findAll(
      (node) => node.type === CheckSolidIcon,
    )[0];
    const closeNode = this.statusBadge.findAll(
      (node) => node.type === CloseSolidIcon,
    )[0];
    const solidNode = checkNode ?? closeNode;

    if (!solidNode) {
      return null;
    }

    const svgNode = solidNode.findAll((node) => node.type === Svg)[0];
    const circleNode = solidNode.findAll((node) => node.type === Circle)[0];
    const pathNodes = solidNode.findAll((node) => node.type === Path);

    return {
      accessible: svgNode?.props.accessible,
      circleFill: circleNode?.props.fill,
      componentName: checkNode ? 'CheckSolidIcon' : 'CloseSolidIcon',
      importantForAccessibility: svgNode?.props.importantForAccessibility,
      pathCount: pathNodes.length,
      pathStrokes: pathNodes.map((pathNode) => pathNode.props.stroke),
      size: solidNode.props.size,
    };
  };

  public getRetryButtonSvgIcon = (): RenderedRetrySvgIconInfo | null => {
    const retryButtonNode = this.queryRetryButton();
    if (!retryButtonNode) {
      return null;
    }

    const retryIconNode = retryButtonNode.findAll(
      (node) => node.type === RetryIcon,
    )[0];
    if (!retryIconNode) {
      return null;
    }

    const svgNode = retryIconNode.findAll((node) => node.type === Svg)[0];
    const pathNodes = retryIconNode.findAll((node) => node.type === Path);

    return {
      accessible: svgNode?.props.accessible,
      componentName: 'RetryIcon',
      importantForAccessibility: svgNode?.props.importantForAccessibility,
      pathCount: pathNodes.length,
      size: retryIconNode.props.size,
      svgStroke: svgNode?.props.stroke,
    };
  };

  public getLucideStatusBadgeIcon = (): RenderedLucideIconInfo | null =>
    this.findFirstLucideIconInfo(this.statusBadge);

  public getDetailsVehicleIcon = (): RenderedLucideIconInfo | null =>
    this.findFirstLucideIconInfo(this.getDetailsVehicleRowNode());

  public getDetailsStatusIndicatorIcon = (): RenderedLucideIconInfo | null =>
    this.findFirstLucideIconInfo(this.getDetailsStatusRowNode());

  public getActionButtonLucideIcon = (
    target: 'quickPrint' | 'viewDossier',
  ): RenderedLucideIconInfo | null =>
    this.findFirstLucideIconInfo(this.getButtonNode(target) ?? undefined);

  public getFooterCalendarIcon = (): RenderedLucideIconInfo | null =>
    this.findFirstLucideIconInfo(this.getFooterDateRowNode());

  public getRenderedLucideIconNames = (): string[] =>
    this.cardRoot
      .findAll((node) => this.isMockLucideNode(node))
      .map((node) => String(node.props.iconName));

  public isTextInsideDetailsBox = (text: string): boolean =>
    this.isNodeInsideContainer(
      this.getDetailsBoxNode(),
      this.screen.queryByText(text),
    );

  public isTextInsideDetailsLeftColumn = (text: string): boolean =>
    this.isNodeInsideContainer(
      this.getDetailsLeftColumnNode(),
      this.screen.queryByText(text),
    );

  public isTextInsideDetailsVehicleRow = (text: string): boolean =>
    this.isNodeInsideContainer(
      this.getDetailsVehicleRowNode(),
      this.screen.queryByText(text),
    );

  public isTextInsideDetailsStatusRow = (text: string): boolean =>
    this.isNodeInsideContainer(
      this.getDetailsStatusRowNode(),
      this.screen.queryByText(text),
    );

  public isTextInsideFooterRow = (text: string): boolean =>
    this.isNodeInsideContainer(
      this.getFooterRowNode(),
      this.screen.queryByText(text),
    );

  public isButtonInsideDetailsBox = (
    target: DossierCardButtonTarget,
  ): boolean =>
    this.isNodeInsideContainer(
      this.getDetailsBoxNode(),
      this.getButtonNode(target),
    );

  public isButtonInsideDetailsLeftColumn = (
    target: DossierCardButtonTarget,
  ): boolean =>
    this.isNodeInsideContainer(
      this.getDetailsLeftColumnNode(),
      this.getButtonNode(target),
    );

  public isButtonInsideFooterRow = (
    target: DossierCardButtonTarget,
  ): boolean =>
    this.isNodeInsideContainer(
      this.getFooterRowNode(),
      this.getButtonNode(target),
    );

  public getRenderedTexts = (): string[] =>
    this.cardRoot
      .findAll((node) => node.type === Text)
      .map((textNode) => this.extractTextFromNode(textNode))
      .filter((rendered) => rendered.length > 0);

  public getAllDecorativeVectorAccessibilityProps =
    (): DecorativeVectorA11yInfo[] => {
      const lucideA11y = this.cardRoot
        .findAll((node) => this.isMockLucideNode(node))
        .map((iconNode) => ({
          accessible: iconNode.props.accessible,
          importantForAccessibility: iconNode.props.importantForAccessibility,
        }));

      const svgA11y = this.cardRoot
        .findAll((node) => node.type === Svg)
        .map((svgNode) => ({
          accessible: svgNode.props.accessible,
          importantForAccessibility: svgNode.props.importantForAccessibility,
        }));

      return [...lucideA11y, ...svgA11y];
    };
}
