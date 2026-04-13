import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getTheme } from '../../constants/theme';
import { useUiPreferences } from '../../hooks/useUiPreferences';

interface Props {
  icon: string;
  title: string;
  subtitle: string;
  onPress: () => void;
}

export function QuickActionCard({ icon, title, subtitle, onPress }: Props) {
  const { colorMode } = useUiPreferences();
  const theme = getTheme(colorMode);

  const styles = StyleSheet.create({
    card: {
      flex: 1,
      minWidth: 170,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: theme.spacing.xl,
      gap: theme.spacing.sm,
      ...theme.shadows.soft,
    },
    pressed: {
      transform: [{ scale: 0.988 }],
    },
    iconWrap: {
      width: 54,
      height: 54,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.primarySoft,
    },
    iconText: {
      color: theme.colors.primaryDark,
      fontWeight: '900',
      fontSize: 18,
    },
    title: {
      color: theme.colors.text,
      fontSize: theme.typography.body,
      fontWeight: '800',
    },
    subtitle: {
      color: theme.colors.textMuted,
      lineHeight: 21,
      fontSize: theme.typography.bodySm,
    },
  });

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.iconWrap}>
        <Text style={styles.iconText}>{icon}</Text>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </Pressable>
  );
}
