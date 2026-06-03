import React, { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import { useAppSelector } from '../store/hooks';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { BottomTabs } from './BottomTabs';
import { ArticleDetailScreen } from '../screens/ArticleDetailScreen';
import { addNotificationTapListener } from '../notifications/notificationService';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  // Gate: onboarded users boot straight into the tabs (preference persisted).
  const onboarded = useAppSelector((s) => s.preferences.onboarded);
  const bookmarks = useAppSelector((s) => s.bookmarks.items);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // Deep-link: tapping a breaking-news notification opens that article.
  useEffect(() => {
    const unsub = addNotificationTapListener((data) => {
      const id = data?.articleId as string | undefined;
      const match = bookmarks.find((b) => b.id === id);
      if (match) navigation.navigate('ArticleDetail', { article: match });
      // If not cached, navigation to Home keeps it graceful; the URL is in data.
    });
    return unsub;
  }, [navigation, bookmarks]);

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        // iOS swipe-back gesture is on by default for native-stack.
        gestureEnabled: true,
        animation: 'slide_from_right',
      }}
    >
      {!onboarded ? (
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      ) : (
        <Stack.Screen name="Main" component={BottomTabs} />
      )}
      <Stack.Screen
        name="ArticleDetail"
        component={ArticleDetailScreen}
        options={{ animation: 'slide_from_right', presentation: 'card' }}
      />
    </Stack.Navigator>
  );
};
