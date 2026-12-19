import { Ionicons } from "@expo/vector-icons";
import { router, type Href } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GardenView } from "@/components/garden/garden-view";
import { Card, DecorativeBackdrop, Eyebrow, Page } from "@/components/ui";
import { COLLECTIONS, GARDEN_OBJECTS_BY_SLUG } from "@/shared/catalog";
import { growthStage, ZONES, type GardenOperation, type Rotation } from "@/shared/garden/engine";
import type { Rarity } from "@/shared/types";
import { newItemId } from "@/src/lib/garden-sync";
import { useBloom } from "@/src/state/bloom-context";
import { colors } from "@/src/theme/colors";

export const RARITY_LABELS: Record<Rarity, string> = {
  common: "Commun",
  rare: "Rare",
  epic: "Épique",
  legendary: "Légendaire",
};
export const RARITY_COLORS: Record<Rarity, string> = {
  common: colors.inkSoft,
  rare: "#1A7F7F",
  epic: "#8A4E9A",
  legendary: "#8A6A1E",
};

type Placing = { kind: "new"; objectSlug: string } | { kind: "move"; itemId: string } | null;

export default function GardenScreen() {
  const bloom = useBloom();
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [placing, setPlacing] = useState<Placing>(null);
  const [message, setMessage] = useState("");
  const { track } = bloom;

  useEffect(() => {
    if (bloom.status === "ready") track("garden_view");
  }, [bloom.status, track]);

  const onLoaded = useCallback((ms: number) => track("garden_load_ms", ms), [track]);
  const onFallback = useCallback(() => track("garden_fallback_2d"), [track]);

  const snapshot = bloom.snapshot;
  const selected = snapshot?.garden.items.find((item) => item.id === selectedItemId) ?? null;
  const selectedObject = selected ? GARDEN_OBJECTS_BY_SLUG.get(selected.objectSlug) : undefined;

  async function run(operations: GardenOperation[], done: string) {
    setMessage("");
    try {
      await bloom.applyGarden(operations);
      setMessage(done);
      track("garden_interaction");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Action impossible.");
    }
  }

  function onSelectCell(x: number, z: number) {
    if (!placing) return;
    if (placing.kind === "new")
      void run(
        [{ type: "place", itemId: newItemId(), objectSlug: placing.objectSlug, x, z, rotation: 0 }],
        "Ajouté à votre jardin.",
      );
    else if (selected)
      void run([{ type: "move", itemId: placing.itemId, x, z, rotation: selected.rotation }], "Déplacé.");
    setPlacing(null);
  }

  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Eyebrow>MON JARDIN SECRET</Eyebrow>
          <Text accessibilityRole="header" style={styles.title}>
            Un jardin qui grandit{`\n`}avec <Text style={styles.accent}>vous.</Text>
          </Text>
          <Text style={styles.subtitle}>Il reflète vos découvertes et vos missions, jamais votre état de santé.</Text>

          {bloom.status === "unavailable" ? (
            <Card style={styles.notice}>
              <Ionicons name="leaf-outline" size={22} color={colors.teal} />
              <Text style={styles.noticeText}>
                Le jardin Bloom n'est pas encore connecté sur cette version de l'application. Toutes vos fonctions de
                suivi restent disponibles.
              </Text>
            </Card>
          ) : bloom.status === "not_linked" ? (
            <ActivateGarden />
          ) : !snapshot ? (
            <View style={styles.loading}>
              <ActivityIndicator color={colors.rose} />
              <Text style={styles.noticeText}>Votre jardin se prépare…</Text>
            </View>
          ) : (
            <>
              {bloom.status === "offline" ? (
                <View accessibilityRole="alert" style={styles.offline}>
                  <Ionicons name="cloud-offline-outline" size={18} color={colors.ink} />
                  <Text style={styles.offlineText}>
                    Hors connexion.{" "}
                    {bloom.queue.length
                      ? `${bloom.queue.length} changement(s) seront synchronisés.`
                      : "Votre jardin sera mis à jour au retour du réseau."}
                  </Text>
                </View>
              ) : null}
              {bloom.syncMessage ? (
                <Text accessibilityRole="alert" style={styles.message}>
                  {bloom.syncMessage}
                </Text>
              ) : null}

              <View style={styles.stats}>
                <Stat value={snapshot.completedMissions} label="missions accomplies" />
                <Stat value={snapshot.garden.items.length} label="éléments plantés" />
                <Stat value={`${snapshot.garden.unlockedZones.length}/${ZONES.length}`} label="zones ouvertes" />
              </View>

              {placing ? (
                <View style={styles.placingBanner}>
                  <Ionicons name="hand-left-outline" size={18} color={colors.ink} />
                  <Text style={styles.placingText}>
                    Touchez une case rose pour {placing.kind === "new" ? "planter" : "déplacer"}.
                  </Text>
                  <Pressable accessibilityRole="button" onPress={() => setPlacing(null)} hitSlop={8}>
                    <Text style={styles.cancel}>Annuler</Text>
                  </Pressable>
                </View>
              ) : null}

              <GardenView
                garden={snapshot.garden}
                selectedItemId={selectedItemId}
                placing={Boolean(placing)}
                onSelectItem={(id) => {
                  setPlacing(null);
                  setSelectedItemId(id === selectedItemId ? null : id);
                }}
                onSelectCell={onSelectCell}
                onLoaded={onLoaded}
                onFallback={onFallback}
              />
              {message ? (
                <Text accessibilityRole="alert" style={styles.message}>
                  {message}
                </Text>
              ) : null}

              {selected && selectedObject ? (
                <Card style={styles.selection}>
                  <View style={styles.selectionHeader}>
                    <View style={styles.selectionCopy}>
                      <Text style={[styles.rarity, { color: RARITY_COLORS[selectedObject.rarity] }]}>
                        {RARITY_LABELS[selectedObject.rarity]}
                        {selectedObject.collection
                          ? ` · ${COLLECTIONS.find((collection) => collection.slug === selectedObject.collection)?.name}`
                          : ""}
                      </Text>
                      <Text style={styles.selectionTitle}>{selectedObject.name}</Text>
                      <Text style={styles.selectionText}>{selectedObject.description}</Text>
                      {selectedObject.growthStages > 1 ? (
                        <Text style={styles.growth}>
                          Croissance : étape {growthStage(selected, selectedObject, new Date()) + 1} sur{" "}
                          {selectedObject.growthStages}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                  <View style={styles.actions}>
                    <Action
                      icon="refresh"
                      label="Tourner"
                      onPress={() =>
                        void run(
                          [
                            {
                              type: "move",
                              itemId: selected.id,
                              x: selected.x,
                              z: selected.z,
                              rotation: ((selected.rotation + 90) % 360) as Rotation,
                            },
                          ],
                          "Tourné.",
                        )
                      }
                    />
                    <Action
                      icon="move"
                      label="Déplacer"
                      onPress={() => setPlacing({ kind: "move", itemId: selected.id })}
                    />
                    <Action
                      icon="archive-outline"
                      label="Ranger"
                      onPress={() => {
                        void run([{ type: "store", itemId: selected.id }], "Rangé dans l'inventaire.");
                        setSelectedItemId(null);
                      }}
                    />
                  </View>
                </Card>
              ) : null}

              <Text style={styles.sectionLabel}>MON INVENTAIRE</Text>
              {Object.keys(snapshot.inventory).length ? (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.inventory}>
                  {Object.entries(snapshot.inventory).map(([slug, quantity]) => {
                    const object = GARDEN_OBJECTS_BY_SLUG.get(slug);
                    if (!object) return null;
                    const active = placing?.kind === "new" && placing.objectSlug === slug;
                    return (
                      <Pressable
                        key={slug}
                        accessibilityRole="button"
                        accessibilityLabel={`${object.name}, ${quantity} en stock. ${object.kind === "seed" ? "Planter" : "Placer"}`}
                        onPress={() => {
                          setSelectedItemId(null);
                          setPlacing(active ? null : { kind: "new", objectSlug: slug });
                        }}
                        style={[styles.inventoryItem, active && styles.inventoryActive]}
                      >
                        <Text style={[styles.inventoryRarity, { color: RARITY_COLORS[object.rarity] }]}>
                          {RARITY_LABELS[object.rarity]}
                        </Text>
                        <Text style={styles.inventoryName}>{object.name}</Text>
                        <Text style={styles.inventoryMeta}>
                          × {quantity} · {object.kind === "seed" ? "Planter" : "Placer"}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              ) : (
                <Card>
                  <Text style={styles.noticeText}>
                    Votre inventaire est vide. Les missions vous offrent de nouvelles graines et décorations.
                  </Text>
                </Card>
              )}

              <Text style={styles.sectionLabel}>ZONES DU JARDIN</Text>
              <Card>
                {ZONES.map((zone) => {
                  const open = snapshot.garden.unlockedZones.includes(zone.id);
                  return (
                    <View key={zone.id} style={styles.zoneRow}>
                      <Ionicons
                        name={open ? "lock-open-outline" : "lock-closed-outline"}
                        size={17}
                        color={open ? colors.teal : colors.muted}
                      />
                      <Text style={styles.zoneName}>{zone.name}</Text>
                      <Text style={styles.zoneMeta}>
                        {open ? "Ouverte" : `S'ouvre après ${zone.unlockAtMissions} missions`}
                      </Text>
                    </View>
                  );
                })}
              </Card>
            </>
          )}

          <View style={styles.links}>
            <LinkCard
              icon="flag-outline"
              title="Missions"
              text="La mission du jour et vos découvertes"
              href="/missions"
            />
            <LinkCard
              icon="albums-outline"
              title="Collections"
              text="Objets débloqués et à découvrir"
              href="/collections"
            />
            <LinkCard
              icon="school-outline"
              title="Bloom Academy"
              text="Fiches santé relues par des professionnelles"
              href="/academy"
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </Page>
  );
}

function ActivateGarden() {
  const bloom = useBloom();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function activate() {
    setBusy(true);
    setError("");
    try {
      await bloom.link(password);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Activation impossible. Vérifiez votre connexion.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Card style={styles.activate}>
      <Ionicons name="leaf" size={28} color={colors.teal} />
      <Text style={styles.activateTitle}>Activez votre jardin Bloom</Text>
      <Text style={styles.noticeText}>
        Votre jardin est enregistré en ligne pour ne jamais être perdu. Il utilise votre compte habituel : confirmez
        simplement votre mot de passe. Aucune donnée de santé n'est envoyée.
      </Text>
      <TextInput
        accessibilityLabel="Mot de passe"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        placeholder="Votre mot de passe"
        placeholderTextColor={colors.muted}
        style={styles.input}
        onSubmitEditing={() => void activate()}
      />
      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
      <Pressable
        accessibilityRole="button"
        disabled={busy || password.length < 8}
        onPress={() => void activate()}
        style={[styles.primary, (busy || password.length < 8) && styles.disabled]}
      >
        {busy ? <ActivityIndicator color={colors.paper} /> : <Text style={styles.primaryText}>Activer mon jardin</Text>}
      </Pressable>
    </Card>
  );
}

function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Action({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.action}>
      <Ionicons name={icon} size={17} color={colors.teal} />
      <Text style={styles.actionText}>{label}</Text>
    </Pressable>
  );
}

function LinkCard({
  icon,
  title,
  text,
  href,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  text: string;
  href: string;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push(href as Href)}>
      <Card style={styles.linkCard}>
        <View style={styles.linkIcon}>
          <Ionicons name={icon} size={21} color={colors.teal} />
        </View>
        <View style={styles.selectionCopy}>
          <Text style={styles.linkTitle}>{title}</Text>
          <Text style={styles.linkText}>{text}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.muted} />
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  title: { marginTop: 8, color: colors.ink, fontSize: 29, lineHeight: 35, fontWeight: "900" },
  accent: { color: colors.roseDeep },
  subtitle: { marginTop: 8, marginBottom: 16, color: colors.inkSoft, fontSize: 14, lineHeight: 20 },
  notice: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  noticeText: { flex: 1, color: colors.inkSoft, fontSize: 14, lineHeight: 20 },
  loading: { padding: 30, alignItems: "center", gap: 10 },
  offline: {
    marginBottom: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: "#FFF6DE",
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  offlineText: { flex: 1, color: colors.ink, fontSize: 13, lineHeight: 18 },
  message: { marginVertical: 8, color: colors.teal, fontSize: 13, fontWeight: "800" },
  stats: { flexDirection: "row", gap: 8, marginBottom: 12 },
  stat: {
    flex: 1,
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: { color: colors.teal, fontSize: 22, fontWeight: "900" },
  statLabel: { marginTop: 2, color: colors.inkSoft, fontSize: 12, lineHeight: 16 },
  placingBanner: {
    marginBottom: 10,
    padding: 12,
    borderRadius: 14,
    backgroundColor: "#F4D6DA",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  placingText: { flex: 1, color: colors.ink, fontSize: 13, fontWeight: "700" },
  cancel: { color: colors.teal, fontSize: 13, fontWeight: "900" },
  selection: { marginTop: 12 },
  selectionHeader: { flexDirection: "row", gap: 10 },
  selectionCopy: { flex: 1 },
  rarity: { fontSize: 12, fontWeight: "900", letterSpacing: 0.4, textTransform: "uppercase" },
  selectionTitle: { marginTop: 3, color: colors.ink, fontSize: 18, fontWeight: "900" },
  selectionText: { marginTop: 4, color: colors.inkSoft, fontSize: 14, lineHeight: 20 },
  growth: { marginTop: 6, color: colors.teal, fontSize: 13, fontWeight: "800" },
  actions: { marginTop: 12, flexDirection: "row", gap: 8 },
  action: {
    flex: 1,
    minHeight: 44,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cream,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  actionText: { color: colors.teal, fontSize: 13, fontWeight: "900" },
  sectionLabel: {
    marginTop: 22,
    marginBottom: 9,
    color: colors.muted,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1,
  },
  inventory: { gap: 8, paddingRight: 8 },
  inventoryItem: {
    width: 132,
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.border,
  },
  inventoryActive: { borderColor: colors.teal, borderWidth: 2, backgroundColor: colors.tealMist },
  inventoryRarity: { fontSize: 11, fontWeight: "900", textTransform: "uppercase" },
  inventoryName: { marginTop: 4, color: colors.ink, fontSize: 14, fontWeight: "900" },
  inventoryMeta: { marginTop: 4, color: colors.inkSoft, fontSize: 12 },
  zoneRow: { minHeight: 36, flexDirection: "row", alignItems: "center", gap: 8 },
  zoneName: { flex: 1, color: colors.ink, fontSize: 14, fontWeight: "800" },
  zoneMeta: { color: colors.inkSoft, fontSize: 12 },
  links: { marginTop: 22, gap: 10 },
  linkCard: { flexDirection: "row", alignItems: "center", gap: 12 },
  linkIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.tealMist,
    alignItems: "center",
    justifyContent: "center",
  },
  linkTitle: { color: colors.ink, fontSize: 15, fontWeight: "900" },
  linkText: { marginTop: 2, color: colors.inkSoft, fontSize: 13, lineHeight: 18 },
  activate: { alignItems: "flex-start", gap: 10 },
  activateTitle: { color: colors.ink, fontSize: 19, fontWeight: "900" },
  input: {
    alignSelf: "stretch",
    minHeight: 48,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cream,
    paddingHorizontal: 12,
    color: colors.ink,
    fontSize: 15,
  },
  error: { color: colors.danger, fontSize: 13, fontWeight: "700" },
  primary: {
    alignSelf: "stretch",
    minHeight: 50,
    borderRadius: 15,
    backgroundColor: colors.teal,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: { color: colors.paper, fontSize: 15, fontWeight: "900" },
  disabled: { opacity: 0.5 },
});
