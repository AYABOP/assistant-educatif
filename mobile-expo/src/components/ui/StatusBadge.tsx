import { StyleSheet, Text, View } from 'react-native';

import { theme } from '../../constants/theme';
import { formatStatus } from '../../utils/format';

interface Props {
  status: string;
}

const palette = {
  ready: { bg: '#f3edff', text: theme.colors.primaryDark },
  uploaded: { bg: '#eef4ff', text: '#2f63c7' },
  processing: { bg: '#fff1dd', text: '#b66a00' },
  transcribed: { bg: '#e9f7ff', text: '#0a6b9a' },
  summarized: { bg: '#f4f5ff', text: '#5a52c4' },
  translated: { bg: '#ebfaf3', text: '#12815b' },
  completed: { bg: '#ebfaf3', text: '#12815b' },
  edited: { bg: '#eef4ff', text: '#2f63c7' },
  failed: { bg: '#ffecec', text: theme.colors.danger },
  archived: { bg: '#f3f0f8', text: '#6c5f81' },
} as const;

export function StatusBadge({ status }: Props) {
  const normalizedStatus = status.toLowerCase();
  const colors = palette[normalizedStatus as keyof typeof palette] ?? {
    bg: theme.colors.primarySoft,
    text: theme.colors.primaryDark,
  };

  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }]}>
      <Text style={[styles.text, { color: colors.text }]}>{formatStatus(normalizedStatus)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: theme.radius.pill,
  },
  text: {
    fontSize: theme.typography.caption,
    fontWeight: '800',
  },
});
