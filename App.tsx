import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { Provider as ReduxProvider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';

import { store } from './src/store';
import { rehydrateStore, attachPersistence } from './src/store/persist';
import { ThemeProvider } from './src/theme/ThemeProvider';
import { RootNavigator } from './src/navigation/RootNavigator';
import { initNotifications } from './src/notifications/notificationService';
import { darkTheme, lightTheme } from './src/theme';

// One QueryClient for the whole app. Sensible mobile defaults.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      gcTime: 1000 * 60 * 30,
    },
  },
});

const Bootstrap: React.FC = () => {
  const scheme = useColorScheme();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let detach: (() => void) | undefined;
    (async () => {
      await rehydrateStore(); // restore preferences + bookmarks
      detach = attachPersistence(); // start write-through persistence
      initNotifications().catch(() => {}); // request permission + channels
      setReady(true);
    })();
    return () => detach?.();
  }, []);

  if (!ready) {
    // Splash stays up; render nothing to avoid a flash of onboarding.
    return <View style={{ flex: 1, backgroundColor: darkTheme.colors.bg }} />;
  }

  const navTheme = scheme === 'light' ? DefaultTheme : DarkTheme;
  const tokens = scheme === 'light' ? lightTheme : darkTheme;

  return (
    <ThemeProvider>
      <NavigationContainer
        theme={{
          ...navTheme,
          colors: { ...navTheme.colors, background: tokens.colors.bg, card: tokens.colors.bg },
        }}
      >
        <StatusBar style={scheme === 'light' ? 'dark' : 'light'} />
        <RootNavigator />
      </NavigationContainer>
    </ThemeProvider>
  );
};

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ReduxProvider store={store}>
        <QueryClientProvider client={queryClient}>
          <SafeAreaProvider>
            <Bootstrap />
          </SafeAreaProvider>
        </QueryClientProvider>
      </ReduxProvider>
    </GestureHandlerRootView>
  );
}
