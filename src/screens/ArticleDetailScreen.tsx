import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/types';
import { useTheme } from '../theme/ThemeProvider';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { toggleBookmark } from '../store/slices/bookmarksSlice';
import { timeAgo } from '../utils/time';
import { categoryLabel } from '../constants/categories';

type DetailRoute = RouteProp<RootStackParamList, 'ArticleDetail'>;

export const ArticleDetailScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation();
  const { article } = useRoute<DetailRoute>().params;
  const dispatch = useAppDispatch();
  const bookmarked = useAppSelector((s) => s.bookmarks.items.some((b) => b.id === article.id));

  // If the provider gave us no full body, default to the WebView reader.
  const [showWeb, setShowWeb] = useState(!article.content);

  const onShare = async () => {
    try {
      await Share.share({ message: `${article.title}\n\n${article.url}`, url: article.url });
    } catch {
      /* user dismissed share sheet */
    }
  };

  const FloatingBar = (
    <SafeAreaView edges={['top']} style={styles.barWrap} pointerEvents="box-none">
      <View style={styles.bar} pointerEvents="box-none">
        <IconButton icon="chevron-back" onPress={() => navigation.goBack()} theme={theme} />
        <View style={styles.barRight}>
          <IconButton icon="share-outline" onPress={onShare} theme={theme} />
          <IconButton
            icon={bookmarked ? 'bookmark' : 'bookmark-outline'}
            tint={bookmarked ? theme.colors.accent : undefined}
            onPress={() => dispatch(toggleBookmark(article))}
            theme={theme}
          />
        </View>
      </View>
    </SafeAreaView>
  );

  if (showWeb) {
    return (
      <View style={[styles.flex, { backgroundColor: theme.colors.bg }]}>
        {FloatingBar}
        <WebView
          source={{ uri: article.url }}
          startInLoadingState
          style={{ backgroundColor: theme.colors.bg }}
        />
      </View>
    );
  }

  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.bg }]}>
      {FloatingBar}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {article.imageUrl ? (
          <Image source={{ uri: article.imageUrl, cache: 'force-cache' }} style={styles.hero} />
        ) : (
          <View style={{ height: 60 }} />
        )}

        <View style={styles.content}>
          <Text style={[styles.overline, { color: theme.colors.accent }]}>
            {article.category ? categoryLabel(article.category).toUpperCase() : 'NEWS'}
          </Text>
          <Text style={[styles.title, { color: theme.colors.text }]}>{article.title}</Text>
          <Text style={[styles.meta, { color: theme.colors.textMuted }]}>
            {article.sourceName} · {timeAgo(article.publishedAt)}
          </Text>

          {article.description ? (
            <Text style={[styles.lede, { color: theme.colors.text }]}>{article.description}</Text>
          ) : null}

          <Text style={[styles.body, { color: theme.colors.text }]}>{article.content}</Text>

          <Pressable
            onPress={() => setShowWeb(true)}
            style={[styles.readFull, { borderColor: theme.colors.border }]}
          >
            <Ionicons name="globe-outline" size={18} color={theme.colors.accent} />
            <Text style={[styles.readFullText, { color: theme.colors.accent }]}>
              Read full article on {article.sourceName}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
};

const IconButton: React.FC<{
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  tint?: string;
  theme: ReturnType<typeof useTheme>;
}> = ({ icon, onPress, tint, theme }) => (
  <Pressable onPress={onPress} hitSlop={8} style={styles.iconBtn}>
    <Ionicons name={icon} size={22} color={tint ?? '#fff'} />
  </Pressable>
);

const styles = StyleSheet.create({
  flex: { flex: 1 },
  barWrap: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 },
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 8,
  },
  barRight: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  scroll: { paddingBottom: 48 },
  hero: { width: '100%', height: 300 },
  content: { padding: 20, gap: 12 },
  overline: { fontSize: 12, fontWeight: '800', letterSpacing: 1.5 },
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5, lineHeight: 34 },
  meta: { fontSize: 13, fontWeight: '600' },
  lede: { fontSize: 18, lineHeight: 28, fontWeight: '600', marginTop: 4 },
  body: { fontSize: 17, lineHeight: 28 },
  readFull: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 16,
  },
  readFullText: { fontSize: 15, fontWeight: '700' },
});
