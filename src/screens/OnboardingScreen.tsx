import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeProvider';
import { CATEGORIES, REGIONS } from '../constants/categories';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  completeOnboarding,
  setRegion,
  toggleCategory,
} from '../store/slices/preferencesSlice';

/**
 * Two-step preference capture. Selections persist via the store subscriber,
 * so on next launch RootNavigator skips straight to the feed.
 */
export const OnboardingScreen: React.FC = () => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { categories, region } = useAppSelector((s) => s.preferences);
  const [step, setStep] = useState<0 | 1>(0);

  const canContinue = step === 0 ? categories.length >= 2 : true;

  const onNext = () => {
    if (step === 0) setStep(1);
    else dispatch(completeOnboarding());
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.bg }]} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Text style={[styles.kicker, { color: theme.colors.accent }]}>PULSE NEWS</Text>
        <Text style={[styles.h1, { color: theme.colors.text }]}>
          {step === 0 ? 'What are you into?' : 'Where in the world?'}
        </Text>
        <Text style={[styles.sub, { color: theme.colors.textMuted }]}>
          {step === 0
            ? 'Pick at least 2 topics to personalize your feed.'
            : 'Choose your primary region for local headlines.'}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {step === 0 ? (
          <View style={styles.grid}>
            {CATEGORIES.map((c) => {
              const active = categories.includes(c.id);
              return (
                <Pressable
                  key={c.id}
                  onPress={() => dispatch(toggleCategory(c.id))}
                  style={[
                    styles.tile,
                    {
                      backgroundColor: active ? theme.colors.accent : theme.colors.surface,
                      borderColor: active ? theme.colors.accent : theme.colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={c.icon}
                    size={24}
                    color={active ? '#fff' : theme.colors.textMuted}
                  />
                  <Text
                    style={[styles.tileLabel, { color: active ? '#fff' : theme.colors.text }]}
                  >
                    {c.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : (
          <View style={styles.regionList}>
            {REGIONS.map((r) => {
              const active = region === r.id;
              return (
                <Pressable
                  key={r.id}
                  onPress={() => dispatch(setRegion(r.id))}
                  style={[
                    styles.regionRow,
                    {
                      backgroundColor: active ? theme.colors.surface : 'transparent',
                      borderColor: active ? theme.colors.accent : theme.colors.border,
                    },
                  ]}
                >
                  <Text style={styles.flag}>{r.flag}</Text>
                  <Text style={[styles.regionLabel, { color: theme.colors.text }]}>{r.label}</Text>
                  {active ? (
                    <Ionicons name="checkmark-circle" size={22} color={theme.colors.accent} />
                  ) : (
                    <View style={{ width: 22 }} />
                  )}
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        {step === 1 ? (
          <Pressable onPress={() => setStep(0)} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={22} color={theme.colors.textMuted} />
          </Pressable>
        ) : null}
        <Pressable
          disabled={!canContinue}
          onPress={onNext}
          style={[
            styles.cta,
            { backgroundColor: canContinue ? theme.colors.accent : theme.colors.surfaceAlt },
          ]}
        >
          <Text style={styles.ctaText}>{step === 0 ? 'Continue' : 'Start reading'}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { paddingHorizontal: 24, paddingTop: 16, gap: 8 },
  kicker: { fontSize: 12, fontWeight: '800', letterSpacing: 2 },
  h1: { fontSize: 32, fontWeight: '800', letterSpacing: -0.5 },
  sub: { fontSize: 15, lineHeight: 22 },
  scroll: { padding: 24, paddingTop: 24 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' },
  tile: {
    width: '47%',
    aspectRatio: 1.6,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  tileLabel: { fontSize: 15, fontWeight: '700' },
  regionList: { gap: 10 },
  regionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  flag: { fontSize: 24 },
  regionLabel: { fontSize: 16, fontWeight: '600', flex: 1 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 24, paddingVertical: 16 },
  backBtn: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(127,127,127,0.12)',
  },
  cta: { flex: 1, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  ctaText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
