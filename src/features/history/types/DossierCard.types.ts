import type { HistoryDossierItem } from './history.types';

export interface DossierCardProps {
  dossier: HistoryDossierItem;
  isPrinting?: boolean;
  onPressQuickPrint?: (dossier: HistoryDossierItem) => void | Promise<void>;
  onPressRetry?: (dossier: HistoryDossierItem) => void;
  onPressViewDossier: (dossier: HistoryDossierItem) => void;
  testID?: string;
  testIds?: DossierCardTestIds;
}

export interface DossierCardStatusStyle extends DossierStatusTokenSet {
  buttonClassName: string;
  buttonTextClassName: string;
  containerClassName: string;
  helperTextClassName: string;
  textClassName: string;
}

export interface DossierCardTestIds {
  quickPrintButton?: string;
  retryButton?: string;
  root?: string;
  statusBadge?: string;
  viewDossierButton?: string;
}

export interface DossierStatusTokenSet {
  buttonBg: string;
  buttonBorder: string;
  buttonText: string;
  iconInner: string;
  pillBg: string;
  stateColor: string;
}
