import { esCR } from '@/shared/i18n';
import {
  VERIFICATION_HEADER_COPY,
  VERIFICATION_HEADER_DIMENSIONS,
  VERIFICATION_HEADER_STYLES,
} from '../../constants';
import type { VerificationHeaderProps } from '../../types';
import { VerificationHeaderPageObject } from './VerificationHeader.po';

const CUSTOM_TITLE = 'Verificación Personalizada' as const;
const CUSTOM_CLASS_NAME = 'bg-brand-bg' as const;

const createDefaultProps = (
  overrides: Partial<VerificationHeaderProps> = {},
): VerificationHeaderProps => ({
  onClose: jest.fn(),
  ...overrides,
});

describe('VerificationHeader Component', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders close button, centered title, and BYC badge with accessible touch targets', () => {
    const page = VerificationHeaderPageObject.render(createDefaultProps());

    expect(page.container).toBeTruthy();
    expect(page.container.props.className).toBe(
      VERIFICATION_HEADER_STYLES.CONTAINER,
    );
    expect(page.getTitleText()).toBe(esCR.printManager.header.title);
    expect(page.title.props.accessibilityRole).toBe('header');
    expect(page.title.props.className).toBe(
      VERIFICATION_HEADER_STYLES.TITLE_TEXT,
    );
    expect(page.title.props.numberOfLines).toBe(
      VERIFICATION_HEADER_DIMENSIONS.SINGLE_LINE,
    );

    expect(page.getCloseLabelText()).toBe(esCR.printManager.header.closeLabel);
    expect(page.closeButton.props.accessible).toBe(true);
    expect(page.closeButton.props.accessibilityRole).toBe('button');
    expect(page.closeButton.props.accessibilityLabel).toBe(
      VERIFICATION_HEADER_COPY.CLOSE_ACCESSIBILITY_LABEL,
    );
    expect(page.closeButton.props.accessibilityState).toEqual({
      disabled: false,
    });
    expect(page.closeButton.props.className).toContain('min-h-[48px]');
    expect(page.closeButton.props.className).toContain('min-w-[48px]');

    expect(page.getBrandBadgeText()).toBe(
      esCR.printManager.header.brandShortLabel,
    );
    expect(page.brandBadge).toBeTruthy();
  });

  it('trims custom title and falls back to default when blank', () => {
    const onClose = jest.fn();
    const page = VerificationHeaderPageObject.render(
      createDefaultProps({
        onClose,
        title: `  ${CUSTOM_TITLE}  `,
      }),
    );

    expect(page.getTitleText()).toBe(CUSTOM_TITLE);

    page.rerender(
      createDefaultProps({
        onClose,
        title: '   ',
      }),
    );

    expect(page.getTitleText()).toBe(VERIFICATION_HEADER_COPY.SCREEN_TITLE);
  });

  it('invokes onClose when pressed while enabled', () => {
    const onClose = jest.fn();
    const page = VerificationHeaderPageObject.render(
      createDefaultProps({ onClose }),
    );

    page.pressClose();

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('blocks onClose and marks disabled state when disabled is true', () => {
    const onClose = jest.fn();
    const page = VerificationHeaderPageObject.render(
      createDefaultProps({ disabled: true, onClose }),
    );

    expect(page.closeButton.props.accessibilityState).toEqual({
      disabled: true,
    });
    expect(page.closeButton.props.className).toContain(
      VERIFICATION_HEADER_STYLES.CLOSE_BUTTON_DISABLED,
    );

    page.pressClose();

    expect(onClose).not.toHaveBeenCalled();
  });

  it('applies custom className and testID overrides via rerender', () => {
    const page = VerificationHeaderPageObject.render(
      createDefaultProps({
        className: CUSTOM_CLASS_NAME,
        testID: VerificationHeaderPageObject.CUSTOM_ROOT_TEST_ID,
      }),
    );

    expect(page.container.props.testID).toBe(
      VerificationHeaderPageObject.CUSTOM_ROOT_TEST_ID,
    );
    expect(page.container.props.className).toContain(CUSTOM_CLASS_NAME);
  });
});
