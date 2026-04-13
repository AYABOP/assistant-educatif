import { Pressable, StyleSheet, Text, View } from 'react-native';

import { theme } from '../../constants/theme';
import type { MockSession } from '../../types';
import { formatDateTime } from '../../utils/format';
import { StatusBadge } from './StatusBadge';

interface Props {
  session: MockSession;
  onPress?: () => void;
}

export function SessionPreviewCard({ session, onPress }: Props) {
  const Wrapper = onPress ? Pressable : View;

  return (
    <Wrapper style={styles.card} {...(onPress ? { onPress } : {})}>
      <View style={styles.topRow}>
        <View style={styles.titleWrap}>
          <Text style={styles.title}>{session.title}</Text>
          <Text style={styles.course}>{session.course}</Text>
        </View>
        <StatusBadge status={session.status} />
      </View>

      <View style={styles.metaRow}>
        <Text style={styles.metaText}>{formatDateTime(session.updatedAt)}</Text>
        <Text style={styles.metaDot}>•</Text>
        <Text style={styles.metaText}>{session.audioDuration}</Text>
        <Text style={styles.metaDot}>•</Text>
        <Text style={styles.metaText}>{session.language}</Text>
      </View>

      <Text numberOfLines={2} style={styles.preview}>
        {session.shortSummary}
      </Text>
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
    ...theme.shadows.soft,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  titleWrap: {
    flex: 1,
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: '900',
  },
  course: {
    color: theme.colors.primaryDark,
    marginTop: 4,
    fontWeight: '700',
    fontSize: theme.typography.caption,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  metaText: {
    color: theme.colors.textMuted,
    fontSize: theme.typography.caption,
  },
  metaDot: {
    color: theme.colors.textSoft,
  },
  preview: {
    color: theme.colors.textMuted,
    lineHeight: 21,
  },
});
