import React, {useEffect, useState} from 'react';
import {StyleSheet, useWindowDimensions} from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  Defs,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';
import {BRAND_RED} from './RashoraLogo';
import {
  LOGO_VIEWBOX,
  MARK_BOX,
  O_PLAY,
  R_BODY,
  R_PLAY,
  WORD_BODY,
  WORD_START_X,
} from './rashoraPaths';

const INK = '#FAF7F5';
const SOFTEN = 2.4;
// Width of the R on the native splash (bootsplash_logo is drawn at 50% of its
// 288dp canvas). Starting the animation at exactly this size makes the hand-off
// from the system splash invisible.
const NATIVE_MARK_DP = 144;

// Timeline, in ms.
const IGNITE_AT = 250;
const REVEAL_AT = 650;
const REVEAL_FOR = 900;
const HOLD_UNTIL = 2250;
const FADE_FOR = 450;
const TOTAL = HOLD_UNTIL + FADE_FOR;

// Shown once per cold start, not on every re-render of the app root.
let alreadyPlayed = false;

const ease = Easing.bezier(0.22, 1, 0.36, 1);

/**
 * Full-screen launch animation. It begins on the same frame as the native
 * splash (the R, centred), lights the play button, then the R slides left and
 * shrinks while "ashora" wipes in beside it, and finally fades out. It sits
 * above the app while the app finishes starting underneath.
 */
const BrandSplash = () => {
  const [visible, setVisible] = useState(!alreadyPlayed);
  const reduceMotion = useReducedMotion();
  const {width: screenW, height: screenH} = useWindowDimensions();

  const lockW = Math.min(screenW * 0.74, 420);
  const unit = lockW / LOGO_VIEWBOX.width; // dp per artwork unit
  const lockH = LOGO_VIEWBOX.height * unit;
  const wordLeft = (WORD_START_X - LOGO_VIEWBOX.x) * unit;
  const wordWidth = lockW - wordLeft;
  // Offset of the R's centre from the lockup's centre (negative = left).
  const rCenterOffset =
    (MARK_BOX.x + MARK_BOX.width / 2 - LOGO_VIEWBOX.x) * unit - lockW / 2;
  const startScale = (NATIVE_MARK_DP / MARK_BOX.width) / unit;

  const ignite = useSharedValue(0);
  const reveal = useSharedValue(0);
  const glow = useSharedValue(0);
  const exit = useSharedValue(0);

  useEffect(() => {
    if (!visible) {
      return;
    }
    alreadyPlayed = true;
    if (reduceMotion) {
      ignite.value = 1;
      reveal.value = 1;
      const t = setTimeout(() => setVisible(false), 700);
      return () => clearTimeout(t);
    }
    ignite.value = withDelay(IGNITE_AT, withTiming(1, {duration: 350}));
    glow.value = withDelay(IGNITE_AT, withTiming(1, {duration: 900}));
    reveal.value = withDelay(
      REVEAL_AT,
      withTiming(1, {duration: REVEAL_FOR, easing: ease}),
    );
    exit.value = withDelay(HOLD_UNTIL, withTiming(1, {duration: FADE_FOR}));
    const t = setTimeout(() => setVisible(false), TOTAL + 50);
    return () => clearTimeout(t);
    // The shared values are stable refs; this effect must run exactly once.
  }, []);

  const rootStyle = useAnimatedStyle(() => ({opacity: 1 - exit.value}));

  const stageStyle = useAnimatedStyle(() => {
    const k = interpolate(reveal.value, [0, 1], [startScale, 1]);
    const tx = interpolate(reveal.value, [0, 1], [-startScale * rCenterOffset, 0]);
    return {transform: [{translateX: tx}, {scale: k}]};
  });

  const wordClipStyle = useAnimatedStyle(() => ({
    width: wordWidth * reveal.value,
    opacity: interpolate(reveal.value, [0, 0.25, 1], [0, 1, 1]),
  }));

  const wordInnerStyle = useAnimatedStyle(() => ({
    transform: [{translateX: interpolate(reveal.value, [0, 1], [-wordWidth * 0.35, 0])}],
  }));

  const playStyle = useAnimatedStyle(() => ({opacity: ignite.value}));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glow.value * 0.9,
    transform: [{scale: interpolate(glow.value, [0, 1], [0.7, 1])}],
  }));

  if (!visible) {
    return null;
  }

  const vb = `${LOGO_VIEWBOX.x} ${LOGO_VIEWBOX.y} ${LOGO_VIEWBOX.width} ${LOGO_VIEWBOX.height}`;
  const glowSize = Math.max(screenW, screenH) * 1.1;

  return (
    <Animated.View
      pointerEvents="auto"
      style={[styles.root, rootStyle]}
      accessibilityLabel="Rashora is starting">
      <Animated.View
        pointerEvents="none"
        style={[
          {
            height: glowSize,
            left: (screenW - glowSize) / 2,
            position: 'absolute',
            top: (screenH - glowSize) / 2,
            width: glowSize,
          },
          glowStyle,
        ]}>
        <Svg width={glowSize} height={glowSize}>
          <Defs>
            <RadialGradient id="splashGlow" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={BRAND_RED} stopOpacity="0.28" />
              <Stop offset="0.55" stopColor={BRAND_RED} stopOpacity="0.07" />
              <Stop offset="1" stopColor={BRAND_RED} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle
            cx={glowSize / 2}
            cy={glowSize / 2}
            r={glowSize / 2}
            fill="url(#splashGlow)"
          />
        </Svg>
      </Animated.View>

      <Animated.View style={[{width: lockW, height: lockH}, stageStyle]}>
        {/* The R: present from the first frame, like the native splash. */}
        <Svg
          width={lockW}
          height={lockH}
          viewBox={vb}
          style={StyleSheet.absoluteFill}>
          <Path
            d={R_BODY}
            fill={INK}
            stroke={INK}
            strokeWidth={SOFTEN}
            strokeLinejoin="round"
            fillRule="evenodd"
          />
        </Svg>
        <Animated.View style={[StyleSheet.absoluteFill, playStyle]}>
          <Svg width={lockW} height={lockH} viewBox={vb}>
            <Path d={R_PLAY} fill={BRAND_RED} />
          </Svg>
        </Animated.View>

        {/* "ashora" wipes out of the R's edge. */}
        <Animated.View
          style={[
            {
              height: lockH,
              left: wordLeft,
              overflow: 'hidden',
              position: 'absolute',
              top: 0,
            },
            wordClipStyle,
          ]}>
          <Animated.View
            style={[
              {height: lockH, left: 0, position: 'absolute', top: 0, width: wordWidth},
              wordInnerStyle,
            ]}>
            <Svg
              width={lockW}
              height={lockH}
              viewBox={vb}
              style={{left: -wordLeft, position: 'absolute', top: 0}}>
              <Path
                d={WORD_BODY}
                fill={INK}
                stroke={INK}
                strokeWidth={SOFTEN}
                strokeLinejoin="round"
                fillRule="evenodd"
              />
              <Path d={O_PLAY} fill={BRAND_RED} />
            </Svg>
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
};

export default React.memo(BrandSplash);

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    backgroundColor: '#000000',
    bottom: 0,
    elevation: 9999,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 9999,
  },
});
