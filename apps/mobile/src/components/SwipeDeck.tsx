import React, { forwardRef, useEffect, useImperativeHandle } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { colors, radii } from '../theme/tokens';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_OUT_DISTANCE = SCREEN_WIDTH * 1.5;
const HORIZONTAL_SWIPE_THRESHOLD = SCREEN_WIDTH * 0.28;
const VERTICAL_SWIPE_THRESHOLD = -140; // swipe up = superlike

export type SwipeDeckAction = 'pass' | 'like' | 'superlike';

export interface SwipeDeckItem {
  id: string;
}

export interface SwipeDeckHandle {
  /** Triggers the same animation a drag would, for the action-bar buttons. */
  swipe: (action: SwipeDeckAction) => void;
}

interface SwipeDeckProps<T extends SwipeDeckItem> {
  cards: T[];
  renderCard: (item: T, position: 'top' | 'behind') => React.ReactNode;
  onSwiped: (item: T, action: SwipeDeckAction) => void;
  renderEmpty?: () => React.ReactNode;
}

function SwipeDeckInner<T extends SwipeDeckItem>(
  { cards, renderCard, onSwiped, renderEmpty }: SwipeDeckProps<T>,
  ref: React.Ref<SwipeDeckHandle>,
) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  const topCard = cards[0];
  const nextCard = cards[1];

  // A new top card means the previous one finished animating away —
  // snap the shared values back instantly so the new card starts centered.
  useEffect(() => {
    translateX.value = 0;
    translateY.value = 0;
  }, [topCard?.id, translateX, translateY]);

  const finishSwipe = (item: T, action: SwipeDeckAction) => {
    onSwiped(item, action);
  };

  const animateOut = (action: SwipeDeckAction) => {
    if (!topCard) return;
    const goingRight = action === 'like';
    const goingUp = action === 'superlike';
    if (goingUp) {
      translateY.value = withTiming(-SWIPE_OUT_DISTANCE, { duration: 280 }, () => {
        runOnJS(finishSwipe)(topCard, action);
      });
    } else {
      translateX.value = withTiming(
        action === 'pass' ? -SWIPE_OUT_DISTANCE : goingRight ? SWIPE_OUT_DISTANCE : -SWIPE_OUT_DISTANCE,
        { duration: 280 },
        () => {
          runOnJS(finishSwipe)(topCard, action);
        },
      );
    }
  };

  useImperativeHandle(ref, () => ({ swipe: animateOut }));

  const pan = Gesture.Pan()
    .onUpdate((e) => {
      translateX.value = e.translationX;
      translateY.value = e.translationY;
    })
    .onEnd((e) => {
      const wentRight = e.translationX > HORIZONTAL_SWIPE_THRESHOLD;
      const wentLeft = e.translationX < -HORIZONTAL_SWIPE_THRESHOLD;
      const wentUp = e.translationY < VERTICAL_SWIPE_THRESHOLD && Math.abs(e.translationX) < HORIZONTAL_SWIPE_THRESHOLD;

      if (wentUp) {
        translateY.value = withTiming(-SWIPE_OUT_DISTANCE, { duration: 220 }, () => {
          if (topCard) runOnJS(finishSwipe)(topCard, 'superlike');
        });
      } else if (wentRight) {
        translateX.value = withTiming(SWIPE_OUT_DISTANCE, { duration: 220 }, () => {
          if (topCard) runOnJS(finishSwipe)(topCard, 'like');
        });
      } else if (wentLeft) {
        translateX.value = withTiming(-SWIPE_OUT_DISTANCE, { duration: 220 }, () => {
          if (topCard) runOnJS(finishSwipe)(topCard, 'pass');
        });
      } else {
        translateX.value = withSpring(0, { damping: 16 });
        translateY.value = withSpring(0, { damping: 16 });
      }
    });

  const topCardStyle = useAnimatedStyle(() => {
    const rotate = interpolate(translateX.value, [-SCREEN_WIDTH, SCREEN_WIDTH], [-12, 12]);
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
      ],
    };
  });

  const likeStampStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, HORIZONTAL_SWIPE_THRESHOLD], [0, 1]),
  }));
  const passStampStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, -HORIZONTAL_SWIPE_THRESHOLD], [0, 1]),
  }));
  const superStampStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateY.value, [0, VERTICAL_SWIPE_THRESHOLD], [0, 1]),
  }));

  const behindCardStyle = useAnimatedStyle(() => {
    const progress = interpolate(
      Math.abs(translateX.value) + Math.abs(translateY.value),
      [0, SCREEN_WIDTH * 0.5],
      [0, 1],
      Extrapolation.CLAMP,
    );
    return {
      transform: [{ scale: 0.94 + 0.06 * progress }, { translateY: 14 - 14 * progress }],
      opacity: 0.6 + 0.4 * progress,
    };
  });

  if (!topCard) {
    return <View style={styles.fill}>{renderEmpty?.()}</View>;
  }

  return (
    <View style={styles.fill}>
      {nextCard && (
        <Animated.View style={[styles.cardAbsolute, behindCardStyle]} pointerEvents="none">
          {renderCard(nextCard, 'behind')}
        </Animated.View>
      )}
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.cardAbsolute, topCardStyle]}>
          {renderCard(topCard, 'top')}
          <Animated.View style={[styles.stamp, styles.likeStamp, likeStampStyle]} pointerEvents="none">
            <View style={[styles.stampBadge, { borderColor: colors.success }]}>
              <Animated.Text style={[styles.stampText, { color: colors.success }]}>LIKE</Animated.Text>
            </View>
          </Animated.View>
          <Animated.View style={[styles.stamp, styles.passStamp, passStampStyle]} pointerEvents="none">
            <View style={[styles.stampBadge, { borderColor: colors.danger }]}>
              <Animated.Text style={[styles.stampText, { color: colors.danger }]}>PASS</Animated.Text>
            </View>
          </Animated.View>
          <Animated.View style={[styles.stamp, styles.superStamp, superStampStyle]} pointerEvents="none">
            <View style={[styles.stampBadge, { borderColor: colors.saffron }]}>
              <Animated.Text style={[styles.stampText, { color: colors.saffron }]}>SUPER</Animated.Text>
            </View>
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

export const SwipeDeck = forwardRef(SwipeDeckInner) as <T extends SwipeDeckItem>(
  props: SwipeDeckProps<T> & { ref?: React.Ref<SwipeDeckHandle> },
) => React.ReactElement;

const styles = StyleSheet.create({
  fill: { flex: 1 },
  cardAbsolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  stamp: { position: 'absolute', top: 48 },
  likeStamp: { left: 24 },
  passStamp: { right: 24 },
  superStamp: { alignSelf: 'center', top: 24 },
  stampBadge: {
    borderWidth: 3,
    borderRadius: radii.sm,
    paddingHorizontal: 12,
    paddingVertical: 4,
    transform: [{ rotate: '-18deg' }],
  },
  stampText: { fontSize: 28, fontWeight: '800', letterSpacing: 2 },
});
