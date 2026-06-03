import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { NormalizedArticle } from '../api/types';

/**
 * Notification architecture.
 *
 * Today: schedules LOCAL notifications (simulated breaking news) so the full
 * UX — permission prompt, channel, tap-to-open payload — is wired end to end.
 *
 * Tomorrow (FCM / APNs): the only addition is `registerForRemoteToken()` to
 * obtain the device push token and hand it to your backend. Everything else —
 * channels, handler, tap routing — already works for remote payloads because
 * Expo delivers them through the same Notifications API.
 */

// Foreground presentation: show banner + play sound even when app is open.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const ANDROID_CHANNEL = 'breaking-news';

/** Call once at app start. Sets up the Android channel + asks permission. */
export const initNotifications = async (): Promise<boolean> => {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL, {
      name: 'Breaking News',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF4D4D',
    });
  }

  const { status: existing } = await Notifications.getPermissionsAsync();
  let status = existing;
  if (existing !== 'granted') {
    const req = await Notifications.requestPermissionsAsync();
    status = req.status;
  }
  return status === 'granted';
};

/**
 * Fire a local "Breaking News" alert. `seconds: null`-style immediate trigger
 * (we use a 1s trigger so it surfaces just after the feed loads).
 * The `article` rides along in `data` so the tap handler can deep-link to it.
 */
export const triggerBreakingNews = async (article: NormalizedArticle): Promise<void> => {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '🔴 Breaking News',
      body: article.title,
      data: { articleId: article.id, url: article.url, type: 'breaking' },
      ...(Platform.OS === 'android' ? { channelId: ANDROID_CHANNEL } : {}),
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 2 },
  });
};

/**
 * Subscribe to taps on notifications. Returns an unsubscribe fn.
 * `onOpen` receives the data payload so navigation can route to the article.
 */
export const addNotificationTapListener = (
  onOpen: (data: Record<string, unknown>) => void,
): (() => void) => {
  const sub = Notifications.addNotificationResponseReceivedListener((response) => {
    onOpen(response.notification.request.content.data ?? {});
  });
  return () => sub.remove();
};

/* ------------------------------------------------------------------ */
/*  FUTURE: remote push (uncomment when wiring FCM / APNs).            */
/* ------------------------------------------------------------------ */
// import * as Device from 'expo-device';
// export const registerForRemoteToken = async (): Promise<string | null> => {
//   if (!Device.isDevice) return null;
//   const granted = await initNotifications();
//   if (!granted) return null;
//   const token = await Notifications.getDevicePushTokenAsync(); // FCM/APNs token
//   // POST token to your backend here.
//   return token.data;
// };
