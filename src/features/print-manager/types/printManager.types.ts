import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  ApplicationStatus,
  MasterCreditApplicationPayload,
  SelectedBankCode,
} from '@/features/credit-wizard/types';
import type {
  PRINT_MANAGER_BANK_SHORT_CODES,
  PRINT_MANAGER_ERROR_CODES,
  PRINT_MANAGER_PAGE_NUMBERS,
  PRINT_MANAGER_REGIMES,
} from '../constants/printManager.constants';

export type {
  ApplicationStatus,
  MasterCreditApplicationPayload,
  SelectedBankCode,
};

export type CreditApplicationRegime =
  (typeof PRINT_MANAGER_REGIMES)[keyof typeof PRINT_MANAGER_REGIMES];

export type PrintManagerBankId = SelectedBankCode;

export type PrintManagerErrorCode =
  (typeof PRINT_MANAGER_ERROR_CODES)[keyof typeof PRINT_MANAGER_ERROR_CODES];

export type PrintManagerPageNumber =
  (typeof PRINT_MANAGER_PAGE_NUMBERS)[keyof typeof PRINT_MANAGER_PAGE_NUMBERS];

export type PrintManagerShortBankCode =
  (typeof PRINT_MANAGER_BANK_SHORT_CODES)[keyof typeof PRINT_MANAGER_BANK_SHORT_CODES];

export interface PrintManagerCreditApplicationRow {
  created_at: string;
  id: string;
  payload: MasterCreditApplicationPayload;
  regime: CreditApplicationRegime;
  selected_banks: SelectedBankCode[];
  status: ApplicationStatus;
  template_version: string;
  user_id: string;
}

export interface PrintManagerBankOption {
  code: SelectedBankCode;
  label: string;
  pageCount: number;
  shortCode: PrintManagerShortBankCode;
}

export interface PrintManagerAnnexItem {
  id: string;
  isRequired: boolean;
  label: string;
}

export interface PrintManagerPhysicalApplicantSummary {
  birthDate: string;
  cellPhone: string;
  email: string;
  employmentStatus: string;
  fullName: string;
  gender: string;
  grossIncome: string;
  homePhone: string;
  identificationNumber: string;
  identificationType: string;
  maritalStatus: string;
  nationality: string;
}

export interface PrintManagerLegalApplicantSummary {
  cellPhone: string;
  economicSector: string;
  email: string;
  grossSales: string;
  identificationNumber: string;
  identificationType: string;
  legalName: string;
  officePhone: string;
  representativeIdentification: string;
  representativeName: string;
}

export interface PrintManagerVehicleFinancingSummary {
  anio: string;
  color: string;
  currencyCode: string;
  downPaymentPercent: string;
  marca: string;
  modelo: string;
  moneda: string;
  montoFinanciar: string;
  montoPrima: string;
  plazoMeses: string;
  valorVehiculo: string;
}

export interface PrintManagerDeclarationsSummary {
  autorizaBurosCredito: boolean;
  autorizaSugefCic: boolean;
  burosCreditoLabel: string;
  sugefCicLabel: string;
}

export interface PrintManagerPhysicalPage1 {
  applicant: PrintManagerPhysicalApplicantSummary;
  declarations: PrintManagerDeclarationsSummary;
  vehicle: PrintManagerVehicleFinancingSummary;
}

export interface PrintManagerLegalPage1 {
  applicant: PrintManagerLegalApplicantSummary;
  declarations: PrintManagerDeclarationsSummary;
  vehicle: PrintManagerVehicleFinancingSummary;
}

export interface PrintManagerAddressSummary {
  canton: string;
  district: string;
  exactAddress: string;
  province: string;
}

export interface PrintManagerPhysicalEmploymentSummary {
  employer: string;
  employmentStatus: string;
  entryDate: string;
  officePhone: string;
  profession: string;
}

export interface PrintManagerPhysicalFinancialSummary {
  currency: string;
  grossIncome: string;
  netIncome: string;
  otherIncomes: string;
}

export interface PrintManagerLegalCommercialActivitySummary {
  accountingPhone: string;
  constitutionDate: string;
  economicSector: string;
  employeesCount: string;
  mainActivity: string;
}

export interface PrintManagerLegalFinancialSummary {
  currency: string;
  grossSales: string;
  netProfit: string;
  otherIncomes: string;
}

export interface PrintManagerPhysicalPage2 {
  address: PrintManagerAddressSummary;
  employment: PrintManagerPhysicalEmploymentSummary;
  financial: PrintManagerPhysicalFinancialSummary;
}

export interface PrintManagerLegalPage2 {
  address: PrintManagerAddressSummary;
  commercialActivity: PrintManagerLegalCommercialActivitySummary;
  financial: PrintManagerLegalFinancialSummary;
}

export interface PrintManagerReferenceSummary {
  companyReference: string;
  referencePhone: string;
}

export interface PrintManagerAssociatedAccountSummary {
  currency: string;
  ibanAccount: string;
}

export interface PrintManagerLey8204Declaration {
  acceptedAtFormatted: string;
  declarationBody: string;
  declarationTitle: string;
  isAccepted: boolean;
  lawReference: string;
}

export interface PrintManagerPage3 {
  account: PrintManagerAssociatedAccountSummary;
  ley8204: PrintManagerLey8204Declaration;
  reference: PrintManagerReferenceSummary;
}

export interface PrintManagerBeneficiarySummary {
  isSelfBeneficiary: boolean;
  summaryLabel: string;
  thirdPartyBirthDate: string;
  thirdPartyDocNumber: string;
  thirdPartyDocType: string;
  thirdPartyEmail: string;
  thirdPartyFullName: string;
  thirdPartyNationality: string;
  thirdPartyPhone: string;
  thirdPartyRelationship: string;
}

export interface PrintManagerPage4 {
  annexes: readonly PrintManagerAnnexItem[];
  beneficiary: PrintManagerBeneficiarySummary;
}

export interface PhysicalPrintManagerDocumentData {
  page1: PrintManagerPhysicalPage1;
  page2: PrintManagerPhysicalPage2;
  page3: PrintManagerPage3;
  page4: PrintManagerPage4;
  regime: 'physical';
}

export interface LegalPrintManagerDocumentData {
  page1: PrintManagerLegalPage1;
  page2: PrintManagerLegalPage2;
  page3: PrintManagerPage3;
  page4: PrintManagerPage4;
  regime: 'legal';
}

export type PrintManagerDocumentData =
  | LegalPrintManagerDocumentData
  | PhysicalPrintManagerDocumentData;

export interface PrintManagerDossierDetail {
  applicantName: string;
  approvalLockReason: string | null;
  availableBanks: readonly PrintManagerBankOption[];
  canPrint: boolean;
  createdAt: string;
  defaultBankCode: SelectedBankCode | null;
  documentData: PrintManagerDocumentData;
  formattedCreatedAt: string;
  id: string;
  identificationNumber: string;
  rawPayload: MasterCreditApplicationPayload;
  regime: CreditApplicationRegime;
  regimeLabel: string;
  selectedBanks: readonly SelectedBankCode[];
  status: ApplicationStatus;
  templateVersion: string;
  userId: string;
  vehicleSummary: string;
}

export interface PrintManagerPrintRequestPayload {
  currentPage: PrintManagerPageNumber;
  detail: PrintManagerDossierDetail;
  printCurrentPageOnly: boolean;
  selectedBankIds: readonly PrintManagerBankId[];
  totalPagesToPrint: number;
}

export interface UsePrintManagerViewModelOptions {
  client?: SupabaseClient;
  dossierId: string;
  onPrint?: (request: PrintManagerPrintRequestPayload) => Promise<void>;
}

export interface UsePrintManagerViewModelResult {
  availableBanks: readonly PrintManagerBankOption[];
  canExecutePrint: boolean;
  canGoNext: boolean;
  canGoPrevious: boolean;
  clearPrintError: () => void;
  currentPage: PrintManagerPageNumber;
  currentPageTitle: string;
  detail: PrintManagerDossierDetail | null;
  error: string | null;
  goToNextPage: () => void;
  goToPage: (page: PrintManagerPageNumber) => void;
  goToPreviousPage: () => void;
  isBankSelected: (bankId: PrintManagerBankId) => boolean;
  isLoading: boolean;
  isPrinting: boolean;
  isRefreshing: boolean;
  pageCounterLabel: string;
  printCurrentPageOnly: boolean;
  printError: string | null;
  refresh: () => void;
  requestPrint: () => Promise<boolean>;
  retry: () => void;
  selectedBankIds: readonly PrintManagerBankId[];
  selectedBanksBadgeLabel: string;
  selectedBanksCount: number;
  toggleBankSelection: (bankId: PrintManagerBankId) => void;
  togglePrintCurrentPageOnly: () => void;
  totalPages: number;
  totalPagesBadgeLabel: string;
  totalPagesToPrint: number;
}
