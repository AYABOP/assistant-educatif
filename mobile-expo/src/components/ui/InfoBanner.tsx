import { Pressable, StyleSheet, Text, View } from 'react-native';

import { theme } from '../../constants/theme';

interface Props {
  title: string;
  message: string;
  variant?: 'info' | 'warning';
  dismissLabel?: string;
  onDismiss?: () => void;
}

export function InfoBanner({
  title,
  message,
  variant = 'info',
  dismissLabel = 'Hide',
  onDismiss,
}: Props) {
  const isWarning = variant === 'warning';

  return (
    <View style={[styles.banner, isWarning ? styles.bannerWarning : styles.bannerInfo]}>
      <View style={styles.copy}>
        <Text style={[styles.title, isWarning ? styles.titleWarning : styles.titleInfo]}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
      </View>
      {onDismiss ? (
        <Pressable onPress={onDismiss} style={styles.dismissButton}>
          <Text style={styles.dismissLabel}>{dismissLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: theme.radius.md,
    borderWidth: 1,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  bannerInfo: {
    backgroundColor: theme.colors.primarySoft,
    borderColor: '#c8def7',
  },
  bannerWarning: {
    backgroundColor: '#fff6ea',
    borderColor: '#f4d2a5',
  },
  copy: {
    gap: 6,
  },
  title: {
    fontWeight: '800',
    fontSize: 14,
  },
  titleInfo: {
    color: theme.colors.primary,
  },
  titleWarning: {
    color: '#9b5b00',
  },
  message: {
    color: theme.colors.textMuted,
    lineHeight: 20,
  },
  dismissButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#ffffffcc',
  },
  dismissLabel: {
    color: theme.colors.text,
    fontWeight: '700',
    fontSize: 12,
  },
});
