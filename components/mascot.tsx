import { router, type Href } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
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
import { mascotFlight } from "@/src/lib/mascot-flight";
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

/** Shares of the picture (480 × 370) where the left wing ends and the right wing starts. */
const LEFT_WING = 118 / 480;
const RIGHT_WING = 318 / 480;

/** The physical edges: a phone swaps left and right in Arabic, the web preview does not. */
const SWAPPED = IS_RTL && Platform.OS !== "web";
const LEFT = SWAPPED ? "right" : "left";
const RIGHT = SWAPPED ? "left" : "right";
const TOP_LEFT = SWAPPED ? "borderTopRightRadius" : "borderTopLeftRadius";
const TOP_RIGHT = SWAPPED ? "borderTopLeftRadius" : "borderTopRightRadius";

/**
 * The mascot with wings that beat on their own: the picture is shown in three
 * strips, and only the outer ones fold towards the body (`beat`: 0 open, 1 folded).
 */
function WingedMascot({ width, beat, onLoad }: { width: number; beat: Animated.Value; onLoad?: () => void }) {
  const height = (width * 370) / 480;
  const strip = (from: number, to: number, wing: -1 | 0 | 1) => {
    const size = (to - from) * width;
    const folded = 0.6;
    // Scaled around the edge touching the body, which therefore never moves.
    const fold = wing
      ? [
          {
            translateX: beat.interpolate({
              inputRange: [0, 1],
              outputRange: [0, ((-wing * size) / 2) * (1 - folded)],
            }),
          },
          { scaleX: beat.interpolate({ inputRange: [0, 1], outputRange: [1, folded] }) },
        ]
      : [];
    return (
      <Animated.View style={[styles.strip, { [LEFT]: from * width, width: size, height, transform: fold }]}>
        <Image
          source={MASCOT}
          onLoad={wing ? undefined : onLoad}
          resizeMode="stretch"
          style={[styles.stripImage, { [LEFT]: -from * width, width, height }]}
        />
      </Animated.View>
    );
  };
  return (
    <View style={{ width, height }}>
      {strip(0, LEFT_WING, -1)}
      {strip(RIGHT_WING, 1, 1)}
      {/* One point wider on each side, over the wings, so that no line shows between the strips. */}
      {strip(LEFT_WING - 1 / width, RIGHT_WING + 1 / width, 0)}
    </View>
  );
}

/** Slow, regular wing beats: `duration` is the time of one full beat. */
function wingBeats(beat: Animated.Value, duration: number, depth: number) {
  const half = (toValue: number) =>
    Animated.timing(beat, {
      toValue,
      duration: duration / 2,
      easing: Easing.inOut(Easing.sin),
      useNativeDriver: native,
      isInteraction: false,
    });
  return Animated.loop(Animated.sequence([half(depth), half(0)]));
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

  const flight = useState(() => new Animated.Value(0))[0];
  const bob = useState(() => new Animated.Value(0))[0];
  const beat = useState(() => new Animated.Value(0))[0];
  const spin = useState(() => new Animated.Value(0))[0];
  const hop = useState(() => new Animated.Value(0))[0];
  const breath = useState(() => new Animated.Value(1))[0];
  const [bubble, setBubble] = useState<{ text: string; target?: Href } | null>(null);
  const busy = useRef(false);
  const step = useRef(0);
  const wings = useRef<Animated.CompositeAnimation | null>(null);
  const bubbleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Gentle hovering while resting.
  useEffect(() => {
    if (reduceMotion) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, {
          toValue: 1,
          duration: 1900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: native,
          isInteraction: false,
        }),
        Animated.timing(bob, {
          toValue: 0,
          duration: 1900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: native,
          isInteraction: false,
        }),
      ]),
    );
    loop.start();
    // At rest, the wings open and close as those of a butterfly on a flower.
    wings.current = wingBeats(beat, 2600, 0.45);
    wings.current.start();
    return () => {
      loop.stop();
      wings.current?.stop();
    };
  }, [bob, beat, reduceMotion]);

  useEffect(
    () => () => {
      if (bubbleTimer.current) clearTimeout(bubbleTimer.current);
    },
    [],
  );

  // Flights use physical directions, which do not swap in Arabic.
  const atRight = (side === "end") !== IS_RTL;
  // From the header of the page: away from the edge, and down. Kept from one
  // render to the next, so that showing or hiding the bubble never disturbs a flight.
  const spanX = (width - WIDTH - 56) * (atRight ? -1 : 1);
  const spanY = height - insets.top - insets.bottom - HEIGHT - 170;
  const transform = useMemo(() => {
    const path = mascotFlight(spanX, spanY);
    const along = (outputRange: number[] | string[]) =>
      flight.interpolate({ inputRange: path.input, outputRange: outputRange as number[] });
    const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
    const lift = Animated.add(
      bob.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }),
      hop.interpolate({ inputRange: [0, 1], outputRange: [0, -16] }),
    );
    return [
      { translateX: along(path.x) },
      { translateY: Animated.add(along(path.y), lift) },
      { rotate: along(path.tilt) },
      { rotate },
      { scale: Animated.multiply(breath, along(path.scale)) },
    ];
  }, [spanX, spanY, flight, spin, bob, hop, breath]);

  if (!mascotVisible) return null;

  function say(text: string, target?: Href) {
    if (bubbleTimer.current) clearTimeout(bubbleTimer.current);
    setBubble({ text, target });
    bubbleTimer.current = setTimeout(() => setBubble(null), 4000);
  }

  /** Livelier wings during a movement, then back to rest. */
  function withWings(animation: Animated.CompositeAnimation, done: () => void) {
    const settle = (next: Animated.CompositeAnimation) => {
      wings.current?.stop();
      wings.current = next;
      Animated.timing(beat, { toValue: 0, duration: 160, useNativeDriver: native, isInteraction: false }).start(
        ({ finished }) => {
          if (finished && wings.current === next) next.start();
        },
      );
    };
    settle(wingBeats(beat, 620, 1));
    animation.start(() => {
      settle(wingBeats(beat, 2600, 0.45));
      done();
    });
  }

  function fly(done: () => void) {
    flight.setValue(0);
    say(t("fly"));
    withWings(
      Animated.timing(flight, {
        toValue: 1,
        duration: 7200,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: native,
        isInteraction: false,
      }),
      () => {
        flight.setValue(0);
        done();
      },
    );
  }

  const soft = (value: Animated.Value, toValue: number, duration: number) =>
    Animated.timing(value, {
      toValue,
      duration,
      easing: Easing.inOut(Easing.sin),
      useNativeDriver: native,
      isInteraction: false,
    });

  function spinAround(done: () => void) {
    spin.setValue(0);
    withWings(
      Animated.parallel([soft(spin, 1, 1700), Animated.sequence([soft(hop, 1, 850), soft(hop, 0, 850)])]),
      done,
    );
  }

  function hopTwice(done: () => void) {
    withWings(
      Animated.sequence([soft(hop, 1, 520), soft(hop, 0.25, 460), soft(hop, 0.8, 460), soft(hop, 0, 620)]),
      done,
    );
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
      <Animated.View style={[styles.mascot, { transform }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("label")}
          accessibilityHint={t("hint")}
          onPress={onPress}
          hitSlop={8}
        >
          <WingedMascot width={WIDTH} beat={beat} />
        </Pressable>
      </Animated.View>
    </View>
  );
}

/**
 * Short intro at the first launch of the day: the mascot flies in and the lettering appears, then
 * everything fades. About 3 seconds, skipped with a tap, shortened with "reduce motion".
 */
export function MascotIntro({ onDone }: { onDone: () => void }) {
  const reduceMotion = useReduceMotion();
  const { height } = useWindowDimensions();
  const { resolvedTheme } = usePreferences();
  const fly = useState(() => new Animated.Value(0))[0];
  const beat = useState(() => new Animated.Value(0))[0];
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
    const flapping = wingBeats(beat, 640, 1);
    if (!reduceMotion) flapping.start();
    const intro = Animated.sequence([
      Animated.timing(fly, {
        toValue: 1,
        duration: reduceMotion ? 0 : 1700,
        easing: Easing.inOut(Easing.sin),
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
  }, [ready, fly, beat, lettering, fade, reduceMotion, onDone]);

  // A single soft curve, rising from the left and settling on the disc.
  const steps = Array.from({ length: 31 }, (_, index) => index / 30);
  const glide = (outputRange: number[] | string[]) =>
    fly.interpolate({ inputRange: steps, outputRange: outputRange as number[] });
  const translateX = glide(steps.map((p) => -120 * (1 - p) ** 2 + 46 * Math.sin(Math.PI * p) * (1 - p * 0.4)));
  const translateY = glide(
    steps.map((p) => height * 0.45 * (1 - p) ** 1.6 + 10 * Math.sin(Math.PI * 4 * p) * Math.sin(Math.PI * p)),
  );
  const rotate = glide(steps.map((p) => `${(-12 * (1 - p) + 9 * Math.sin(Math.PI * p)).toFixed(2)}deg`));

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
          <Animated.View style={[styles.introMascot, { transform: [{ translateX }, { translateY }, { rotate }] }]}>
            <WingedMascot width={190} beat={beat} onLoad={() => setImageReady(true)} />
          </Animated.View>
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

const styles = StyleSheet.create({
  perch: { width: WIDTH, height: HEIGHT, zIndex: 20 },
  mascot: { width: WIDTH, height: HEIGHT },
  strip: { position: "absolute", top: 0, overflow: "hidden" },
  stripImage: { position: "absolute", top: 0 },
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
