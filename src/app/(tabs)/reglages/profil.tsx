import { router } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import {
  LEVELS,
  LEVEL_LABELS,
  validateProfileForm,
  type Level,
  type ProfileFormErrors,
} from '@/features/profile/profile';
import { useProfile } from '@/features/profile/profile-context';
import { AppText, Button, Chip, Screen } from '@/ui/components';
import { Radius, Spacing, usePalette } from '@/ui/theme';

function Field({
  label,
  hint,
  value,
  onChange,
  error,
}: {
  label: string;
  hint: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
}) {
  const p = usePalette();
  return (
    <View style={{ gap: Spacing.xs }}>
      <AppText variant="label">{label}</AppText>
      <TextInput
        value={value}
        onChangeText={onChange}
        keyboardType="decimal-pad"
        maxLength={6}
        accessibilityLabel={label}
        placeholder={hint}
        placeholderTextColor={p.textSecondary}
        style={{
          backgroundColor: p.surface,
          color: p.text,
          borderRadius: Radius.md,
          borderWidth: 1,
          borderColor: error ? p.danger : p.border,
          paddingHorizontal: Spacing.md,
          paddingVertical: 12,
          fontSize: 16,
        }}
      />
      {error ? (
        <AppText variant="caption" style={{ color: p.danger }}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

export default function Profil() {
  const { profile, update } = useProfile();
  const [level, setLevel] = useState<Level>(profile.level);
  const [stepGoal, setStepGoal] = useState(String(profile.stepGoal));
  const [heightCm, setHeightCm] = useState(profile.heightCm?.toString() ?? '');
  const [weightKg, setWeightKg] = useState(profile.weightKg?.toString().replace('.', ',') ?? '');
  const [errors, setErrors] = useState<ProfileFormErrors>({});
  const [busy, setBusy] = useState(false);

  const save = async () => {
    const result = validateProfileForm(profile, { level, stepGoal, heightCm, weightKg });
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setBusy(true);
    try {
      await update(result.profile);
      router.back();
    } catch {
      setErrors({ stepGoal: "L'enregistrement a échoué. Réessayez." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <View style={{ gap: Spacing.sm }}>
        <AppText variant="label">Niveau</AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>
          {LEVELS.map((l) => (
            <Chip key={l} label={LEVEL_LABELS[l]} selected={level === l} onPress={() => setLevel(l)} />
          ))}
        </View>
      </View>
      <Field
        label="Objectif de pas par jour"
        hint="6000"
        value={stepGoal}
        onChange={(v) => {
          setStepGoal(v);
          setErrors((e) => ({ ...e, stepGoal: undefined }));
        }}
        error={errors.stepGoal}
      />
      <Field
        label="Taille (cm), facultatif"
        hint="170"
        value={heightCm}
        onChange={(v) => {
          setHeightCm(v);
          setErrors((e) => ({ ...e, heightCm: undefined }));
        }}
        error={errors.heightCm}
      />
      <Field
        label="Poids (kg), facultatif"
        hint="65"
        value={weightKg}
        onChange={(v) => {
          setWeightKg(v);
          setErrors((e) => ({ ...e, weightKg: undefined }));
        }}
        error={errors.weightKg}
      />
      <AppText muted variant="caption">
        La taille et le poids servent seulement à estimer distance et calories (à partir de la version 0.3.0).
      </AppText>
      <Button label="Enregistrer" onPress={save} disabled={busy} />
    </Screen>
  );
}
