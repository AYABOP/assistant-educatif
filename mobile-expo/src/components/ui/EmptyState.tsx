import { StyleSheet, Text, View } from 'react-native';

import { theme } from '../../constants/theme';

interface Props {
  title: string;
  message: string;
  icon?: string;
}

function resolveIcon(icon: string): string {
  const trimmed = icon.trim();
  if (!trimmed) return '*';
  if (trimmed.length <= 2) return trimmed;
  return '*';
}

export function EmptyState({ title, message, icon = '*' }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.iconWrap}>
        <Text style={styles.iconText}>{resolveIcon(icon)}</Text>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.xl,
    gap: theme.spacing.sm,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 20,
    backgroundColor: theme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  iconText: {
    color: theme.colors.primaryDark,
    fontSize: 22,
    fontWeight: '900',
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.titleSm,
    fontWeight: '900',
  },
  message: {
    color: theme.colors.textMuted,
    lineHeight: 22,
    textAlign: 'center',
  },
});
