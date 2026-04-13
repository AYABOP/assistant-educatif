import { StyleSheet, Text, TextInput, View } from 'react-native';

import { theme } from '../../constants/theme';

interface Props {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
}

export function SearchBar({ value, onChangeText, placeholder = 'Rechercher...' }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.symbol}>⌕</Text>
      <TextInput
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textSoft}
        style={styles.input}
        value={value}
      />
      <View style={styles.filterChip}>
        <Text style={styles.filterSymbol}>≡</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
    ...theme.shadows.soft,
  },
  symbol: {
    color: theme.colors.textSoft,
    fontSize: 18,
    fontWeight: '700',
  },
  input: {
    flex: 1,
    color: theme.colors.text,
    fontSize: theme.typography.body,
  },
  filterChip: {
    width: 34,
    height: 34,
    borderRadius: 999,
    backgroundColor: theme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterSymbol: {
    color: theme.colors.primaryDark,
    fontWeight: '800',
  },
});
