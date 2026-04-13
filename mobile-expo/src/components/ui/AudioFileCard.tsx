import { StyleSheet, Text, View } from 'react-native';

import { theme } from '../../constants/theme';
import type { MockAudioFile } from '../../types';

export function AudioFileCard({ file }: { file: MockAudioFile }) {
  return (
    <View style={styles.card}>
      <Text style={styles.course}>{file.course}</Text>
      <Text style={styles.name}>{file.name}</Text>
      <View style={styles.metaRow}>
        <Text style={styles.meta}>{file.duration}</Text>
        <Text style={styles.dot}>•</Text>
        <Text style={styles.meta}>{file.size}</Text>
        <Text style={styles.dot}>•</Text>
        <Text style={styles.meta}>{file.format.toUpperCase()}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  course: {
    color: theme.colors.primaryDark,
    fontSize: theme.typography.caption,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  name: {
    color: theme.colors.text,
    fontSize: theme.typography.titleSm,
    fontWeight: '900',
    lineHeight: 28,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  meta: {
    color: theme.colors.textMuted,
    fontSize: theme.typography.caption,
  },
  dot: {
    color: theme.colors.textSoft,
  },
});
