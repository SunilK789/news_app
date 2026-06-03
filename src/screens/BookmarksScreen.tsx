import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useTheme } from '../theme/ThemeProvider';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { toggleBookmark } from '../store/slices/bookmarksSlice';
import { ArticleCard } from '../components/ArticleCard';
import { EmptyState } from '../components/EmptyState';
import { NormalizedArticle } from '../api/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export const BookmarksScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<Nav>();
  const dispatch = useAppDispatch();
  const items = useAppSelector((s) => s.bookmarks.items);

  const openArticle = (article: NormalizedArticle) =>
    navigation.navigate('ArticleDetail', { article });

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.bg }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.h1, { color: theme.colors.text }]}>Saved</Text>
        <Text style={[styles.count, { color: theme.colors.textMuted }]}>
          {items.length} {items.length === 1 ? 'article' : 'articles'}
        </Text>
      </View>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <ArticleCard
            article={item}
            variant="row"
            bookmarked
            onPress={openArticle}
            onToggleBookmark={(a) => dispatch(toggleBookmark(a))}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="bookmark-outline"
            title="Nothing saved yet"
            subtitle="Tap the bookmark icon on any story to read it later."
          />
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8 },
  h1: { fontSize: 30, fontWeight: '800', letterSpacing: -0.5 },
  count: { fontSize: 14, marginTop: 2 },
  list: { paddingHorizontal: 16, paddingBottom: 24, paddingTop: 8, flexGrow: 1 },
});
