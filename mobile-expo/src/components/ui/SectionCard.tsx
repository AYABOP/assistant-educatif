import { PropsWithChildren, ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { getTheme } from '../../constants/theme';
import { useUiPreferences } from '../../hooks/useUiPreferences';

interface Props extends PropsWithChildren {
  title: string;
  subtitle?: string;
  headerRight?: ReactNode;
}

export function SectionCard({ title, subtitle, headerRight, children }: Props) {
  const { colorMode } = useUiPreferences();
  const theme = getTheme(colorMode);
  const styles = StyleSheet.create({
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: theme.spacing.xl,
      ...theme.shadows.card,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: theme.spacing.md,
    },
    headerCopy: {
      flex: 1,
    },
    headerRight: {
      flexShrink: 0,
    },
    title: {
      color: theme.colors.text,
      fontSize: theme.typography.titleSm,
      fontWeight: '900',
    },
    subtitle: {
      color: theme.colors.textMuted,
      marginTop: 8,
      lineHeight: 21,
    },
    body: {
      marginTop: theme.spacing.lg,
      gap: theme.spacing.lg,
    },
  });

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        {headerRight ? <View style={styles.headerRight}>{headerRight}</View> : null}
      </View>
      <View style={styles.body}>{children}</View>
    </View>
  );
}
