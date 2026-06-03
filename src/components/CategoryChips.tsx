import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { Category } from '../constants/categories';

interface Props {
  categories: Category[];
  activeId: string;
  onSelect: (id: string) => void;
}

/** Horizontal scrollable category tab strip for the feed header. */
export const CategoryChips: React.FC<Props> = ({ categories, activeId, onSelect }) => {
  const theme = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {categories.map((c) => {
        const active = c.id === activeId;
        return (
          <Pressable
            key={c.id}
            onPress={() => onSelect(c.id)}
            style={[
              styles.chip,
              {
                backgroundColor: active ? theme.colors.accent : theme.colors.surface,
                borderColor: active ? theme.colors.accent : theme.colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.label,
                { color: active ? '#fff' : theme.colors.textMuted },
              ]}
            >
              {c.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  row: { paddingHorizontal: 16, gap: 8, paddingVertical: 4 },
  chip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 999, borderWidth: 1 },
  label: { fontSize: 14, fontWeight: '700' },
});
