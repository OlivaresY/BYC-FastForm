export interface VerificationHeaderTestIds {
  brandBadge?: string;
  closeButton?: string;
  container?: string;
  title?: string;
}

export interface VerificationHeaderProps {
  className?: string;
  disabled?: boolean;
  onClose: () => void;
  testID?: string;
  testIds?: VerificationHeaderTestIds;
  title?: string;
}
