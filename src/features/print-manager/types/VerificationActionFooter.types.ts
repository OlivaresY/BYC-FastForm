export interface VerificationActionFooterTestIds {
  container?: string;
  editButton?: string;
  editButtonLabel?: string;
  lockNotice?: string;
  lockNoticeText?: string;
  printButton?: string;
  printButtonLabel?: string;
  printSpinner?: string;
}

export interface VerificationActionFooterProps {
  approvalLockReason?: string | null;
  canExecutePrint: boolean;
  canPrint: boolean;
  className?: string;
  isPrinting: boolean;
  onEditData: () => void;
  onPrintForms: () => void;
  testID?: string;
  testIds?: Partial<VerificationActionFooterTestIds>;
}
