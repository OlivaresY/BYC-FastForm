import type { Meta, StoryObj } from '@storybook/react-native';
import type { SupabaseClient } from '@supabase/supabase-js';
import React from 'react';
import { View } from 'react-native';
import { SELECTED_BANK_CODES } from '@/features/credit-wizard/types';
import {
  APPLICATION_STATUS_VALUES,
  CREDIT_APPLICATION_REGIMES,
} from '../constants';
import type {
  ApplicationStatus,
  CreditApplicationRow,
  MasterCreditApplicationPayload,
} from '../types';
import { HistoryScreenView } from './HistoryScreenView';

const STORY_USER_ID = '550e8400-e29b-41d4-a716-446655440000' as const;

const STORY_TIMESTAMPS = {
  APPROVED: '2026-11-24T20:15:00.000Z',
  DRAFT: '2026-11-21T14:10:00.000Z',
  PENDING: '2026-11-23T16:40:00.000Z',
  REJECTED: '2026-11-22T22:05:00.000Z',
} as const;

const STORY_FINANCE_FIXTURES = {
  DOWN_PAYMENT_USD: 8500,
  EMPLOYEES_COUNT: 36,
  FINANCED_AMOUNT_USD: 33500,
  GROSS_INCOME_CRC: 2650000,
  GROSS_SALES_USD: 780000,
  NET_INCOME_CRC: 2200000,
  NET_PROFIT_USD: 165000,
  OTHER_INCOMES: 0,
  TERM_MONTHS: 60,
  VEHICLE_VALUE_USD: 42000,
} as const;

interface StorySupabaseResponse {
  data: CreditApplicationRow[] | null;
  error: { code?: string; message: string } | null;
}

const createStorySupabaseClient = (
  response: StorySupabaseResponse,
): SupabaseClient =>
  ({
    from: () => ({
      select: () => ({
        order: () => ({
          range: () => ({
            abortSignal: () => Promise.resolve(response),
          }),
        }),
      }),
    }),
  }) as unknown as SupabaseClient;

const createStoryPhysicalRow = (options: {
  createdAt: string;
  firstLastName: string;
  firstName: string;
  id: string;
  identificationNumber: string;
  marca: string;
  modelo: string;
  secondLastName: string;
  status: ApplicationStatus;
}): CreditApplicationRow => {
  const payload: Extract<
    MasterCreditApplicationPayload,
    { regime: 'physical' }
  > = {
    applicant: {
      regime: CREDIT_APPLICATION_REGIMES.PHYSICAL,
      values: {
        birthDate: '14-06-1991',
        firstLastName: options.firstLastName,
        firstName: options.firstName,
        gender: 'female',
        identificationNumber: options.identificationNumber,
        identificationType: 'national_id',
        maritalStatus: 'single',
        middleName: '',
        nationality: 'CR',
        nationalityOther: '',
        secondLastName: options.secondLastName,
      },
      vehicleBeneficiary: 'same_holder',
    },
    bankAuthorizations: {
      autoriza_buros_credito: true,
      autoriza_sugef_cic: true,
      banco_bac: true,
      banco_bncr: false,
      banco_carro_facil: false,
      banco_promerica: false,
      banco_scotiabank: false,
    },
    contact: {
      commercialReference: {
        companyReference: 'CoriMotors S.A.',
        ibanAccount: 'CR05015202001026284066',
        referencePhone: '+506 2200-0000',
      },
      contactInfo: {
        cellPhone: '+506 8888-7777',
        email: 'asesoria@corimotors.cr',
        homePhone: '+506 2222-3333',
      },
      employmentData: {
        employer: 'Corporación del Sur CR',
        employmentStatus: 'salaried_private',
        entryDate: '10-01-2021',
        officePhone: '+506 2771-1010',
        profession: 'Administradora',
      },
      financialCapacity: {
        currency: 'CRC',
        grossIncome: STORY_FINANCE_FIXTURES.GROSS_INCOME_CRC,
        netIncome: STORY_FINANCE_FIXTURES.NET_INCOME_CRC,
        otherIncomes: STORY_FINANCE_FIXTURES.OTHER_INCOMES,
      },
      residentialAddress: {
        canton: 'Pérez Zeledón',
        district: 'San Isidro de El General',
        exactAddress: '200m norte del parque central',
        province: 'San José',
      },
    },
    regime: CREDIT_APPLICATION_REGIMES.PHYSICAL,
    selectedBanks: [SELECTED_BANK_CODES.BAC],
    status: options.status,
    templateVersion: 'v1',
    userId: STORY_USER_ID,
    vehicleCredit: {
      anio: '2026',
      color: 'Blanco',
      marca: options.marca,
      modelo: options.modelo,
      moneda: 'USD',
      monto_financiar: STORY_FINANCE_FIXTURES.FINANCED_AMOUNT_USD,
      monto_prima: STORY_FINANCE_FIXTURES.DOWN_PAYMENT_USD,
      plazo_meses: STORY_FINANCE_FIXTURES.TERM_MONTHS,
      valor_vehiculo: STORY_FINANCE_FIXTURES.VEHICLE_VALUE_USD,
    },
  };

  return {
    created_at: options.createdAt,
    id: options.id,
    payload,
    regime: CREDIT_APPLICATION_REGIMES.PHYSICAL,
    selected_banks: [SELECTED_BANK_CODES.BAC],
    status: options.status,
    template_version: 'v1',
    user_id: STORY_USER_ID,
  };
};

const createStoryLegalPendingRow = (): CreditApplicationRow => {
  const payload: Extract<MasterCreditApplicationPayload, { regime: 'legal' }> =
    {
      applicant: {
        regime: CREDIT_APPLICATION_REGIMES.LEGAL,
        values: {
          identificationNumber: '3-101-842190',
          identificationType: 'legal_id',
          legalName: 'Inversiones Cafetaleras del Brunca S.A.',
          representativeIdentification: '1-1345-0678',
          representativeName: 'Esteban Morales Solís',
        },
        vehicleBeneficiary: 'same_holder',
      },
      bankAuthorizations: {
        autoriza_buros_credito: true,
        autoriza_sugef_cic: true,
        banco_bac: true,
        banco_bncr: true,
        banco_carro_facil: false,
        banco_promerica: false,
        banco_scotiabank: false,
      },
      contact: {
        commercialActivity: {
          accountingPhone: '+506 2771-4400',
          constitutionDate: '12-03-2016',
          economicSector: 'Comercio',
          economicSectorOther: '',
          employeesCount: STORY_FINANCE_FIXTURES.EMPLOYEES_COUNT,
          mainActivity: 'Agroindustria y distribución',
        },
        commercialAddress: {
          canton: 'Pérez Zeledón',
          district: 'Daniel Flores',
          exactAddress: ' Carretera Interamericana Sur km 136',
          province: 'San José',
        },
        commercialReference: {
          companyReference: 'CoriMotors S.A.',
          ibanAccount: 'CR05015202001026284066',
          referencePhone: '+506 2299-9999',
        },
        contactInfo: {
          cellPhone: '+506 8700-1122',
          email: 'finanzas@bruncacr.com',
          officePhone: '+506 2771-4411',
        },
        financialStatements: {
          currency: 'USD',
          grossSales: STORY_FINANCE_FIXTURES.GROSS_SALES_USD,
          netProfit: STORY_FINANCE_FIXTURES.NET_PROFIT_USD,
          otherIncomes: STORY_FINANCE_FIXTURES.OTHER_INCOMES,
        },
      },
      regime: CREDIT_APPLICATION_REGIMES.LEGAL,
      selectedBanks: [SELECTED_BANK_CODES.BAC, SELECTED_BANK_CODES.BNCR],
      status: APPLICATION_STATUS_VALUES.PENDING,
      templateVersion: 'v1',
      userId: STORY_USER_ID,
      vehicleCredit: {
        anio: '2026',
        color: 'Gris Metálico',
        marca: 'BYD',
        modelo: 'Song Plus DM-i',
        moneda: 'USD',
        monto_financiar: STORY_FINANCE_FIXTURES.FINANCED_AMOUNT_USD,
        monto_prima: STORY_FINANCE_FIXTURES.DOWN_PAYMENT_USD,
        plazo_meses: STORY_FINANCE_FIXTURES.TERM_MONTHS,
        valor_vehiculo: STORY_FINANCE_FIXTURES.VEHICLE_VALUE_USD,
      },
    };

  return {
    created_at: STORY_TIMESTAMPS.PENDING,
    id: 'story-history-pending-1',
    payload,
    regime: CREDIT_APPLICATION_REGIMES.LEGAL,
    selected_banks: [SELECTED_BANK_CODES.BAC, SELECTED_BANK_CODES.BNCR],
    status: APPLICATION_STATUS_VALUES.PENDING,
    template_version: 'v1',
    user_id: STORY_USER_ID,
  };
};

const STORY_LOADED_ROWS: CreditApplicationRow[] = [
  createStoryPhysicalRow({
    createdAt: STORY_TIMESTAMPS.APPROVED,
    firstLastName: 'Montero',
    firstName: 'Sofía',
    id: 'story-history-approved-1',
    identificationNumber: '1-1489-0321',
    marca: 'BYD',
    modelo: 'Seal AWD Performance',
    secondLastName: 'Chinchilla',
    status: APPLICATION_STATUS_VALUES.APPROVED,
  }),
  createStoryLegalPendingRow(),
  createStoryPhysicalRow({
    createdAt: STORY_TIMESTAMPS.REJECTED,
    firstLastName: 'Jiménez',
    firstName: 'Carlos',
    id: 'story-history-rejected-1',
    identificationNumber: '1-1324-0987',
    marca: 'BYD',
    modelo: 'Yuan Pro',
    secondLastName: 'Solano',
    status: APPLICATION_STATUS_VALUES.REJECTED,
  }),
  createStoryPhysicalRow({
    createdAt: STORY_TIMESTAMPS.DRAFT,
    firstLastName: 'Rojas',
    firstName: 'Mariana',
    id: 'story-history-draft-1',
    identificationNumber: '2-0745-0612',
    marca: 'BYD',
    modelo: 'Dolphin Mini',
    secondLastName: 'Quesada',
    status: APPLICATION_STATUS_VALUES.DRAFT,
  }),
];

const LOADED_STORY_CLIENT = createStorySupabaseClient({
  data: STORY_LOADED_ROWS,
  error: null,
});

const EMPTY_STORY_CLIENT = createStorySupabaseClient({
  data: [],
  error: null,
});

const ERROR_STORY_CLIENT = createStorySupabaseClient({
  data: null,
  error: {
    code: 'ERR_NETWORK',
    message: 'Network request failed',
  },
});

const handleStoryNavigate = (): void => undefined;
const handleStoryRetryDossier = (): void => undefined;
const handleStoryQuickPrint = async (): Promise<void> => Promise.resolve();

const meta = {
  argTypes: {
    client: { control: false },
    onNavigateToDossier: { action: 'onNavigateToDossier', control: false },
    onPressRetryDossier: { action: 'onPressRetryDossier', control: false },
    onQuickPrint: { action: 'onQuickPrint', control: false },
  },
  args: {
    client: LOADED_STORY_CLIENT,
    onNavigateToDossier: handleStoryNavigate,
    onPressRetryDossier: handleStoryRetryDossier,
    onQuickPrint: handleStoryQuickPrint,
  },
  component: HistoryScreenView,
  decorators: [
    (Story: React.ComponentType): React.JSX.Element => (
      <View className='w-full flex-1 bg-background'>
        <Story />
      </View>
    ),
  ],
  title: 'Features/History/HistoryScreenView',
} satisfies Meta<typeof HistoryScreenView>;

export default meta;

type Story = StoryObj<typeof meta>;

export const DefaultLoaded: Story = {
  args: {
    client: LOADED_STORY_CLIENT,
  },
};

export const EmptyState: Story = {
  args: {
    client: EMPTY_STORY_CLIENT,
  },
};

export const ErrorState: Story = {
  args: {
    client: ERROR_STORY_CLIENT,
  },
};
