import { Tabs } from 'expo-router';
import { Image, type ImageSourcePropType } from 'react-native';

import { colors, fonts, PX } from '../../src/ui/theme';

const ICONS = {
  fridge: require('../../assets/images/tab_fridge.png'),
  recipes: require('../../assets/images/tab_recipes.png'),
} as Record<string, ImageSourcePropType>;

const tabIcon = (name: string) =>
  function TabIcon({ focused }: { focused: boolean }) {
    return <Image source={ICONS[name]!} style={{ width: 32, height: 32, opacity: focused ? 1 : 0.55 }} accessible={false} />;
  };

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.ink,
        tabBarInactiveTintColor: colors.inkSoft,
        tabBarLabelStyle: { fontFamily: fonts.bold, fontSize: 19 },
        tabBarStyle: { backgroundColor: colors.paper, borderTopWidth: PX, borderTopColor: colors.ink },
        tabBarIconStyle: { width: 32, height: 32 },
        tabBarLabelPosition: 'beside-icon',
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Buzdolabı', tabBarIcon: tabIcon('fridge') }} />
      <Tabs.Screen name="recipes" options={{ title: 'Tarifler', tabBarIcon: tabIcon('recipes') }} />
    </Tabs>
  );
}
