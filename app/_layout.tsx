import { Jersey10_400Regular } from '@expo-google-fonts/jersey-10/400Regular';
import { VT323_400Regular } from '@expo-google-fonts/vt323/400Regular';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { configureNotifications } from '../src/services/notifications/expiryNotificationService';
import { FridgeProvider } from '../src/state/FridgeProvider';
import { colors } from '../src/ui/theme';

void SplashScreen.preventAutoHideAsync();
configureNotifications();

export const unstable_settings = { anchor: '(tabs)' };

export default function RootLayout() {
  const [loaded, error] = useFonts({ Jersey10_400Regular, VT323_400Regular });
  const ready = loaded || error !== null;

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  if (!ready) return null;
  return (
    <FridgeProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.wall } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="add-product" options={{ presentation: 'modal' }} />
      </Stack>
    </FridgeProvider>
  );
}
