import { PropsWithChildren } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';

import { getTheme } from '../../constants/theme';
import { useUiPreferences } from '../../hooks/useUiPreferences';

interface Props extends PropsWithChildren {
  scroll?: boolean;
}

export function Screen({ children, scroll = true }: Props) {
  const { colorMode } = useUiPreferences();
  const theme = getTheme(colorMode);
  const { width } = useWindowDimensions();
  const isLarge = width >= 1100;
  const horizontalPadding = width >= 960 ? 32 : width >= 640 ? 24 : theme.spacing.lg;
  const contentMaxWidth = width >= 1400 ? 1280 : width >= 1100 ? 1120 : 980;

  const styles = StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: theme.colors.bg,
    },
    backgroundBlobTop: {
      position: 'absolute',
      top: -120,
      right: isLarge ? 60 : -80,
      width: isLarge ? 340 : 260,
      height: isLarge ? 340 : 260,
      borderRadius: 999,
      backgroundColor: theme.colors.bgTertiary,
      opacity: 0.8,
    },
    backgroundBlobBottom: {
      position: 'absolute',
      bottom: -140,
      left: isLarge ? 40 : -100,
      width: isLarge ? 360 : 280,
      height: isLarge ? 360 : 280,
      borderRadius: 999,
      backgroundColor: theme.colors.bgSecondary,
      opacity: 0.85,
    },
    flex: { flex: 1 },
    scrollContent: { flexGrow: 1 },
    content: {
      flex: 1,
      width: '100%',
      maxWidth: contentMaxWidth,
      alignSelf: 'center',
      paddingHorizontal: horizontalPadding,
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing['2xl'],
      gap: theme.spacing.md,
    },
  });

  const content = <View style={styles.content}>{children}</View>;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.backgroundBlobTop} />
      <View style={styles.backgroundBlobBottom} />
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', default: undefined })}
        style={styles.flex}
      >
        {scroll ? (
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {content}
          </ScrollView>
        ) : (
          content
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
