import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/content-reader";
import { RARITY_COLORS, rarityLabel } from "@/components/garden/rarity";
import { Card, DecorativeBackdrop, Page } from "@/components/ui";
import { COLLECTIONS, GARDEN_OBJECTS, inCatalogue } from "@/shared/catalog";
import { useBloom } from "@/src/state/bloom-context";
import { colors } from "@/src/theme/colors";
import { tBloom as t } from "@/src/i18n/texts/bloom";
import { collectionDescription, collectionName, objectDescription, objectName } from "@/src/i18n/texts/catalog";

/**
 * Collections: decorative and educational. Every object can be won by every
 * user, so a collection never reveals a life stage or a health situation.
 */
export default function CollectionsScreen() {
  const bloom = useBloom();
  const { track } = bloom;
  useEffect(() => track("collection_view"), [track]);

  const owned = useMemo(() => {
    const counts = new Map<string, number>(Object.entries(bloom.snapshot?.inventory ?? {}));
    for (const item of bloom.snapshot?.garden.items ?? [])
      counts.set(item.objectSlug, (counts.get(item.objectSlug) ?? 0) + 1);
    // A planted seed counts for the seed packet too.
    for (const object of GARDEN_OBJECTS)
      if (object.growsInto && (counts.get(object.growsInto) ?? 0) > 0)
        counts.set(object.slug, Math.max(1, counts.get(object.slug) ?? 0));
    return counts;
  }, [bloom.snapshot]);

  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content}>
          <ScreenHeader
            eyebrow={t("collectionsEyebrow")}
            title={t("collectionsTitle")}
            accent={t("collectionsAccent")}
          />
          <Text style={styles.intro}>{t("collectionsIntro")}</Text>

          {!bloom.snapshot ? (
            <Card style={styles.state}>
              <Text style={styles.muted}>{t("activateFirst")}</Text>
            </Card>
          ) : (
            COLLECTIONS.map((collection) => {
              const items = GARDEN_OBJECTS.filter(
                (object) => object.collections?.includes(collection.slug) && inCatalogue(object),
              );
              const unlocked = items.filter((object) => (owned.get(object.slug) ?? 0) > 0).length;
              const ratio = items.length ? unlocked / items.length : 0;
              return (
                <View key={collection.slug} style={styles.collection}>
                  <View style={styles.collectionHeader}>
                    <Text accessibilityRole="header" style={styles.collectionTitle}>
                      {collectionName(collection.slug)}
                    </Text>
                    <Text style={styles.count}>
                      {unlocked} / {items.length}
                    </Text>
                  </View>
                  <Text style={styles.muted}>{collectionDescription(collection.slug)}</Text>
                  <View
                    accessibilityRole="progressbar"
                    accessibilityValue={{ min: 0, max: items.length, now: unlocked }}
                    style={styles.bar}
                  >
                    <View style={[styles.barFill, { width: `${Math.round(ratio * 100)}%` }]} />
                  </View>
                  <View style={styles.grid}>
                    {items.map((object) => {
                      const has = (owned.get(object.slug) ?? 0) > 0;
                      return (
                        <View
                          key={object.slug}
                          accessibilityLabel={
                            has
                              ? t("unlockedLabel", {
                                  name: objectName(object.slug),
                                  rarity: rarityLabel(object.rarity),
                                })
                              : t("lockedLabel", { rarity: rarityLabel(object.rarity) })
                          }
                          style={[styles.item, !has && styles.itemLocked]}
                        >
                          <Ionicons
                            name={has ? "flower" : "lock-closed-outline"}
                            size={18}
                            color={has ? colors.roseDeep : colors.muted}
                          />
                          <Text style={[styles.rarity, { color: RARITY_COLORS[object.rarity] }]}>
                            {rarityLabel(object.rarity)}
                          </Text>
                          <Text style={styles.itemName}>{has ? objectName(object.slug) : t("toDiscover")}</Text>
                          {has ? <Text style={styles.itemDescription}>{objectDescription(object.slug)}</Text> : null}
                        </View>
                      );
                    })}
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>
      </SafeAreaView>
    </Page>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  intro: { marginTop: 10, color: colors.inkSoft, fontSize: 14, lineHeight: 21 },
  state: { marginTop: 16 },
  muted: { color: colors.inkSoft, fontSize: 14, lineHeight: 20 },
  collection: { marginTop: 24 },
  collectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  collectionTitle: { color: colors.ink, fontSize: 18, fontWeight: "900" },
  count: { color: colors.teal, fontSize: 14, fontWeight: "900" },
  bar: { marginTop: 10, height: 8, borderRadius: 4, backgroundColor: colors.border, overflow: "hidden" },
  barFill: { height: 8, backgroundColor: "#C9A84C" },
  grid: { marginTop: 12, flexDirection: "row", flexWrap: "wrap", gap: 8 },
  item: {
    width: "48%",
    flexGrow: 1,
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 3,
  },
  itemLocked: { backgroundColor: colors.cream },
  rarity: { fontSize: 12, fontWeight: "900", textTransform: "uppercase" },
  itemName: { color: colors.ink, fontSize: 14, fontWeight: "900" },
  itemDescription: { color: colors.inkSoft, fontSize: 13, lineHeight: 18 },
});
