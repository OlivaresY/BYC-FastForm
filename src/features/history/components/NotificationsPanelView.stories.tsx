import type { Meta, StoryObj } from '@storybook/react-native';
import React from 'react';
import { ModalStoryWrapper } from '@/shared/components';
import { esCR } from '@/shared/i18n';
import {
  APPLICATION_STATUS_VALUES,
  HISTORY_TEMPLATE_TOKENS,
} from '../constants';
import { formatDossierDate } from '../services';
import type {
  DossierNotificationItem,
  DossierNotificationStatus,
  NotificationsPanelViewProps,
} from '../types';
import { NotificationsPanelView } from './NotificationsPanelView';

const STORY_WRAPPER_TITLES = {
  ALL_READ: 'Abrir Notificaciones (Leídas)',
  EMPTY: 'Abrir Notificaciones (Vacío)',
  LONG_LIST: 'Abrir Notificaciones (Lista larga)',
  MIXED: 'Abrir Notificaciones (1 nueva)',
  UNKNOWN_FALLBACK: 'Abrir Notificaciones (Estado neutral)',
} as const;

const STORY_HISTORIC_DATE = '2026-11-10T16:00:00.000Z' as const;

const handleStoryAction = (): void => undefined;

const formatStoryDescription = (
  template: string,
  applicantName: string,
  vehicleSummary: string,
): string =>
  template
    .replace(HISTORY_TEMPLATE_TOKENS.APPLICANT, applicantName)
    .replace(HISTORY_TEMPLATE_TOKENS.VEHICLE, vehicleSummary);

const formatRelativeMinutes = (minutes: number): string =>
  esCR.history.relativeTime.minutesAgo.replace(
    HISTORY_TEMPLATE_TOKENS.COUNT,
    String(minutes),
  );

const formatRelativeHours = (hours: number): string =>
  esCR.history.relativeTime.hoursAgo.replace(
    HISTORY_TEMPLATE_TOKENS.COUNT,
    String(hours),
  );

const formatRelativeDays = (days: number): string =>
  esCR.history.relativeTime.daysAgo.replace(
    HISTORY_TEMPLATE_TOKENS.COUNT,
    String(days),
  );

const MIXED_NOTIFICATIONS: DossierNotificationItem[] = [
  {
    applicantName: 'Carlos Eduardo Jiménez Vargas',
    description: formatStoryDescription(
      esCR.history.notifications.rejectedDescription,
      'Carlos Eduardo Jiménez Vargas',
      'BYD Yuan Pro 2026',
    ),
    dossierId: 'dossier-story-rejected-1',
    id: 'notif-story-1',
    isRead: false,
    relativeTime: formatRelativeMinutes(5),
    status: APPLICATION_STATUS_VALUES.REJECTED,
    title: esCR.history.notifications.rejectedTitle,
  },
  {
    applicantName: 'Sofía Valeria Montero Chinchilla',
    description: formatStoryDescription(
      esCR.history.notifications.approvedDescription,
      'Sofía Valeria Montero Chinchilla',
      'BYD Seal 2026',
    ),
    dossierId: 'dossier-story-approved-1',
    id: 'notif-story-2',
    isRead: true,
    relativeTime: formatRelativeHours(2),
    status: APPLICATION_STATUS_VALUES.APPROVED,
    title: esCR.history.notifications.approvedTitle,
  },
];

const ALL_READ_NOTIFICATIONS: DossierNotificationItem[] = MIXED_NOTIFICATIONS.map(
  (item) => ({
    ...item,
    isRead: true,
  }),
).concat([
  {
    applicantName: 'María Fernanda Solano Quesada',
    description: formatStoryDescription(
      esCR.history.notifications.approvedDescription,
      'María Fernanda Solano Quesada',
      'BYD Dolphin Mini 2026',
    ),
    dossierId: 'dossier-story-approved-2',
    id: 'notif-story-3',
    isRead: true,
    relativeTime: formatDossierDate(STORY_HISTORIC_DATE),
    status: APPLICATION_STATUS_VALUES.APPROVED,
    title: esCR.history.notifications.approvedTitle,
  },
]);

const LONG_SCROLLABLE_NOTIFICATIONS: DossierNotificationItem[] = [
  {
    applicantName:
      'Corporación Agroindustrial e Importadora Metropolitana del Pacífico Sur S.A.',
    description: formatStoryDescription(
      esCR.history.notifications.approvedDescription,
      'Corporación Agroindustrial e Importadora Metropolitana del Pacífico Sur S.A.',
      'BYD Tang EV 2026',
    ),
    dossierId: 'dossier-story-long-1',
    id: 'notif-long-1',
    isRead: false,
    relativeTime: esCR.history.relativeTime.justNow,
    status: APPLICATION_STATUS_VALUES.APPROVED,
    title: esCR.history.notifications.approvedTitle,
  },
  {
    applicantName:
      'Servicios Logísticos y Financieros Integrales del Valle Central S.A.',
    description: formatStoryDescription(
      esCR.history.notifications.rejectedDescription,
      'Servicios Logísticos y Financieros Integrales del Valle Central S.A.',
      'BYD Song Plus DM-i 2026',
    ),
    dossierId: 'dossier-story-long-2',
    id: 'notif-long-2',
    isRead: false,
    relativeTime: formatRelativeMinutes(18),
    status: APPLICATION_STATUS_VALUES.REJECTED,
    title: esCR.history.notifications.rejectedTitle,
  },
  {
    applicantName: 'Transportes Interprovinciales Costa Rica Caribe S.A.',
    description: formatStoryDescription(
      esCR.history.notifications.approvedDescription,
      'Transportes Interprovinciales Costa Rica Caribe S.A.',
      'BYD Atto 3 2026',
    ),
    dossierId: 'dossier-story-long-3',
    id: 'notif-long-3',
    isRead: true,
    relativeTime: formatRelativeHours(4),
    status: APPLICATION_STATUS_VALUES.APPROVED,
    title: esCR.history.notifications.approvedTitle,
  },
  {
    applicantName: 'Inmobiliaria y Desarrollos Turísticos Guanacaste Norte S.A.',
    description: formatStoryDescription(
      esCR.history.notifications.rejectedDescription,
      'Inmobiliaria y Desarrollos Turísticos Guanacaste Norte S.A.',
      'BYD Sealion 7 2026',
    ),
    dossierId: 'dossier-story-long-4',
    id: 'notif-long-4',
    isRead: true,
    relativeTime: formatRelativeDays(2),
    status: APPLICATION_STATUS_VALUES.REJECTED,
    title: esCR.history.notifications.rejectedTitle,
  },
  {
    applicantName: 'Distribuidora Automotriz Especializada Escazú S.R.L.',
    description: formatStoryDescription(
      esCR.history.notifications.approvedDescription,
      'Distribuidora Automotriz Especializada Escazú S.R.L.',
      'BYD King DM-i 2026',
    ),
    dossierId: 'dossier-story-long-5',
    id: 'notif-long-5',
    isRead: true,
    relativeTime: formatRelativeDays(5),
    status: APPLICATION_STATUS_VALUES.APPROVED,
    title: esCR.history.notifications.approvedTitle,
  },
  {
    applicantName: 'Comercializadora Técnica de Equipos Médicos Heredia S.A.',
    description: formatStoryDescription(
      esCR.history.notifications.approvedDescription,
      'Comercializadora Técnica de Equipos Médicos Heredia S.A.',
      'BYD Han EV 2026',
    ),
    dossierId: 'dossier-story-long-6',
    id: 'notif-long-6',
    isRead: true,
    relativeTime: formatDossierDate(STORY_HISTORIC_DATE),
    status: APPLICATION_STATUS_VALUES.APPROVED,
    title: esCR.history.notifications.approvedTitle,
  },
];

const UNKNOWN_STATUS_NOTIFICATIONS: DossierNotificationItem[] = [
  {
    applicantName: 'Luis Diego Alfaro Méndez',
    description: '',
    dossierId: 'dossier-story-unknown-1',
    id: 'notif-unknown-1',
    isRead: false,
    relativeTime: esCR.history.relativeTime.justNow,
    status: 'UnexpectedStatus' as unknown as DossierNotificationStatus,
    title: '',
  },
  MIXED_NOTIFICATIONS[1],
];

interface NotificationsPanelStoryPreviewProps
  extends NotificationsPanelViewProps {
  wrapperTitle: string;
}

const NotificationsPanelStoryPreview = ({
  wrapperTitle,
  ...panelProps
}: NotificationsPanelStoryPreviewProps): React.JSX.Element => (
  <ModalStoryWrapper title={wrapperTitle}>
    {(isOpen, handleCloseWrapper): React.JSX.Element => (
      <NotificationsPanelView
        {...panelProps}
        isVisible={isOpen}
        onClose={(): void => {
          panelProps.onClose();
          handleCloseWrapper();
        }}
      />
    )}
  </ModalStoryWrapper>
);

NotificationsPanelStoryPreview.displayName = 'NotificationsPanelStoryPreview';

const meta = {
  argTypes: {
    isVisible: { control: false },
    onClose: { action: 'onClose', control: false },
    onMarkAllRead: { action: 'onMarkAllRead', control: false },
    onPressNotification: { action: 'onPressNotification', control: false },
  },
  args: {
    isVisible: false,
    notifications: MIXED_NOTIFICATIONS,
    onClose: handleStoryAction,
    onMarkAllRead: handleStoryAction,
    onPressNotification: handleStoryAction,
  },
  component: NotificationsPanelView,
  title: 'Features/History/NotificationsPanelView',
} satisfies Meta<typeof NotificationsPanelView>;

export default meta;

type Story = StoryObj<typeof meta>;

export const MixedUnreadAndRead: Story = {
  args: {
    notifications: MIXED_NOTIFICATIONS,
  },
  render: (args) => (
    <NotificationsPanelStoryPreview
      {...args}
      wrapperTitle={STORY_WRAPPER_TITLES.MIXED}
    />
  ),
};

export const AllRead: Story = {
  args: {
    notifications: ALL_READ_NOTIFICATIONS,
  },
  render: (args) => (
    <NotificationsPanelStoryPreview
      {...args}
      wrapperTitle={STORY_WRAPPER_TITLES.ALL_READ}
    />
  ),
};

export const EmptyState: Story = {
  args: {
    notifications: [],
  },
  render: (args) => (
    <NotificationsPanelStoryPreview
      {...args}
      wrapperTitle={STORY_WRAPPER_TITLES.EMPTY}
    />
  ),
};

export const LongApplicantAndScrollableList: Story = {
  args: {
    notifications: LONG_SCROLLABLE_NOTIFICATIONS,
  },
  render: (args) => (
    <NotificationsPanelStoryPreview
      {...args}
      wrapperTitle={STORY_WRAPPER_TITLES.LONG_LIST}
    />
  ),
};

export const UnknownStatusFallback: Story = {
  args: {
    notifications: UNKNOWN_STATUS_NOTIFICATIONS,
  },
  render: (args) => (
    <NotificationsPanelStoryPreview
      {...args}
      wrapperTitle={STORY_WRAPPER_TITLES.UNKNOWN_FALLBACK}
    />
  ),
};
