import type { Meta, StoryObj } from '@storybook/react-native';
import React from 'react';
import { View } from 'react-native';
import { esCR } from '@/shared/i18n';
import { VerificationActionFooter } from './VerificationActionFooter';

const handleFooterActionStory = (): void => undefined;

const meta = {
  argTypes: {
    onEditData: { action: 'onEditData', control: false },
    onPrintForms: { action: 'onPrintForms', control: false },
  },
  args: {
    approvalLockReason: null,
    canExecutePrint: true,
    canPrint: true,
    isPrinting: false,
    onEditData: handleFooterActionStory,
    onPrintForms: handleFooterActionStory,
  },
  component: VerificationActionFooter,
  decorators: [
    (Story: React.ComponentType): React.JSX.Element => (
      <View className='w-full flex-1 justify-end bg-background'>
        <Story />
      </View>
    ),
  ],
  title: 'Features/PrintManager/VerificationActionFooter',
} satisfies Meta<typeof VerificationActionFooter>;

export default meta;

type Story = StoryObj<typeof meta>;

export const ApprovedReadyToPrint: Story = {};

export const PrintingInProgress: Story = {
  args: {
    canExecutePrint: false,
    canPrint: true,
    isPrinting: true,
  },
};

export const BlockedNonApproved: Story = {
  args: {
    approvalLockReason: esCR.printManager.approvalLock.pendingMessage,
    canExecutePrint: false,
    canPrint: false,
    isPrinting: false,
  },
};

export const DisabledNoBanksSelected: Story = {
  args: {
    approvalLockReason: null,
    canExecutePrint: false,
    canPrint: true,
    isPrinting: false,
  },
};
