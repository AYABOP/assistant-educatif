import { StyleSheet, Text, View } from 'react-native';

import { theme } from '../../constants/theme';

interface Props {
  title: string;
  subtitle?: string;
  content?: string | null;
}

export function ResultSectionCard({ title, subtitle, content }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      <Text style={styles.content}>{content?.trim() ? content : 'No content available yet.'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    backgroundColor: '#fff',
    padding: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  title: {
    color: theme.colors.text,
    fontWeight: '800',
    fontSize: 16,
  },
  subtitle: {
    color: theme.colors.textMuted,
    fontSize: 12,
  },
  content: {
    color: theme.colors.textMuted,
    lineHeight: 22,
    marginTop: 4,
  },
});
