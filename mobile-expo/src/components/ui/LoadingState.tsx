import { Animated, StyleSheet, View } from 'react-native';
import { useEffect, useRef } from 'react';

import { theme } from '../../constants/theme';

export function LoadingState() {
  const opacity = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.45, duration: 700, useNativeDriver: true }),
      ]),
    ).start();
  }, [opacity]);

  return (
    <Animated.View style={[styles.card, { opacity }]}>
      <View style={[styles.line, styles.lineLg]} />
      <View style={[styles.line, styles.lineMd]} />
      <View style={[styles.line, styles.lineSm]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  line: {
    height: 12,
    borderRadius: 999,
    backgroundColor: theme.colors.bgSecondary,
  },
  lineLg: { width: '86%' },
  lineMd: { width: '72%' },
  lineSm: { width: '58%' },
});
