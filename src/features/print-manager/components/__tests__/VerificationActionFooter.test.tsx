import type React from 'react';
import { esCR } from '@/shared/i18n';
import {
  VERIFICATION_ACTION_FOOTER_DIMENSIONS,
  VERIFICATION_ACTION_FOOTER_STYLES,
} from '../../constants';
import type { VerificationActionFooterProps } from '../../types';
import { VerificationActionFooterPageObject } from './VerificationActionFooter.po';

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
    Lock: createMockIcon('Lock'),
    Pencil: createMockIcon('Pencil'),
    Printer: createMockIcon('Printer'),
  };
});

const createFooterProps = (
  overrides: Partial<VerificationActionFooterProps> = {},
): VerificationActionFooterProps => ({
  approvalLockReason: null,
  canExecutePrint: true,
  canPrint: true,
  isPrinting: false,
  onEditData: jest.fn(),
  onPrintForms: jest.fn(),
  ...overrides,
});

describe('VerificationActionFooter Component', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders approved ready state with corporate red Print button and Edit button', () => {
    const onEditData = jest.fn();
    const onPrintForms = jest.fn();
    const page = VerificationActionFooterPageObject.render(
      createFooterProps({
        onEditData,
        onPrintForms,
      }),
    );

    expect(page.container).toBeTruthy();
    expect(page.container.props.className).toBe(
      VERIFICATION_ACTION_FOOTER_STYLES.CONTAINER,
    );
    expect(page.lockNotice).toBeNull();
    expect(page.printSpinner).toBeNull();
    expect(page.getEditLabelText()).toBe(esCR.printManager.actions.editData);
    expect(page.getPrintLabelText()).toBe(esCR.printManager.actions.printForms);
    expect(page.editButtonLabel.props.numberOfLines).toBe(
      VERIFICATION_ACTION_FOOTER_DIMENSIONS.SINGLE_LINE,
    );
    expect(page.printButtonLabel.props.className).toBe(
      VERIFICATION_ACTION_FOOTER_STYLES.PRINT_BUTTON_LABEL_ACTIVE,
    );
    expect(page.printButtonLabel.props.numberOfLines).toBe(
      VERIFICATION_ACTION_FOOTER_DIMENSIONS.SINGLE_LINE,
    );
    expect(page.getRenderedIconNames()).toEqual(['Pencil', 'Printer']);

    expect(page.editButton.props.className).toContain(
      VERIFICATION_ACTION_FOOTER_STYLES.BUTTON_BASE,
    );

    expect(page.editButton.props.className).toContain('min-h-[48px]');
    expect(page.editButton.props.className).toContain('min-w-[48px]');
    expect(page.editButton.props.accessible).toBe(true);
    expect(page.editButton.props.accessibilityRole).toBe('button');

    expect(page.printButton.props.className).toContain('min-h-[48px]');
    expect(page.printButton.props.className).toContain('min-w-[48px]');
    expect(page.printButton.props.className).toContain(
      VERIFICATION_ACTION_FOOTER_STYLES.PRINT_BUTTON_ACTIVE,
    );
    expect(page.printButton.props.accessibilityState).toEqual({
      busy: false,
      disabled: false,
    });

    page.pressEditData().pressPrintForms();

    expect(onEditData).toHaveBeenCalledTimes(1);
    expect(onPrintForms).toHaveBeenCalledTimes(1);
  });

  it('shows ActivityIndicator and disables both actions while printing', () => {
    const onEditData = jest.fn();
    const onPrintForms = jest.fn();
    const page = VerificationActionFooterPageObject.render(
      createFooterProps({
        canExecutePrint: false,
        canPrint: true,
        isPrinting: true,
        onEditData,
        onPrintForms,
      }),
    );

    expect(page.lockNotice).toBeNull();
    expect(page.printSpinner).not.toBeNull();
    expect(page.printSpinner?.props.accessible).toBe(false);
    expect(page.printSpinner?.props.importantForAccessibility).toBe('no');
    expect(page.getPrintLabelText()).toBe(
      esCR.printManager.actions.printingInProgress,
    );
    expect(page.printButton.props.accessibilityState).toEqual({
      busy: true,
      disabled: true,
    });
    expect(page.printButton.props.className).toContain(
      VERIFICATION_ACTION_FOOTER_STYLES.PRINT_BUTTON_PRINTING,
    );
    expect(page.editButton.props.accessibilityState).toEqual({
      disabled: true,
    });
    expect(page.editButton.props.className).toContain(
      VERIFICATION_ACTION_FOOTER_STYLES.EDIT_BUTTON_DISABLED,
    );

    page.pressEditData().pressPrintForms();

    expect(onEditData).not.toHaveBeenCalled();
    expect(onPrintForms).not.toHaveBeenCalled();
  });

  it('enforces approval-lock rule when canPrint is false with lock notice and blocked print action', () => {
    const onEditData = jest.fn();
    const onPrintForms = jest.fn();
    const page = VerificationActionFooterPageObject.render(
      createFooterProps({
        approvalLockReason: esCR.printManager.approvalLock.pendingMessage,
        canExecutePrint: false,
        canPrint: false,
        isPrinting: false,
        onEditData,
        onPrintForms,
      }),
    );

    expect(page.lockNotice).not.toBeNull();
    expect(page.getLockNoticeMessage()).toBe(
      esCR.printManager.approvalLock.pendingMessage,
    );
    expect(page.getRenderedIconNames()).toEqual(['Lock', 'Pencil', 'Lock']);
    expect(page.printButton.props.accessibilityState).toEqual({
      busy: false,
      disabled: true,
    });
    expect(page.printButton.props.className).toContain(
      VERIFICATION_ACTION_FOOTER_STYLES.PRINT_BUTTON_DISABLED,
    );

    page.pressPrintForms().pressEditData();

    expect(onPrintForms).not.toHaveBeenCalled();
    expect(onEditData).toHaveBeenCalledTimes(1);

    // Defensive check: even if canExecutePrint is true while canPrint is false, print remains blocked
    page.rerender(
      createFooterProps({
        approvalLockReason: '   ',
        canExecutePrint: true,
        canPrint: false,
        isPrinting: false,
        onEditData,
        onPrintForms,
      }),
    );

    expect(page.getLockNoticeMessage()).toBe(esCR.printManager.errors.printBlocked);
    expect(page.printButton.props.accessibilityState).toEqual({
      busy: false,
      disabled: true,
    });

    page.pressPrintForms();
    expect(onPrintForms).not.toHaveBeenCalled();
  });

  it('disables print with Printer icon and without lock notice when zero banks are selected', () => {
    const onEditData = jest.fn();
    const onPrintForms = jest.fn();
    const page = VerificationActionFooterPageObject.render(
      createFooterProps({
        approvalLockReason: null,
        canExecutePrint: false,
        canPrint: true,
        isPrinting: false,
        onEditData,
        onPrintForms,
      }),
    );

    expect(page.lockNotice).toBeNull();
    expect(page.getRenderedIconNames()).toEqual(['Pencil', 'Printer']);
    expect(page.printButton.props.accessibilityState).toEqual({
      busy: false,
      disabled: true,
    });
    expect(page.printButton.props.className).toContain(
      VERIFICATION_ACTION_FOOTER_STYLES.PRINT_BUTTON_DISABLED,
    );

    page.pressPrintForms().pressEditData();

    expect(onPrintForms).not.toHaveBeenCalled();
    expect(onEditData).toHaveBeenCalledTimes(1);
  });
});
