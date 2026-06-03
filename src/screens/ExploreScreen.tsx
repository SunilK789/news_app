import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useTheme } from '../theme/ThemeProvider';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { toggleBookmark } from '../store/slices/bookmarksSlice';
import { useSearch } from '../hooks/useSearch';
import { ArticleCard } from '../components/ArticleCard';
import { ArticleCardSkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import { NormalizedArticle } from '../api/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export const ExploreScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<Nav>();
  const dispatch = useAppDispatch();
  const { region } = useAppSelector((s) => s.preferences);
  const bookmarkIds = useAppSelector((s) => s.bookmarks.items.map((b) => b.id));

  const [text, setText] = useState('');
  const [debounced, setDebounced] = useState('');

  // Debounce input -> avoids hammering the API on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => setDebounced(text), 400);
    return () => clearTimeout(t);
  }, [text]);

  const { results, isLoading, isFetchingNextPage, error, fetchNextPage, hasNextPage, hasQuery } =
    useSearch(debounced, region);

  const openArticle = (article: NormalizedArticle) =>
    navigation.navigate('ArticleDetail', { article });

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.bg }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.h1, { color: theme.colors.text }]}>Explore</Text>
        <View style={[styles.search, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <Ionicons name="search" size={20} color={theme.colors.textMuted} />
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Search all news…"
            placeholderTextColor={theme.colors.textMuted}
            style={[styles.input, { color: theme.colors.text }]}
            returnKeyType="search"
            autoCorrect={false}
          />
          {text ? (
            <Ionicons
              name="close-circle"
              size={20}
              color={theme.colors.textMuted}
              onPress={() => setText('')}
            />
          ) : null}
        </View>
      </View>

      <FlatList
        data={isLoading ? [] : results}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <ArticleCard
            article={item}
            variant="row"
            bookmarked={bookmarkIds.includes(item.id)}
            onPress={openArticle}
            onToggleBookmark={(a) => dispatch(toggleBookmark(a))}
          />
        )}
        onEndReachedThreshold={0.6}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) fetchNextPage();
        }}
        ListEmptyComponent={
          isLoading ? (
            <View>
              {Array.from({ length: 5 }).map((_, i) => (
                <ArticleCardSkeleton key={i} />
              ))}
            </View>
          ) : error ? (
            <EmptyState icon="cloud-offline-outline" title="Search failed" subtitle={error.message} />
          ) : !hasQuery ? (
            <EmptyState icon="search-outline" title="Find any story" subtitle="Type a topic, person, or keyword." />
          ) : (
            <EmptyState title="No results" subtitle={`Nothing matched "${debounced}".`} />
          )
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { paddingHorizontal: 16, paddingTop: 8, gap: 12, paddingBottom: 8 },
  h1: { fontSize: 30, fontWeight: '800', letterSpacing: -0.5 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
  },
  input: { flex: 1, fontSize: 16 },
  list: { paddingHorizontal: 16, paddingBottom: 24, paddingTop: 8 },
});
