import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { theme } from '../../constants/theme';

interface Props {
  type: 'loading' | 'empty' | 'error' | 'success';
  message: string;
}

export function StateView({ type, message }: Props) {
  return (
    <View style={[styles.wrap, type === 'loading' ? styles.loading : null]}>
      {type === 'loading' ? <ActivityIndicator color={theme.colors.primaryDark} size="small" /> : null}
      <Text
        style={[
          styles.text,
          type === 'error' ? styles.error : null,
          type === 'success' ? styles.success : null,
        ]}
      >
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
    marginVertical: theme.spacing.xs,
    gap: 8,
  },
  loading: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  text: {
    color: theme.colors.textMuted,
    fontSize: theme.typography.bodySm,
    lineHeight: 20,
  },
  error: {
    color: theme.colors.danger,
  },
  success: {
    color: theme.colors.success,
  },
});
