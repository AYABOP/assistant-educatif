import { Tabs } from 'expo-router';
import { Text } from 'react-native';

import { getTheme } from '../../../src/constants/theme';
import { useUiPreferences } from '../../../src/hooks/useUiPreferences';

function TabGlyph({ glyph, color }: { glyph: string; color: string }) {
  return <Text style={{ color, fontSize: 18, fontWeight: '800' }}>{glyph}</Text>;
}

export default function TabsLayout() {
  const { colorMode } = useUiPreferences();
  const theme = getTheme(colorMode);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarStyle: {
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: 18,
          height: 74,
          borderRadius: 28,
          backgroundColor: theme.colors.surface,
          borderTopWidth: 0,
          paddingTop: 10,
          paddingBottom: 10,
          ...theme.shadows.card,
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSoft,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '700',
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Accueil',
          tabBarIcon: ({ color }) => <TabGlyph color={color} glyph="H" />,
        }}
      />
      <Tabs.Screen
        name="import-audio"
        options={{
          title: 'Audio',
          tabBarIcon: ({ color }) => <TabGlyph color={color} glyph="+" />,
        }}
      />
      <Tabs.Screen
        name="qcm"
        options={{
          title: 'QCM',
          tabBarIcon: ({ color }) => <TabGlyph color={color} glyph="Q" />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'Historique',
          tabBarIcon: ({ color }) => <TabGlyph color={color} glyph="=" />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color }) => <TabGlyph color={color} glyph="O" />,
        }}
      />
    </Tabs>
  );
}
