import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NormalizedArticle } from '../api/types';
import { useTheme } from '../theme/ThemeProvider';
import { timeAgo } from '../utils/time';
import { categoryLabel } from '../constants/categories';

interface ArticleCardProps {
  article: NormalizedArticle;
  onPress: (article: NormalizedArticle) => void;
  onToggleBookmark: (article: NormalizedArticle) => void;
  bookmarked: boolean;
  /** 'feature' = large hero card; 'row' = compact list row. */
  variant?: 'feature' | 'row';
}

const PLACEHOLDER = 'https://picsum.photos/seed/pulse/800/500';

/**
 * Image uses RN's built-in disk/memory cache via `defaultSource`-less Image
 * with a stable uri (cache key). For aggressive caching swap to expo-image.
 */
export const ArticleCard: React.FC<ArticleCardProps> = ({
  article,
  onPress,
  onToggleBookmark,
  bookmarked,
  variant = 'feature',
}) => {
  const theme = useTheme();
  const isRow = variant === 'row';

  return (
    <Pressable
      onPress={() => onPress(article)}
      android_ripple={{ color: theme.colors.surfaceAlt }}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          flexDirection: isRow ? 'row' : 'column',
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <Image
        source={{ uri: article.imageUrl ?? PLACEHOLDER, cache: 'force-cache' }}
        style={isRow ? styles.rowImage : styles.featureImage}
        resizeMode="cover"
      />
      <View style={[styles.body, isRow && styles.rowBody]}>
        <View style={styles.metaRow}>
          <Text style={[styles.overline, { color: theme.colors.accent }]} numberOfLines={1}>
            {article.category ? categoryLabel(article.category).toUpperCase() : article.sourceName.toUpperCase()}
          </Text>
        </View>

        <Text
          style={[
            isRow ? theme.typography.headline : theme.typography.title,
            { color: theme.colors.text },
          ]}
          numberOfLines={isRow ? 3 : 2}
        >
          {article.title}
        </Text>

        {!isRow && article.description ? (
          <Text style={[styles.desc, { color: theme.colors.textMuted }]} numberOfLines={2}>
            {article.description}
          </Text>
        ) : null}

        <View style={styles.footer}>
          <Text style={[styles.caption, { color: theme.colors.textMuted }]} numberOfLines={1}>
            {article.sourceName} · {timeAgo(article.publishedAt)}
          </Text>
          <Pressable
            hitSlop={10}
            onPress={() => onToggleBookmark(article)}
            accessibilityLabel={bookmarked ? 'Remove bookmark' : 'Save article'}
          >
            <Ionicons
              name={bookmarked ? 'bookmark' : 'bookmark-outline'}
              size={20}
              color={bookmarked ? theme.colors.accent : theme.colors.textMuted}
            />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: 18, overflow: 'hidden', marginBottom: 16 },
  featureImage: { width: '100%', height: 200 },
  rowImage: { width: 110, height: '100%', minHeight: 110 },
  body: { padding: 14, gap: 6, flex: 1 },
  rowBody: { padding: 12 },
  metaRow: { flexDirection: 'row', alignItems: 'center' },
  overline: { fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  desc: { fontSize: 14, lineHeight: 20 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  caption: { fontSize: 12, flex: 1, marginRight: 8 },
});
