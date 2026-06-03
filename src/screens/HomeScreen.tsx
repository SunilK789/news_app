import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useTheme } from '../theme/ThemeProvider';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { toggleBookmark } from '../store/slices/bookmarksSlice';
import { CATEGORIES, Category } from '../constants/categories';
import { useNewsFeed } from '../hooks/useNewsFeed';
import { useTrending } from '../hooks/useTrending';
import { BreakingCarousel } from '../components/BreakingCarousel';
import { CategoryChips } from '../components/CategoryChips';
import { ArticleCard } from '../components/ArticleCard';
import { ArticleCardSkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import { NormalizedArticle } from '../api/types';
import { triggerBreakingNews } from '../notifications/notificationService';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export const HomeScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<Nav>();
  const dispatch = useAppDispatch();

  const { categories: prefIds, region } = useAppSelector((s) => s.preferences);
  const bookmarkIds = useAppSelector((s) => s.bookmarks.items.map((b) => b.id));

  // Build the chip strip from the user's chosen categories (fallback: all).
  const chips: Category[] = useMemo(() => {
    const chosen = CATEGORIES.filter((c) => prefIds.includes(c.id));
    return chosen.length ? chosen : CATEGORIES;
  }, [prefIds]);

  const [activeCategory, setActiveCategory] = useState<string>(chips[0]?.id ?? 'general');

  const { trending, isLoading: trendingLoading } = useTrending(region);
  const {
    articles,
    isLoading,
    isRefreshing,
    isFetchingNextPage,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
  } = useNewsFeed({ category: activeCategory, country: region });

  const openArticle = (article: NormalizedArticle) =>
    navigation.navigate('ArticleDetail', { article });

  // Simulated "Breaking News" push: fire once when trending first arrives.
  const firedRef = useRef(false);
  useEffect(() => {
    if (!firedRef.current && trending.length > 0) {
      firedRef.current = true;
      triggerBreakingNews(trending[0]!).catch(() => {});
    }
  }, [trending]);

  const ListHeader = (
    <View>
      <View style={styles.titleRow}>
        <View>
          <Text style={[styles.kicker, { color: theme.colors.accent }]}>TODAY</Text>
          <Text style={[styles.h1, { color: theme.colors.text }]}>Your Briefing</Text>
        </View>
      </View>
      <BreakingCarousel data={trending} isLoading={trendingLoading} onPress={openArticle} />
      <View style={{ height: 12 }} />
      <CategoryChips categories={chips} activeId={activeCategory} onSelect={setActiveCategory} />
      <View style={{ height: 12 }} />
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.bg }]} edges={['top']}>
      <FlatList
        data={isLoading ? [] : articles}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={ListHeader}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item, index }) => (
          <ArticleCard
            article={item}
            variant={index === 0 ? 'feature' : 'row'}
            bookmarked={bookmarkIds.includes(item.id)}
            onPress={openArticle}
            onToggleBookmark={(a) => dispatch(toggleBookmark(a))}
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refetch}
            tintColor={theme.colors.accent}
            colors={[theme.colors.accent]}
          />
        }
        onEndReachedThreshold={0.6}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) fetchNextPage();
        }}
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.skeletons}>
              {Array.from({ length: 4 }).map((_, i) => (
                <ArticleCardSkeleton key={i} />
              ))}
            </View>
          ) : error ? (
            <EmptyState
              icon="cloud-offline-outline"
              title="Couldn't load the feed"
              subtitle={error.message}
            />
          ) : (
            <EmptyState title="No stories yet" subtitle="Pull to refresh to try again." />
          )
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <View style={styles.footer}>
              <ArticleCardSkeleton />
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12 },
  kicker: { fontSize: 12, fontWeight: '800', letterSpacing: 2 },
  h1: { fontSize: 30, fontWeight: '800', letterSpacing: -0.5 },
  skeletons: { paddingTop: 4 },
  footer: { paddingTop: 4 },
});
