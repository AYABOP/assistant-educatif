import { Pressable, StyleSheet, Text, View } from 'react-native';

import { theme } from '../../constants/theme';

interface Props {
  index: number;
  value: 0 | 1 | null;
  onChange: (value: 0 | 1) => void;
}

export function QcmAnswerRow({ index, value, onChange }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.copy}>
        <Text style={styles.label}>{`Question ${index}`}</Text>
        <Text style={styles.helper}>Indiquez si la réponse est correcte ou incorrecte.</Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={() => onChange(0)}
          style={[styles.option, value === 0 ? styles.optionActiveMuted : null]}
        >
          <Text style={[styles.optionText, value === 0 ? styles.optionTextActive : null]}>0</Text>
        </Pressable>

        <Pressable
          onPress={() => onChange(1)}
          style={[styles.option, value === 1 ? styles.optionActive : null]}
        >
          <Text style={[styles.optionText, value === 1 ? styles.optionTextOnPrimary : null]}>1</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surfaceMuted,
    padding: theme.spacing.md,
    gap: theme.spacing.md,
  },
  copy: {
    gap: 6,
  },
  label: {
    color: theme.colors.text,
    fontWeight: '800',
    fontSize: theme.typography.body,
  },
  helper: {
    color: theme.colors.textMuted,
    fontSize: theme.typography.bodySm,
    lineHeight: 20,
  },
  actions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  option: {
    minWidth: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.pill,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
  },
  optionActive: {
    backgroundColor: theme.colors.primaryDark,
    borderColor: theme.colors.primaryDark,
  },
  optionActiveMuted: {
    backgroundColor: theme.colors.primarySoft,
    borderColor: theme.colors.primary,
  },
  optionText: {
    color: theme.colors.text,
    fontWeight: '800',
  },
  optionTextActive: {
    color: theme.colors.primaryDark,
  },
  optionTextOnPrimary: {
    color: theme.colors.surface,
  },
});
