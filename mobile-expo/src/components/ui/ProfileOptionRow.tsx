import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getTheme } from '../../constants/theme';
import { useUiPreferences } from '../../hooks/useUiPreferences';

interface Props {
  icon: string;
  title: string;
  subtitle: string;
  onPress?: () => void;
  danger?: boolean;
}

export function ProfileOptionRow({ icon, title, subtitle, onPress, danger = false }: Props) {
  const { colorMode } = useUiPreferences();
  const theme = getTheme(colorMode);
  const styles = StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.md,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: theme.spacing.md,
    },
    pressed: {
      opacity: 0.92,
      transform: [{ scale: 0.992 }],
    },
    rowDanger: {
      borderColor: colorMode === 'dark' ? '#6a3343' : '#ffd8e3',
    },
    iconWrap: {
      width: 42,
      height: 42,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.primarySoft,
    },
    iconWrapDanger: {
      backgroundColor: colorMode === 'dark' ? '#3a2030' : '#ffe9f0',
    },
    iconText: {
      color: theme.colors.primaryDark,
      fontWeight: '900',
      fontSize: 18,
    },
    iconTextDanger: {
      color: theme.colors.danger,
    },
    copy: {
      flex: 1,
    },
    title: {
      color: theme.colors.text,
      fontWeight: '800',
    },
    titleDanger: {
      color: theme.colors.danger,
    },
    subtitle: {
      color: theme.colors.textMuted,
      marginTop: 3,
      lineHeight: 18,
      fontSize: theme.typography.caption,
    },
    chevron: {
      color: theme.colors.textSoft,
      fontSize: 20,
      fontWeight: '700',
    },
  });

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed, danger && styles.rowDanger]}
    >
      <View style={[styles.iconWrap, danger && styles.iconWrapDanger]}>
        <Text style={[styles.iconText, danger && styles.iconTextDanger]}>{icon}</Text>
      </View>
      <View style={styles.copy}>
        <Text style={[styles.title, danger && styles.titleDanger]}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      <Text style={styles.chevron}>{'>'}</Text>
    </Pressable>
  );
}
