import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { Colors } from '../constants/Colors';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 60 * 2,
    },
  },
});

export default function RootLayout() {
  const { loadStoredAuth, isAuthenticated, isLoading } = useAuthStore();
  const { loadTheme, theme } = useThemeStore();
  const colors = Colors[theme];
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    loadStoredAuth();
    loadTheme();
  }, []);

  useEffect(() => {
    if (isLoading) return;
    const inAuthGroup = segments[0] === '(tabs)' || segments[0] === '(screens)';
    if (!isAuthenticated && inAuthGroup) {
      setTimeout(() => {
        router.replace('/login');
      }, 0);
    }
  }, [isAuthenticated, isLoading, segments]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
            animation: 'fade_from_bottom',
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          {[
            '(screens)/visitors',
            '(screens)/facilities',
            '(screens)/vehicles',
            '(screens)/messages',
            '(screens)/meetings',
            '(screens)/vendors',
            '(screens)/sos',
            '(screens)/emergency-contacts',
            '(screens)/notifications',
          ].map((name) => (
            <Stack.Screen
              key={name}
              name={name}
              options={{
                headerShown: false,
                animation: 'slide_from_right',
              }}
            />
          ))}
        </Stack>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
