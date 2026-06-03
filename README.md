# Pulse News — Cross-Platform News App (Expo + TypeScript)

A high-performance, content-first news app for iOS & Android. Onboarding with
persisted preferences, a personalized feed with a breaking-news carousel,
infinite scroll, pull-to-refresh, skeleton loaders, a typography reader with
WebView fallback, native share, bookmarks, and a push-notification layer ready
for FCM/APNs.

---

## 0. Recommendation: Expo (Managed) + EAS, not bare RN CLI

**Use Expo with EAS Build.** For a content app like this there is no native
module that Expo's prebuild + config plugins can't cover (`expo-notifications`
handles FCM/APNs; `react-native-webview` is in the Expo ecosystem). You get:

- **Performance parity** — Expo ships the same Hermes engine and RN runtime as
  bare CLI. There is no runtime tax; the "Expo is slow" idea is outdated.
- **Faster iteration** — Expo Go / dev client + OTA updates (`expo-updates`).
- **Painless native builds** — `eas build` produces real `.ipa`/`.aab` in the
  cloud; no local Xcode/Android Studio toolchain juggling.
- **An escape hatch** — `npx expo prebuild` drops you to bare `ios/`+`android/`
  the day you need a custom native module. You lose nothing by starting managed.

Go bare CLI only if you already depend on a native SDK with no Expo plugin.

---

## 1. Run it

```bash
cd news_app
npm install

# (optional) live news — without a key the app auto-runs on bundled mock data
cp .env.example .env        # then paste your free GNews key
#   EXPO_PUBLIC_NEWS_PROVIDER=gnews
#   EXPO_PUBLIC_GNEWS_API_KEY=xxxxxxxx   (https://gnews.io, 100 req/day free)

npm start                   # press i (iOS sim), a (Android), or scan in Expo Go
```

> **No key? It just works.** `config.ts` detects a missing GNews key and falls
> back to the `MockProvider`, which implements the same interface and serves
> deterministic sample articles. Swap in a key to go live — zero code changes.

Type-check: `npm run typecheck`.

---

## 2. Folder structure

```
news_app/
├── App.tsx                      # Providers: Gesture → Redux → Query → SafeArea → Theme → Navigation
├── index.ts                     # Expo entry (registerRootComponent)
├── app.json                     # Expo config, notification plugin, extra.* config
├── .env.example                 # Provider + key config (the "paid switch")
└── src/
    ├── api/                     # ── DATA LAYER (UI never imports anything here directly except hooks)
    │   ├── types.ts             #   NormalizedArticle + NewsProvider interface (the app's contract)
    │   ├── config.ts            #   THE PAID SWITCH: active provider, base URLs, keys
    │   ├── axiosClient.ts       #   Axios factory + interceptors + ApiError
    │   ├── newsRepository.ts     #   Repository facade the hooks call
    │   └── providers/
    │       ├── gnews.ts         #   GNews adapter (raw → NormalizedArticle)
    │       ├── mock.ts          #   Zero-key offline provider (same interface)
    │       └── index.ts         #   Provider REGISTRY / switchboard
    ├── hooks/                   # ── SERVER STATE (TanStack Query)
    │   ├── useNewsFeed.ts       #   Infinite, paginated, category+region feed
    │   ├── useTrending.ts       #   Carousel data
    │   ├── useSearch.ts         #   Debounced search
    │   └── queryKeys.ts
    ├── store/                   # ── CLIENT STATE (Redux Toolkit + AsyncStorage)
    │   ├── index.ts  hooks.ts  persist.ts
    │   └── slices/ preferencesSlice.ts  bookmarksSlice.ts
    ├── navigation/              # RootNavigator (onboarding gate), BottomTabs, types
    ├── screens/                 # Onboarding, Home, Explore, Bookmarks, ArticleDetail
    ├── components/              # ArticleCard, BreakingCarousel, CategoryChips, Skeleton, EmptyState
    ├── notifications/           # notificationService (local now, FCM/APNs-ready)
    ├── theme/                   # Design tokens + ThemeProvider (auto light/dark)
    ├── constants/               # Categories & regions (internal taxonomy)
    └── utils/                   # hash, time
```

---

## 3. The "Paid Switch" — how the data source swaps without touching the UI

Three layers of indirection make the API replaceable:

1. **Contract** (`api/types.ts`) — the whole app consumes only
   `NormalizedArticle`. UI components never see a provider's raw JSON.
2. **Adapter** (`api/providers/gnews.ts`) — the *only* file that knows GNews'
   field names. `adaptArticle()` maps raw → normalized; `TOPIC_MAP` translates
   our internal category ids to GNews' taxonomy.
3. **Registry + config** (`api/providers/index.ts`, `api/config.ts`) — a
   switchboard keyed by provider id, and a single config object holding base
   URLs + keys.

**To migrate to a premium enterprise API later:**

```ts
// 1. New adapter implementing the SAME interface
export class EnterpriseProvider implements NewsProvider { /* its own mapping */ }

// 2. Register it (src/api/providers/index.ts)
const registry = { gnews: ..., mock: ..., enterprise: () => new EnterpriseProvider() };

// 3. Flip the switch — env or app.json. Add baseURL/key in config.ts.
EXPO_PUBLIC_NEWS_PROVIDER=enterprise
```

No screen, component, or hook changes. That's the entire migration.

---

## 4. Architecture decisions

| Concern | Choice | Why |
|---|---|---|
| Server state | **TanStack Query** | Pagination, caching, refetch, retries out of the box. Wrapped in `useNewsFeed`/`useTrending`/`useSearch`. |
| Client state | **Redux Toolkit** | Preferences + bookmarks are app-owned, persisted state. Slices + typed hooks. |
| Persistence | AsyncStorage write-through (`store/persist.ts`) | Boots straight to the feed on relaunch; no redux-persist bloat. |
| Navigation | Native Stack + Bottom Tabs | Native stack gives the iOS swipe-back gesture for free; tabs for Home/Explore/Bookmarks. |
| Safe areas | `react-native-safe-area-context` | Notch + Android status bar handled per-screen via `edges`. |
| Theming | Token system + `useColorScheme` | Auto light/dark, content-first typography scale. |
| Images | RN `Image` + `cache:'force-cache'` | Disk caching. Swap to `expo-image` for blur-hash + better caching if desired. |

---

## 5. Push notifications (local now → FCM/APNs later)

`src/notifications/notificationService.ts` already wires the full UX:
permission prompt, Android channel, foreground handler, and a tap listener that
deep-links to the article. The Home screen fires a **simulated "Breaking News"**
local notification once the trending feed loads.

**To go remote:** uncomment `registerForRemoteToken()`, call it at startup, and
POST the device token to your backend. Expo delivers remote payloads through the
same `Notifications` API, so the channel, handler, and tap routing already work.
Add credentials with `eas credentials` (APNs key for iOS, FCM `google-services`
for Android) — no client rewrite.

---

## 6. Build for stores

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform ios        # → .ipa
eas build --platform android    # → .aab
eas submit --platform ios       # optional store upload
```

---

## 7. Next steps / ideas

- Swap `Image` → `expo-image` for blur-hash placeholders.
- Add `react-native-reanimated` for a parallax carousel header.
- Per-category bookmark filters; reading-progress persistence.
- Offline reading: TanStack Query persistence to AsyncStorage.
```
