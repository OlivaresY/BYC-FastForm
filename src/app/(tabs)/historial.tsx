import React from 'react';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { HistoryScreenView } from '@/features/history';

const HISTORIAL_SAFE_AREA_EDGES: readonly Edge[] = ['top'];

const HISTORIAL_STYLES = {
  CONTAINER: 'flex-1 bg-background',
} as const;

const HISTORIAL_TEST_IDS = {
  CONTAINER: 'historial-shell-container',
} as const;

const HistorialScreen = (): React.JSX.Element => (
  <SafeAreaView
    className={HISTORIAL_STYLES.CONTAINER}
    edges={HISTORIAL_SAFE_AREA_EDGES}
    testID={HISTORIAL_TEST_IDS.CONTAINER}
  >
    <HistoryScreenView />
  </SafeAreaView>
);

export default HistorialScreen;
