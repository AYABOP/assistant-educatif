import { Pressable, StyleSheet, Text, View } from 'react-native';

import { theme } from '../../constants/theme';
import type { SessionHistoryItem } from '../../types';
import { formatDateTime } from '../../utils/format';
import { StatusBadge } from '../ui/StatusBadge';

interface Props {
  item: SessionHistoryItem;
  onPress: () => void;
}

export function SessionCard({ item, onPress }: Props) {
  return (
    <Pressable onPress={onPress} style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleBlock}>
          <Text style={styles.name}>{item.file_name}</Text>
          <Text style={styles.caption}>Tap to open the full result and presentation actions.</Text>
        </View>
        <StatusBadge status={item.status} />
      </View>
      <View style={styles.row}>
        <Text style={styles.meta}>Language: {item.target_language ?? 'Not selected'}</Text>
        <Text style={styles.meta}>{formatDateTime(item.updated_at)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  titleBlock: {
    flex: 1,
    gap: 4,
  },
  name: {
    color: theme.colors.text,
    fontWeight: '800',
    fontSize: 15,
  },
  caption: {
    color: theme.colors.textMuted,
    fontSize: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: theme.spacing.sm,
  },
  meta: {
    color: theme.colors.textMuted,
    fontSize: 12,
  },
});
