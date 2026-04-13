import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';

import { getTheme } from '../../constants/theme';
import { useUiPreferences } from '../../hooks/useUiPreferences';

interface Props {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'outline' | 'danger' | 'secondary';
  style?: ViewStyle;
}

export function AppButton({
  label,
  onPress,
  disabled = false,
  variant = 'primary',
  style,
}: Props) {
  const { colorMode } = useUiPreferences();
  const theme = getTheme(colorMode);
  const styles = StyleSheet.create({
    base: {
      minHeight: 60,
      borderRadius: theme.radius.lg,
      paddingVertical: 17,
      paddingHorizontal: 20,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: 'transparent',
    },
    primary: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
      ...theme.shadows.soft,
    },
    secondary: {
      backgroundColor: theme.colors.primarySoft,
      borderColor: theme.colors.border,
    },
    outline: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.borderStrong,
    },
    danger: {
      backgroundColor: theme.colors.danger,
      ...theme.shadows.soft,
    },
    disabled: {
      opacity: 0.55,
    },
    pressed: {
      transform: [{ scale: 0.988 }],
    },
    text: {
      color: '#ffffff',
      fontWeight: '800',
      fontSize: theme.typography.body,
    },
    textAlt: {
      color: theme.colors.text,
      fontWeight: '700',
      fontSize: theme.typography.body,
    },
  });

  const textStyle =
    variant === 'outline' || variant === 'secondary' ? styles.textAlt : styles.text;

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      <Text style={textStyle}>{label}</Text>
    </Pressable>
  );
}
