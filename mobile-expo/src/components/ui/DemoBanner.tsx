import { StyleSheet, Text, View } from 'react-native';

import { theme } from '../../constants/theme';

export function DemoBanner() {
  return (
    <View style={styles.wrap}>
      <View style={styles.iconWrap}>
        <Text style={styles.iconText}>+</Text>
      </View>
      <View style={styles.copy}>
        <Text style={styles.title}>Everything in one calm space</Text>
        <Text style={styles.text}>
          Keep your lessons, summaries, and key ideas together in a clean workspace designed for
          focused revision.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    padding: theme.spacing.lg,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#ffffffaa',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    color: theme.colors.primaryDark,
    fontWeight: '900',
    fontSize: 18,
  },
  copy: {
    flex: 1,
  },
  title: {
    color: theme.colors.primaryDark,
    fontWeight: '900',
    fontSize: theme.typography.body,
  },
  text: {
    color: theme.colors.textMuted,
    marginTop: 4,
    fontSize: theme.typography.bodySm,
    lineHeight: 20,
  },
});
