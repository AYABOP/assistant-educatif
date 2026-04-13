import { PropsWithChildren } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { getTheme } from '../../constants/theme';
import { useUiPreferences } from '../../hooks/useUiPreferences';

interface Props extends PropsWithChildren {
  badge: string;
  title: string;
  subtitle: string;
  pills?: string[];
}

export function AuthShell({ badge, title, subtitle, pills = [], children }: Props) {
  const { colorMode } = useUiPreferences();
  const theme = getTheme(colorMode);
  const { width } = useWindowDimensions();
  const isTablet = width >= 760;
  const isDesktop = width >= 1080;
  const titleSize = width >= 1080 ? 52 : width >= 760 ? 44 : theme.typography.hero;
  const cardPadding = width >= 1080 ? theme.spacing['2xl'] : theme.spacing.xl;

  const styles = StyleSheet.create({
    root: {
      gap: theme.spacing.lg,
      paddingTop: theme.spacing.lg,
      paddingBottom: theme.spacing.xl,
      flexDirection: isDesktop ? 'row' : 'column',
      alignItems: 'stretch',
    },
    hero: {
      overflow: 'hidden',
      backgroundColor: theme.colors.primaryDark,
      borderRadius: theme.radius.xl,
      padding: cardPadding,
      minHeight: isDesktop ? 560 : undefined,
      flex: isDesktop ? 1.08 : undefined,
      justifyContent: 'center',
      ...theme.shadows.card,
    },
    orbLarge: {
      position: 'absolute',
      top: -34,
      right: isDesktop ? -18 : -10,
      width: isDesktop ? 240 : 180,
      height: isDesktop ? 240 : 180,
      borderRadius: 999,
      backgroundColor: 'rgba(255,255,255,0.10)',
    },
    orbSmall: {
      position: 'absolute',
      bottom: -28,
      left: -12,
      width: isDesktop ? 150 : 120,
      height: isDesktop ? 150 : 120,
      borderRadius: 999,
      backgroundColor: 'rgba(255,255,255,0.08)',
    },
    badge: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs,
      backgroundColor: 'rgba(255,255,255,0.18)',
      borderRadius: theme.radius.pill,
      paddingVertical: 8,
      paddingHorizontal: 12,
      marginBottom: theme.spacing.lg,
    },
    badgeDot: {
      width: 8,
      height: 8,
      borderRadius: 999,
      backgroundColor: '#ffffff',
    },
    badgeText: {
      color: '#ffffff',
      fontSize: theme.typography.caption,
      fontWeight: '700',
      letterSpacing: 0.4,
    },
    title: {
      color: '#ffffff',
      fontSize: titleSize,
      lineHeight: titleSize * 1.18,
      fontWeight: '900',
      maxWidth: isDesktop ? 560 : 640,
    },
    subtitle: {
      color: 'rgba(255,255,255,0.86)',
      fontSize: isTablet ? theme.typography.body + 1 : theme.typography.body,
      lineHeight: isTablet ? 27 : 24,
      marginTop: theme.spacing.sm,
      maxWidth: isDesktop ? 560 : 680,
    },
    pillsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.sm,
      marginTop: theme.spacing.lg,
    },
    pill: {
      backgroundColor: 'rgba(255,255,255,0.15)',
      borderRadius: theme.radius.pill,
      paddingVertical: 10,
      paddingHorizontal: 14,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.16)',
    },
    pillText: {
      color: '#ffffff',
      fontWeight: '700',
      fontSize: theme.typography.caption,
    },
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      padding: cardPadding,
      borderWidth: 1,
      borderColor: theme.colors.border,
      flex: isDesktop ? 0.92 : undefined,
      minWidth: isDesktop ? 420 : undefined,
      justifyContent: 'center',
      ...theme.shadows.card,
    },
  });

  return (
    <View style={styles.root}>
      <View style={styles.hero}>
        <View style={styles.orbLarge} />
        <View style={styles.orbSmall} />
        <View style={styles.badge}>
          <View style={styles.badgeDot} />
          <Text style={styles.badgeText}>{badge}</Text>
        </View>

        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>

        {pills.length ? (
          <View style={styles.pillsRow}>
            {pills.map((pill) => (
              <View key={pill} style={styles.pill}>
                <Text style={styles.pillText}>{pill}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>

      <View style={styles.card}>{children}</View>
    </View>
  );
}
