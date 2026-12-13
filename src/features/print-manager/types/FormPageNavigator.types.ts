export interface FormPageNavigatorTestIds {
  checkbox?: string;
  container?: string;
  nextButton?: string;
  pageCounter?: string;
  pageTitle?: string;
  paginationCard?: string;
  previousButton?: string;
  singlePageToggle?: string;
  singlePageToggleLabel?: string;
}

export interface FormPageNavigatorProps {
  canGoNext: boolean;
  canGoPrevious: boolean;
  className?: string;
  currentPageTitle: string;
  disabled?: boolean;
  onNextPage: () => void;
  onPreviousPage: () => void;
  onTogglePrintCurrentPageOnly: () => void;
  pageCounterLabel: string;
  printCurrentPageOnly: boolean;
  testID?: string;
  testIds?: Partial<FormPageNavigatorTestIds>;
}
