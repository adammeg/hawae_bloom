import { Ionicons } from "@expo/vector-icons";
import { router, type Href } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { Card } from "@/components/ui";
import { LIFE_STAGE_INFO, normaliseLifeStages, suggestLifeStages } from "@/shared/life-stages";
import {
  AGE_RANGES,
  LIFE_STAGES,
  MISSION_CATEGORIES,
  SENSITIVE_TOPICS,
  type LifeStage,
  type MissionCategory,
  type SensitiveTopic,
} from "@/shared/types";
import { useBloom } from "@/src/state/bloom-context";
import { useCycle } from "@/src/state/cycle-context";
import { colors } from "@/src/theme/colors";

export const TOPIC_LABELS: Record<SensitiveTopic, string> = {
  sexuality: "Sexualité",
  contraception: "Contraception",
  fertility: "Fertilité",
  pregnancy: "Grossesse",
  pregnancy_loss: "Perte de grossesse",
  mental_health: "Santé mentale",
  nutrition_weight: "Alimentation et poids",
};

export const CATEGORY_LABELS: Record<MissionCategory, string> = {
  body_awareness: "Connaissance du corps",
  menstrual_health: "Santé menstruelle",
  emotional_wellness: "Bien-être émotionnel",
  prevention: "Prévention",
  lifestyle: "Hygiène de vie",
  reproductive_health: "Santé reproductive",
  pregnancy: "Grossesse",
  postpartum: "Post-partum",
  perimenopause: "Périménopause",
  menopause: "Ménopause",
};

function Chip({
  label,
  active,
  onPress,
  disabled,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: active, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive, disabled && styles.chipDisabled]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

const toggle = <T,>(values: readonly T[], value: T): T[] =>
  values.includes(value) ? values.filter((item) => item !== value) : [...values, value];

/**
 * Life-stage interests and personalisation, all optional. Only eligibility
 * flags reach the server (never dates, symptoms or measurements).
 */
export function LifeStageSettings() {
  const bloom = useBloom();
  const { settings } = useCycle();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const profile = bloom.profile;

  if (bloom.status === "unavailable") {
    return (
      <Card>
        <Text style={styles.hint}>
          La personnalisation des missions sera disponible quand le jardin Bloom sera connecté.
        </Text>
      </Card>
    );
  }
  if (!profile || bloom.status === "not_linked") {
    return (
      <Pressable accessibilityRole="button" onPress={() => router.push("/(tabs)/garden" as Href)}>
        <Card style={styles.linkCard}>
          <Ionicons name="leaf-outline" size={22} color={colors.teal} />
          <Text style={styles.linkText}>
            Activez votre jardin Bloom pour choisir vos étapes de vie et recevoir des missions adaptées.
          </Text>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </Card>
      </Pressable>
    );
  }

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Enregistrement impossible. Réessayez.");
    } finally {
      setBusy(false);
    }
  };

  const suggestions = suggestLifeStages({ careMode: settings.careMode, deliveredAt: settings.deliveredAt }).filter(
    (stage) => !profile.lifeStages.includes(stage),
  );
  const saveStages = (lifeStages: LifeStage[]) =>
    run(async () => {
      await bloom.saveProfile({ lifeStages: normaliseLifeStages(lifeStages) });
      await bloom.completeProfileSection("health_optional");
    });

  return (
    <Card>
      <View style={styles.row}>
        <View style={styles.copy}>
          <Text style={styles.title}>Personnaliser mes missions</Text>
          <Text style={styles.hint}>
            Seules les étapes choisies ci-dessous sont envoyées, pour proposer des missions adaptées. Aucune date ni
            donnée de santé. Vous pouvez retirer ce choix à tout moment : les étapes sont alors effacées du serveur.
          </Text>
        </View>
        <Switch
          accessibilityLabel="Personnaliser mes missions selon mes étapes de vie"
          disabled={busy}
          value={profile.personalisationConsent}
          onValueChange={(granted) => void run(() => bloom.setPersonalisation(granted))}
          trackColor={{ false: colors.border, true: colors.tealSoft }}
          thumbColor={profile.personalisationConsent ? colors.teal : colors.muted}
        />
      </View>

      <Text style={styles.label}>MES ÉTAPES DE VIE (PLUSIEURS CHOIX POSSIBLES)</Text>
      <View style={styles.chips}>
        {LIFE_STAGES.map((stage) => (
          <Chip
            key={stage}
            label={LIFE_STAGE_INFO[stage].label}
            active={profile.lifeStages.includes(stage)}
            disabled={!profile.personalisationConsent || busy}
            onPress={() => void saveStages(toggle(profile.lifeStages, stage))}
          />
        ))}
      </View>
      {profile.personalisationConsent && suggestions.length ? (
        <View style={styles.suggestion}>
          <Ionicons name="sparkles-outline" size={16} color={colors.teal} />
          <Text style={styles.suggestionText}>
            D'après votre mode d'accompagnement : {suggestions.map((stage) => LIFE_STAGE_INFO[stage].label).join(", ")}.
          </Text>
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={() => void saveStages([...profile.lifeStages, ...suggestions])}
            style={styles.suggestionButton}
          >
            <Text style={styles.suggestionButtonText}>Ajouter</Text>
          </Pressable>
        </View>
      ) : null}

      <Text style={styles.label}>TRANCHE D'ÂGE (FACULTATIF)</Text>
      <View style={styles.chips}>
        <Chip
          label="Ne pas préciser"
          active={!profile.ageRange}
          disabled={busy}
          onPress={() => void run(() => bloom.saveProfile({ ageRange: null }))}
        />
        {AGE_RANGES.map((range) => (
          <Chip
            key={range}
            label={range === "55+" ? "55 ans et +" : `${range} ans`}
            active={profile.ageRange === range}
            disabled={busy}
            onPress={() => void run(() => bloom.saveProfile({ ageRange: range }))}
          />
        ))}
      </View>
      <Text style={styles.small}>
        Utilisée seulement pour adapter certains contenus (ex. dépistage). Elle ne sert jamais à deviner une étape de
        vie.
      </Text>

      <Text style={styles.label}>NE JAMAIS ME PROPOSER DE MISSIONS SUR</Text>
      <View style={styles.chips}>
        {SENSITIVE_TOPICS.map((topic) => (
          <Chip
            key={topic}
            label={TOPIC_LABELS[topic]}
            active={profile.optOutTopics.includes(topic)}
            disabled={busy}
            onPress={() => void run(() => bloom.saveProfile({ optOutTopics: toggle(profile.optOutTopics, topic) }))}
          />
        ))}
      </View>

      <Text style={styles.label}>THÈMES PRÉFÉRÉS</Text>
      <View style={styles.chips}>
        {MISSION_CATEGORIES.map((category) => (
          <Chip
            key={category}
            label={CATEGORY_LABELS[category]}
            active={profile.preferredCategories.includes(category)}
            disabled={busy}
            onPress={() =>
              void run(async () => {
                await bloom.saveProfile({ preferredCategories: toggle(profile.preferredCategories, category) });
                await bloom.completeProfileSection("preferences");
              })
            }
          />
        ))}
      </View>
      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  copy: { flex: 1 },
  title: { color: colors.ink, fontSize: 15, fontWeight: "900" },
  hint: { marginTop: 4, color: colors.inkSoft, fontSize: 13, lineHeight: 19 },
  small: { marginTop: 6, color: colors.muted, fontSize: 12, lineHeight: 17 },
  label: { marginTop: 18, marginBottom: 8, color: colors.muted, fontSize: 12, fontWeight: "900", letterSpacing: 0.6 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  chip: {
    minHeight: 38,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cream,
    justifyContent: "center",
  },
  chipActive: { backgroundColor: colors.teal, borderColor: colors.teal },
  chipDisabled: { opacity: 0.5 },
  chipText: { color: colors.inkSoft, fontSize: 13, fontWeight: "800" },
  chipTextActive: { color: colors.paper },
  suggestion: {
    marginTop: 10,
    padding: 10,
    borderRadius: 12,
    backgroundColor: colors.tealMist,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  suggestionText: { flex: 1, color: colors.ink, fontSize: 13, lineHeight: 18 },
  suggestionButton: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: colors.teal },
  suggestionButtonText: { color: colors.paper, fontSize: 13, fontWeight: "900" },
  linkCard: { flexDirection: "row", alignItems: "center", gap: 10 },
  linkText: { flex: 1, color: colors.ink, fontSize: 14, lineHeight: 20 },
  error: { marginTop: 10, color: colors.danger, fontSize: 13, fontWeight: "700" },
});
