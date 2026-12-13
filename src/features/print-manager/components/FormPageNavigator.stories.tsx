import type { Meta, StoryObj } from '@storybook/react-native';
import React from 'react';
import { View } from 'react-native';
import { esCR } from '@/shared/i18n';
import {
  PRINT_MANAGER_PAGE_COUNTS,
  PRINT_MANAGER_PAGE_NUMBERS,
  PRINT_MANAGER_TEMPLATE_TOKENS,
} from '../constants';
import { FormPageNavigator } from './FormPageNavigator';

const handleActionStory = (): void => undefined;

const MIDDLE_PAGE_NUMBER = 2;

const formatCounter = (current: number): string =>
  esCR.printManager.header.pageCounterTemplate
    .replace(PRINT_MANAGER_TEMPLATE_TOKENS.CURRENT, String(current))
    .replace(
      PRINT_MANAGER_TEMPLATE_TOKENS.TOTAL,
      String(PRINT_MANAGER_PAGE_COUNTS.TOTAL_PAGES_COUNT),
    );

const meta = {
  argTypes: {
    onNextPage: { action: 'onNextPage', control: false },
    onPreviousPage: { action: 'onPreviousPage', control: false },
    onTogglePrintCurrentPageOnly: {
      action: 'onTogglePrintCurrentPageOnly',
      control: false,
    },
  },
  args: {
    canGoNext: true,
    canGoPrevious: false,
    currentPageTitle: esCR.printManager.pages.physical.page1,
    disabled: false,
    onNextPage: handleActionStory,
    onPreviousPage: handleActionStory,
    onTogglePrintCurrentPageOnly: handleActionStory,
    pageCounterLabel: formatCounter(PRINT_MANAGER_PAGE_NUMBERS.MIN_PAGE),
    printCurrentPageOnly: false,
  },
  component: FormPageNavigator,
  decorators: [
    (Story: React.ComponentType): React.JSX.Element => (
      <View className='w-full flex-1 justify-center bg-background'>
        <Story />
      </View>
    ),
  ],
  title: 'Features/PrintManager/FormPageNavigator',
} satisfies Meta<typeof FormPageNavigator>;

export default meta;

type Story = StoryObj<typeof meta>;

export const FirstPage: Story = {};

export const MiddlePageSinglePrintChecked: Story = {
  args: {
    canGoNext: true,
    canGoPrevious: true,
    currentPageTitle: esCR.printManager.pages.physical.page2,
    pageCounterLabel: formatCounter(MIDDLE_PAGE_NUMBER),
    printCurrentPageOnly: true,
  },
};

export const LastPageLegalRegime: Story = {
  args: {
    canGoNext: false,
    canGoPrevious: true,
    currentPageTitle: esCR.printManager.pages.legal.page4,
    pageCounterLabel: formatCounter(PRINT_MANAGER_PAGE_NUMBERS.MAX_PAGE),
    printCurrentPageOnly: false,
  },
};
