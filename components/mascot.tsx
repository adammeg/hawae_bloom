import { router, type Href } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCycle } from "@/src/state/cycle-context";
import { usePreferences } from "@/src/state/preferences-context";
import { colors } from "@/src/theme/colors";
import { IS_RTL } from "@/src/i18n/core";
import { tMascot as t } from "@/src/i18n/texts/mascot";

const MASCOT = require("../assets/images/mascot.png");
const LETTERING = require("../assets/images/logo-text.png");
const WIDTH = 58;
const HEIGHT = 45;
const native = Platform.OS !== "web";

function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => active && setReduce(value))
      .catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduce);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);
  return reduce;
}

type Action = "fly" | "hello" | "spin" | "breathe" | "garden" | "mission" | "pause";
/** Order of the reactions, so each tap brings something new. Flights come back often: they are the favourite. */
const ACTIONS: Action[] = ["fly", "hello", "spin", "garden", "fly", "breathe", "pause", "fly", "mission"];
const CALM_ACTIONS: Action[] = ["hello", "garden", "breathe", "pause", "mission"];

/**
 * The mascot, resting in the header of the home and garden screens, where it
 * covers nothing. A tap makes it fly around the screen, spin, hop or say a kind
 * word (never health advice). It respects "reduce motion" (no flight then) and
 * can be hidden in the settings. The header needs a zIndex, to fly over the page.
 */
export function MascotCompanion({ side }: { side: "start" | "end" }) {
  const { mascotVisible } = usePreferences();
  const { settings } = useCycle();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();

  const position = useState(() => new Animated.ValueXY({ x: 0, y: 0 }))[0];
  const bob = useState(() => new Animated.Value(0))[0];
  const flap = useState(() => new Animated.Value(1))[0];
  const facing = useState(() => new Animated.Value(1))[0];
  const spin = useState(() => new Animated.Value(0))[0];
  const hop = useState(() => new Animated.Value(0))[0];
  const breath = useState(() => new Animated.Value(1))[0];
  const [bubble, setBubble] = useState<{ text: string; target?: Href } | null>(null);
  const busy = useRef(false);
  const step = useRef(0);
  const bubbleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Gentle hovering while resting.
  useEffect(() => {
    if (reduceMotion) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: native,
          isInteraction: false,
        }),
        Animated.timing(bob, {
          toValue: 0,
          duration: 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: native,
          isInteraction: false,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [bob, reduceMotion]);

  useEffect(
    () => () => {
      if (bubbleTimer.current) clearTimeout(bubbleTimer.current);
    },
    [],
  );

  if (!mascotVisible) return null;
  // Flights use physical directions, which do not swap in Arabic.
  const atRight = (side === "end") !== IS_RTL;

  function say(text: string, target?: Href) {
    if (bubbleTimer.current) clearTimeout(bubbleTimer.current);
    setBubble({ text, target });
    bubbleTimer.current = setTimeout(() => setBubble(null), 4000);
  }

  function flapWhile(animation: Animated.CompositeAnimation, done: () => void) {
    const flapping = Animated.loop(
      Animated.sequence([
        Animated.timing(flap, { toValue: 0.72, duration: 110, useNativeDriver: native, isInteraction: false }),
        Animated.timing(flap, { toValue: 1, duration: 110, useNativeDriver: native, isInteraction: false }),
      ]),
    );
    flapping.start();
    animation.start(() => {
      flapping.stop();
      flap.setValue(1);
      done();
    });
  }

  function fly(done: () => void) {
    // Offsets from the resting place, at the top of the page: away from the edge, and down.
    const spanX = (width - WIDTH - 40) * (atRight ? -1 : 1);
    const spanY = height - insets.top - insets.bottom - HEIGHT - 170;
    const path = [
      { x: spanX * 0.85, y: spanY * 0.3 },
      { x: spanX * 0.45, y: spanY * 0.9 },
      { x: spanX * 0.08, y: spanY * 0.6 },
      { x: spanX * 0.6, y: spanY * 0.2 },
      { x: 0, y: 0 },
    ];
    let previous = { x: 0, y: 0 };
    const legs = path.map((point) => {
      const towardsLeft = point.x < previous.x;
      previous = point;
      return Animated.parallel([
        Animated.timing(facing, {
          toValue: towardsLeft ? -1 : 1,
          duration: 160,
          useNativeDriver: native,
          isInteraction: false,
        }),
        Animated.timing(position, {
          toValue: point,
          duration: 850,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: native,
          isInteraction: false,
        }),
      ]);
    });
    say(t("fly"));
    flapWhile(Animated.sequence(legs), () => {
      Animated.timing(facing, { toValue: 1, duration: 160, useNativeDriver: native, isInteraction: false }).start();
      done();
    });
  }

  function spinAround(done: () => void) {
    spin.setValue(0);
    flapWhile(
      Animated.parallel([
        Animated.timing(spin, {
          toValue: 1,
          duration: 900,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: native,
          isInteraction: false,
        }),
        Animated.sequence([
          Animated.timing(hop, {
            toValue: 1,
            duration: 300,
            easing: Easing.out(Easing.quad),
            useNativeDriver: native,
            isInteraction: false,
          }),
          Animated.timing(hop, {
            toValue: 0,
            duration: 600,
            easing: Easing.bounce,
            useNativeDriver: native,
            isInteraction: false,
          }),
        ]),
      ]),
      done,
    );
  }

  function hopTwice(done: () => void) {
    const up = Animated.timing(hop, {
      toValue: 1,
      duration: 220,
      easing: Easing.out(Easing.quad),
      useNativeDriver: native,
      isInteraction: false,
    });
    const down = Animated.timing(hop, {
      toValue: 0,
      duration: 260,
      easing: Easing.in(Easing.quad),
      useNativeDriver: native,
      isInteraction: false,
    });
    flapWhile(Animated.sequence([up, down, up, down]), done);
  }

  function breathe(done: () => void) {
    Animated.sequence([
      Animated.timing(breath, {
        toValue: 1.25,
        duration: 2000,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: native,
        isInteraction: false,
      }),
      Animated.timing(breath, {
        toValue: 1,
        duration: 2400,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: native,
        isInteraction: false,
      }),
    ]).start(done);
  }

  function onPress() {
    if (busy.current) return;
    const list = reduceMotion ? CALM_ACTIONS : ACTIONS;
    const action = list[step.current % list.length]!;
    step.current += 1;
    busy.current = true;
    const done = () => {
      busy.current = false;
    };
    const quiet = (finish: (callback: () => void) => void) => (reduceMotion ? done() : finish(done));
    switch (action) {
      case "fly":
        return fly(done);
      case "spin":
        return spinAround(done);
      case "hello":
        say(settings.firstName ? t("hello", { name: settings.firstName }) : t("helloAnon"));
        return quiet(hopTwice);
      case "garden":
        say(t("garden"), "/(tabs)/garden");
        return quiet(hopTwice);
      case "mission":
        say(t("mission"), "/missions" as Href);
        return quiet(hopTwice);
      case "breathe":
        say(t("breathe"));
        return quiet(breathe);
      case "pause":
        say(t("pause"));
        return quiet(spinAround);
    }
  }

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
  const lift = Animated.add(
    bob.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }),
    hop.interpolate({ inputRange: [0, 1], outputRange: [0, -16] }),
  );

  return (
    <View pointerEvents="box-none" style={styles.perch}>
      {bubble ? (
        <Pressable
          accessibilityRole={bubble.target ? "link" : "text"}
          onPress={() => {
            setBubble(null);
            if (bubble.target) router.push(bubble.target);
          }}
          style={[styles.bubble, atRight ? styles.bubbleAtRight : styles.bubbleAtLeft]}
        >
          <Text accessibilityLiveRegion="polite" style={styles.bubbleText}>
            {bubble.text}
          </Text>
        </Pressable>
      ) : null}
      <Animated.View
        style={[
          styles.mascot,
          {
            transform: [
              { translateX: position.x },
              { translateY: Animated.add(position.y, lift) },
              { rotate },
              { scale: breath },
              { scaleX: Animated.multiply(facing, flap) },
            ],
          },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("label")}
          accessibilityHint={t("hint")}
          onPress={onPress}
          hitSlop={8}
        >
          <Image source={MASCOT} style={styles.image} resizeMode="contain" />
        </Pressable>
      </Animated.View>
    </View>
  );
}

/**
 * Short intro at the first launch of the day: the mascot flies in and the lettering appears, then
 * everything fades. About 2 seconds, skipped with a tap, shortened with "reduce motion".
 */
export function MascotIntro({ onDone }: { onDone: () => void }) {
  const reduceMotion = useReduceMotion();
  const { height } = useWindowDimensions();
  const { resolvedTheme } = usePreferences();
  const fly = useState(() => new Animated.Value(0))[0];
  const flap = useState(() => new Animated.Value(1))[0];
  const lettering = useState(() => new Animated.Value(0))[0];
  const fade = useState(() => new Animated.Value(1))[0];
  const finished = useRef(false);
  // Starts once the mascot image is shown and the app has finished its first work, so no frame is lost.
  const [imageReady, setImageReady] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Never keep the app behind the intro: start anyway after a short wait.
    const fallback = setTimeout(() => setImageReady(true), 1200);
    return () => clearTimeout(fallback);
  }, []);

  useEffect(() => {
    if (!imageReady) return;
    // A short pause lets the first screen settle before the animation starts.
    const timer = setTimeout(() => requestAnimationFrame(() => setReady(true)), 150);
    return () => clearTimeout(timer);
  }, [imageReady]);

  useEffect(() => {
    if (!ready) return;
    const finish = () => {
      if (finished.current) return;
      finished.current = true;
      onDone();
    };
    const flapping = Animated.loop(
      Animated.sequence([
        Animated.timing(flap, { toValue: 0.7, duration: 120, useNativeDriver: native, isInteraction: false }),
        Animated.timing(flap, { toValue: 1, duration: 120, useNativeDriver: native, isInteraction: false }),
      ]),
    );
    if (!reduceMotion) flapping.start();
    const intro = Animated.sequence([
      Animated.timing(fly, {
        toValue: 1,
        duration: reduceMotion ? 0 : 900,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: native,
        isInteraction: false,
      }),
      Animated.timing(lettering, {
        toValue: 1,
        duration: reduceMotion ? 200 : 450,
        useNativeDriver: native,
        isInteraction: false,
      }),
      Animated.delay(reduceMotion ? 500 : 650),
      Animated.timing(fade, { toValue: 0, duration: 350, useNativeDriver: native, isInteraction: false }),
    ]);
    intro.start(() => {
      flapping.stop();
      finish();
    });
    return () => {
      intro.stop();
      flapping.stop();
    };
  }, [ready, fly, flap, lettering, fade, reduceMotion, onDone]);

  const translateY = fly.interpolate({ inputRange: [0, 1], outputRange: [height * 0.45, 0] });
  const translateX = fly.interpolate({ inputRange: [0, 0.5, 1], outputRange: [-90, 40, 0] });
  const rotate = fly.interpolate({ inputRange: [0, 1], outputRange: ["-18deg", "0deg"] });

  return (
    <Animated.View
      style={[styles.intro, { opacity: fade, backgroundColor: resolvedTheme === "dark" ? "#102526" : colors.cream }]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("skipIntro")}
        onPress={() => {
          if (finished.current) return;
          finished.current = true;
          onDone();
        }}
        style={styles.introPress}
      >
        <View style={styles.introDisc}>
          <Animated.Image
            source={MASCOT}
            onLoad={() => setImageReady(true)}
            resizeMode="contain"
            style={[styles.introMascot, { transform: [{ translateX }, { translateY }, { rotate }, { scaleX: flap }] }]}
          />
          <Animated.Image
            source={LETTERING}
            resizeMode="contain"
            style={[
              styles.introLogo,
              {
                opacity: lettering,
                transform: [{ translateY: lettering.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
              },
            ]}
          />
        </View>
      </Pressable>
    </Animated.View>
  );
}

/** The physical edges: a phone swaps left and right in Arabic, the web preview does not. */
const SWAPPED = IS_RTL && Platform.OS !== "web";
const LEFT = SWAPPED ? "right" : "left";
const RIGHT = SWAPPED ? "left" : "right";
const TOP_LEFT = SWAPPED ? "borderTopRightRadius" : "borderTopLeftRadius";
const TOP_RIGHT = SWAPPED ? "borderTopLeftRadius" : "borderTopRightRadius";

const styles = StyleSheet.create({
  perch: { width: WIDTH, height: HEIGHT, zIndex: 20 },
  mascot: { width: WIDTH, height: HEIGHT },
  image: { width: WIDTH, height: HEIGHT },
  bubble: {
    position: "absolute",
    top: HEIGHT + 8,
    width: 236,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: "#FFFBF7",
    borderWidth: 1,
    borderColor: "#F0CED5",
    shadowColor: "#153E3E",
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  bubbleAtLeft: { [LEFT]: 0, [TOP_LEFT]: 4 },
  bubbleAtRight: { [RIGHT]: 0, [TOP_RIGHT]: 4 },
  bubbleText: { color: "#56364D", fontSize: 14, lineHeight: 20, fontWeight: "700" },
  intro: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, zIndex: 100, overflow: "hidden" },
  introPress: { flex: 1, alignItems: "center", justifyContent: "center" },
  introDisc: {
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "#FFFBF7",
    alignItems: "center",
    justifyContent: "center",
    overflow: "visible",
  },
  // The mascot flies in and lands on the disc, then the lettering appears under it.
  introMascot: { width: 190, height: 147, marginTop: 6 },
  introLogo: { width: 170, height: 86, marginTop: 2 },
});
