import type { Meta, StoryObj } from '@storybook/react-native';
import React from 'react';
import { View } from 'react-native';
import { esCR } from '@/shared/i18n';
import { VerificationHeader } from './VerificationHeader';

const handleCloseStory = (): void => undefined;

const meta = {
  argTypes: {
    onClose: { action: 'onClose', control: false },
  },
  args: {
    disabled: false,
    onClose: handleCloseStory,
    title: esCR.printManager.header.title,
  },
  component: VerificationHeader,
  decorators: [
    (Story: React.ComponentType): React.JSX.Element => (
      <View className='w-full flex-1 justify-center bg-background'>
        <Story />
      </View>
    ),
  ],
  title: 'Features/PrintManager/VerificationHeader',
} satisfies Meta<typeof VerificationHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
