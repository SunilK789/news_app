import React, { useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NormalizedArticle } from '../api/types';
import { useTheme } from '../theme/ThemeProvider';
import { Skeleton } from './Skeleton';

const { width } = Dimensions.get('window');
const CARD_W = width - 32;

interface Props {
  data: NormalizedArticle[];
  isLoading: boolean;
  onPress: (article: NormalizedArticle) => void;
}

/** Horizontal paged "Breaking / Trending" hero carousel with dot indicators. */
export const BreakingCarousel: React.FC<Props> = ({ data, isLoading, onPress }) => {
  const theme = useTheme();
  const [index, setIndex] = useState(0);
  const ref = useRef<FlatList<NormalizedArticle>>(null);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / (CARD_W + 12));
    if (i !== index) setIndex(i);
  };

  if (isLoading) {
    return (
      <View style={styles.wrap}>
        <Skeleton width={CARD_W} height={220} radius={20} />
      </View>
    );
  }
  if (!data.length) return null;

  return (
    <View style={styles.wrap}>
      <FlatList
        ref={ref}
        data={data}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_W + 12}
        decelerationRate="fast"
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingHorizontal: 16 }}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => onPress(item)}
            style={[styles.slide, { width: CARD_W }]}
          >
            <Image
              source={{ uri: item.imageUrl ?? undefined, cache: 'force-cache' }}
              style={styles.image}
              resizeMode="cover"
            />
            <View style={styles.scrim} />
            <View style={styles.badge}>
              <Ionicons name="flash" size={12} color="#fff" />
              <Text style={styles.badgeText}>BREAKING</Text>
            </View>
            <View style={styles.caption}>
              <Text style={styles.title} numberOfLines={3}>
                {item.title}
              </Text>
              <Text style={styles.source}>{item.sourceName}</Text>
            </View>
          </Pressable>
        )}
      />
      <View style={styles.dots}>
        {data.map((d, i) => (
          <View
            key={d.id}
            style={[
              styles.dot,
              {
                backgroundColor: i === index ? theme.colors.accent : theme.colors.border,
                width: i === index ? 18 : 6,
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { marginBottom: 8 },
  slide: { height: 220, borderRadius: 20, overflow: 'hidden', marginRight: 12, backgroundColor: '#222' },
  image: { ...StyleSheet.absoluteFillObject },
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.35)' },
  badge: {
    position: 'absolute',
    top: 14,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FF4D4D',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  caption: { position: 'absolute', bottom: 16, left: 16, right: 16 },
  title: { color: '#fff', fontSize: 20, fontWeight: '800', letterSpacing: -0.3 },
  source: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 6, fontWeight: '600' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 12 },
  dot: { height: 6, borderRadius: 3 },
});
