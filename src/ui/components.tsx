import type { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextProps,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Radius, Spacing, usePalette } from './theme';

type Variant = 'title' | 'heading' | 'body' | 'caption' | 'label';

export function AppText({
  variant = 'body',
  muted = false,
  style,
  ...rest
}: TextProps & { variant?: Variant; muted?: boolean }) {
  const p = usePalette();
  return <Text style={[styles[variant], { color: muted ? p.textSecondary : p.text }, style]} {...rest} />;
}

/** Écran défilant standard, avec marges et zone sûre. */
export function Screen({ children, scroll = true }: { children: ReactNode; scroll?: boolean }) {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const content = (
    <View style={{ padding: Spacing.md, paddingBottom: insets.bottom + Spacing.xl, gap: Spacing.md }}>{children}</View>
  );
  return scroll ? (
    <ScrollView style={{ flex: 1, backgroundColor: p.background }} contentInsetAdjustmentBehavior="automatic">
      {content}
    </ScrollView>
  ) : (
    <View style={{ flex: 1, backgroundColor: p.background }}>{content}</View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const p = usePalette();
  return (
    <View
      style={[
        {
          backgroundColor: p.surface,
          borderRadius: Radius.md,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: p.border,
          padding: Spacing.md,
          gap: Spacing.sm,
        },
        style,
      ]}>
      {children}
    </View>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const p = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: Radius.pill,
        borderWidth: 1,
        borderColor: selected ? p.primary : p.border,
        backgroundColor: selected ? p.primary : p.surface,
      }}>
      <Text style={{ color: selected ? p.onPrimary : p.text, fontSize: 14, fontWeight: '500' }}>{label}</Text>
    </Pressable>
  );
}

export function Button({
  label,
  onPress,
  kind = 'primary',
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
}) {
  const p = usePalette();
  const bg = kind === 'primary' ? p.primary : kind === 'danger' ? p.danger : p.surfaceMuted;
  const fg = kind === 'secondary' ? p.text : p.onPrimary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: bg,
        opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
        paddingVertical: 14,
        paddingHorizontal: Spacing.md,
        borderRadius: Radius.md,
        alignItems: 'center',
      })}>
      <Text style={{ color: fg, fontSize: 16, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

/** Ligne cliquable pour les listes de réglages. */
export function RowLink({ title, subtitle, onPress }: { title: string; subtitle?: string; onPress: () => void }) {
  const p = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: pressed ? p.surfaceMuted : p.surface,
        borderRadius: Radius.md,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: p.border,
        padding: Spacing.md,
        flexDirection: 'row',
        alignItems: 'center',
      })}>
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="label">{title}</AppText>
        {subtitle ? (
          <AppText variant="caption" muted>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      <Text style={{ color: p.textSecondary, fontSize: 20 }}>›</Text>
    </Pressable>
  );
}

export function Tag({ label }: { label: string }) {
  const p = usePalette();
  return (
    <View
      style={{
        backgroundColor: p.surfaceMuted,
        borderRadius: Radius.pill,
        paddingHorizontal: 10,
        paddingVertical: 4,
      }}>
      <Text style={{ color: p.textSecondary, fontSize: 12, fontWeight: '500' }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700' },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 24 },
  label: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  caption: { fontSize: 13, lineHeight: 18 },
});
