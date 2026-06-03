import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

interface SkeletonProps {
  width?: number | `${number}%`;
  height?: number;
  radius?: number;
  style?: ViewStyle;
}

/** Single shimmering block. */
export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 16,
  radius = 8,
  style,
}) => {
  const theme = useTheme();
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        { width, height, borderRadius: radius, backgroundColor: theme.colors.surfaceAlt, opacity },
        style,
      ]}
    />
  );
};

/** Card-shaped placeholder used by the feed while loading. */
export const ArticleCardSkeleton: React.FC = () => {
  const theme = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: theme.colors.surface }]}>
      <Skeleton height={180} radius={14} />
      <View style={{ height: 12 }} />
      <Skeleton width="40%" height={12} />
      <View style={{ height: 10 }} />
      <Skeleton width="95%" height={18} />
      <View style={{ height: 6 }} />
      <Skeleton width="70%" height={18} />
    </View>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: 18, padding: 12, marginBottom: 16 },
});
