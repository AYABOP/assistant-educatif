import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';

import { theme } from '../../constants/theme';

interface Props extends TextInputProps {
  label: string;
  error?: string | null;
}

export function AppInput({ label, error, ...props }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={theme.colors.textSoft}
        style={[
          styles.input,
          props.multiline ? styles.inputMultiline : null,
          error ? styles.inputError : null,
        ]}
        textAlignVertical={props.multiline ? 'top' : 'center'}
        {...props}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: theme.spacing.md },
  label: {
    color: theme.colors.text,
    fontSize: theme.typography.bodySm,
    fontWeight: '700',
    marginBottom: 8,
  },
  input: {
    minHeight: 58,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surfaceMuted,
    color: theme.colors.text,
    paddingHorizontal: 16,
    paddingVertical: 15,
    fontSize: theme.typography.body,
  },
  inputMultiline: {
    minHeight: 140,
  },
  inputError: {
    borderColor: theme.colors.danger,
  },
  error: {
    color: theme.colors.danger,
    marginTop: 6,
    fontSize: theme.typography.caption,
  },
});
