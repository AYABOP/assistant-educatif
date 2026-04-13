import { StyleSheet, Text, View } from 'react-native';

import type { BackendHealthResponse } from '../../types/health';
import { theme } from '../../constants/theme';
import { AppButton } from './AppButton';
import { StateView } from './StateView';

interface Props {
  data: BackendHealthResponse | null;
  loading?: boolean;
  error?: string | null;
  onRefresh?: () => void;
}

export function BackendStatusCard({ data, loading = false, error, onRefresh }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Workspace overview</Text>
      <Text style={styles.subtitle}>
        A quick glance at the availability of your study space and recent content.
      </Text>

      {loading ? <StateView type="loading" message="Refreshing your workspace..." /> : null}
      {!loading && error ? <StateView type="error" message={error} /> : null}

      {!loading && !error && data ? (
        <View style={styles.grid}>
          <View style={styles.item}>
            <Text style={styles.label}>Workspace</Text>
            <Text style={styles.value}>Available</Text>
          </View>
          <View style={styles.item}>
            <Text style={styles.label}>Access</Text>
            <Text style={[styles.value, data.status === 'ok' ? styles.ok : styles.warn]}>
              {data.status === 'ok' ? 'Ready' : 'Check needed'}
            </Text>
          </View>
          <View style={styles.item}>
            <Text style={styles.label}>Sessions</Text>
            <Text style={styles.value}>Synced</Text>
          </View>
          <View style={styles.item}>
            <Text style={styles.label}>Notes</Text>
            <Text style={[styles.value, data.openai_configured ? styles.ok : styles.warn]}>
              {data.openai_configured ? 'Ready' : 'Unavailable'}
            </Text>
          </View>
        </View>
      ) : null}

      {onRefresh ? <AppButton label="Refresh" onPress={onRefresh} variant="secondary" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.xl,
    gap: theme.spacing.md,
    ...theme.shadows.card,
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.titleSm,
    fontWeight: '900',
  },
  subtitle: {
    color: theme.colors.textMuted,
    lineHeight: 22,
  },
  grid: {
    gap: theme.spacing.sm,
  },
  item: {
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
    gap: 4,
  },
  label: {
    color: theme.colors.textSoft,
    fontSize: theme.typography.caption,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  value: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: '800',
  },
  ok: {
    color: theme.colors.success,
  },
  warn: {
    color: theme.colors.warning,
  },
});
