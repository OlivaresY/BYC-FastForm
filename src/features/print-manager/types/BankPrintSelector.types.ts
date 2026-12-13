import type {
  PrintManagerBankId,
  PrintManagerBankOption,
} from './printManager.types';

export interface BankPrintSelectorTestIds {
  cardPrefix?: string;
  checkboxPrefix?: string;
  container?: string;
  emptyState?: string;
  scrollCueButton?: string;
  scrollView?: string;
  sectionTitle?: string;
  selectedBadge?: string;
  totalPagesBadge?: string;
}

export interface BankPrintSelectorProps {
  availableBanks: readonly PrintManagerBankOption[];
  className?: string;
  disabled?: boolean;
  isBankSelected: (bankId: PrintManagerBankId) => boolean;
  onToggleBank: (bankId: PrintManagerBankId) => void;
  selectedBanksBadgeLabel: string;
  testID?: string;
  testIds?: BankPrintSelectorTestIds;
  totalPagesBadgeLabel: string;
}
