import { StyleSheet, Text, View } from 'react-native';

import { theme } from '../../constants/theme';
import { getAiModeLabel, runtimeConfig } from '../../constants/runtime';

export function AiModeBadge() {
  const isDemo = runtimeConfig.demoMode || runtimeConfig.aiMode === 'demo';

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: isDemo ? '#fff4e8' : theme.colors.primarySoft },
      ]}
    >
      <Text
        style={[
          styles.text,
          { color: isDemo ? '#b95f00' : theme.colors.primaryDark },
        ]}
      >
        {getAiModeLabel()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  text: {
    fontSize: 12,
    fontWeight: '800',
  },
});
