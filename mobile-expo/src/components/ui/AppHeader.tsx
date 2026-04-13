import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { getTheme } from '../../constants/theme';
import { useUiPreferences } from '../../hooks/useUiPreferences';

interface Props {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  rightSlot?: ReactNode;
}

export function AppHeader({ eyebrow, title, subtitle, rightSlot }: Props) {
  const { colorMode } = useUiPreferences();
  const theme = getTheme(colorMode);
  const styles = StyleSheet.create({
    wrap: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: theme.spacing.md,
    },
    copy: {
      flex: 1,
    },
    rightSlot: {
      flexShrink: 0,
    },
    eyebrow: {
      color: theme.colors.primaryDark,
      fontSize: theme.typography.caption,
      fontWeight: '800',
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      marginBottom: 8,
    },
    title: {
      color: theme.colors.text,
      fontSize: theme.typography.hero,
      lineHeight: 42,
      fontWeight: '900',
    },
    subtitle: {
      color: theme.colors.textMuted,
      marginTop: 10,
      lineHeight: 25,
      fontSize: theme.typography.body,
    },
  });

  return (
    <View style={styles.wrap}>
      <View style={styles.copy}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {rightSlot ? <View style={styles.rightSlot}>{rightSlot}</View> : null}
    </View>
  );
}
