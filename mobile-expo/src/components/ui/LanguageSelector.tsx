import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SUPPORTED_LANGUAGES } from '../../constants/app';
import { theme } from '../../constants/theme';

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export function LanguageSelector({ value, onChange }: Props) {
  return (
    <View style={styles.wrap}>
      {SUPPORTED_LANGUAGES.map((language) => {
        const selected = value === language.code;
        return (
          <Pressable
            key={language.code}
            onPress={() => onChange(language.code)}
            style={[styles.option, selected && styles.optionSelected]}
          >
            <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
              {language.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    flexWrap: 'wrap',
    marginBottom: theme.spacing.md,
  },
  option: {
    backgroundColor: theme.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  optionSelected: {
    backgroundColor: theme.colors.primarySoft,
    borderColor: theme.colors.primary,
  },
  optionText: {
    color: theme.colors.text,
    fontWeight: '700',
  },
  optionTextSelected: {
    color: theme.colors.primaryDark,
  },
});
