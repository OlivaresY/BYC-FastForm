import type { Meta, StoryObj } from '@storybook/react-native';
import React from 'react';
import { View } from 'react-native';
import { SELECTED_BANK_CODES } from '@/features/credit-wizard/types';
import { esCR } from '@/shared/i18n';
import {
  PRINT_MANAGER_BANK_CONFIG,
  PRINT_MANAGER_PAGE_COUNTS,
  PRINT_MANAGER_TEMPLATE_TOKENS,
} from '../constants';
import type { PrintManagerBankId } from '../types';
import { BankPrintSelector } from './BankPrintSelector';

const handleToggleBankStory = (_bankId: PrintManagerBankId): void => undefined;

const createIsBankSelected =
  (selectedCodes: readonly PrintManagerBankId[]) =>
  (bankId: PrintManagerBankId): boolean =>
    selectedCodes.includes(bankId);

const SELECTED_TWO_BANKS_COUNT = 2;
const TWO_BANKS_TOTAL_PAGES =
  SELECTED_TWO_BANKS_COUNT * PRINT_MANAGER_PAGE_COUNTS.TOTAL_PAGES_COUNT;

const TWO_BANKS = [
  PRINT_MANAGER_BANK_CONFIG[SELECTED_BANK_CODES.BAC],
  PRINT_MANAGER_BANK_CONFIG[SELECTED_BANK_CODES.BNCR],
] as const;

const THREE_BANKS = [
  PRINT_MANAGER_BANK_CONFIG[SELECTED_BANK_CODES.BAC],
  PRINT_MANAGER_BANK_CONFIG[SELECTED_BANK_CODES.BNCR],
  PRINT_MANAGER_BANK_CONFIG[SELECTED_BANK_CODES.SCOTIABANK],
] as const;

const meta = {
  argTypes: {
    isBankSelected: { control: false },
    onToggleBank: { action: 'onToggleBank', control: false },
  },
  args: {
    availableBanks: TWO_BANKS,
    disabled: false,
    isBankSelected: createIsBankSelected([
      SELECTED_BANK_CODES.BAC,
      SELECTED_BANK_CODES.BNCR,
    ]),
    onToggleBank: handleToggleBankStory,
    selectedBanksBadgeLabel:
      esCR.printManager.badges.selectedBanksPlural.replace(
        PRINT_MANAGER_TEMPLATE_TOKENS.COUNT,
        String(SELECTED_TWO_BANKS_COUNT),
      ),
    totalPagesBadgeLabel: esCR.printManager.badges.totalPagesPlural.replace(
      PRINT_MANAGER_TEMPLATE_TOKENS.COUNT,
      String(TWO_BANKS_TOTAL_PAGES),
    ),
  },
  component: BankPrintSelector,
  decorators: [
    (Story: React.ComponentType): React.JSX.Element => (
      <View className='w-full flex-1 justify-center bg-background'>
        <Story />
      </View>
    ),
  ],
  title: 'Features/PrintManager/BankPrintSelector',
} satisfies Meta<typeof BankPrintSelector>;

export default meta;

type Story = StoryObj<typeof meta>;

export const MultiBankSelected: Story = {};

export const ThreeBanksWithScrollCue: Story = {
  args: {
    availableBanks: THREE_BANKS,
    isBankSelected: createIsBankSelected([
      SELECTED_BANK_CODES.BAC,
      SELECTED_BANK_CODES.SCOTIABANK,
    ]),
    selectedBanksBadgeLabel:
      esCR.printManager.badges.selectedBanksPlural.replace(
        PRINT_MANAGER_TEMPLATE_TOKENS.COUNT,
        String(SELECTED_TWO_BANKS_COUNT),
      ),
    totalPagesBadgeLabel: esCR.printManager.badges.totalPagesPlural.replace(
      PRINT_MANAGER_TEMPLATE_TOKENS.COUNT,
      String(TWO_BANKS_TOTAL_PAGES),
    ),
  },
};

export const EmptyBanks: Story = {
  args: {
    availableBanks: [],
    isBankSelected: createIsBankSelected([]),
    selectedBanksBadgeLabel: esCR.printManager.badges.selectedBanksZero,
    totalPagesBadgeLabel: esCR.printManager.badges.totalPagesZero,
  },
};
