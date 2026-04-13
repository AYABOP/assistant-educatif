import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { getTheme } from '../../constants/theme';
import { useUiPreferences } from '../../hooks/useUiPreferences';

interface Props {
  title: string;
  subtitle: string;
  content: string;
}

export function ResultSection({ title, subtitle, content }: Props) {
  const { colorMode } = useUiPreferences();
  const theme = getTheme(colorMode);
  const { width } = useWindowDimensions();
  const isWide = width >= 960;

  const styles = StyleSheet.create({
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: isWide ? theme.spacing.xl : theme.spacing.lg,
      gap: theme.spacing.sm,
      ...theme.shadows.soft,
    },
    title: {
      color: theme.colors.text,
      fontSize: theme.typography.titleSm,
      fontWeight: '900',
    },
    subtitle: {
      color: theme.colors.textMuted,
      lineHeight: 20,
    },
    content: {
      color: theme.colors.textMuted,
      lineHeight: 26,
      fontSize: theme.typography.body,
    },
  });

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      <Text style={styles.content}>{content}</Text>
    </View>
  );
}
