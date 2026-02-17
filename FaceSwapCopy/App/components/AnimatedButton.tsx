import React from 'react';
import { Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

interface AnimatedButtonProps {
  onPress: () => void;
  text: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
  animationType?: 'scale' | 'opacity' | 'both';
}

export default function AnimatedButton({
  onPress,
  text,
  style,
  textStyle,
  animationType = 'scale',
}: AnimatedButtonProps) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    const styles: any = {};

    if (animationType === 'scale' || animationType === 'both') {
      styles.transform = [{ scale: scale.value }];
    }

    if (animationType === 'opacity' || animationType === 'both') {
      styles.opacity = opacity.value;
    }

    return styles;
  });

  const tapGesture = Gesture.Tap()
    .onBegin(() => {
      // Animate on press down
      if (animationType === 'scale' || animationType === 'both') {
        scale.value = withSpring(0.95, {
          damping: 15,
          stiffness: 300,
        });
      }

      if (animationType === 'opacity' || animationType === 'both') {
        opacity.value = withTiming(0.7, { duration: 100 });
      }
    })
    .onFinalize(() => {
      // Animate back on release
      if (animationType === 'scale' || animationType === 'both') {
        scale.value = withSpring(1, {
          damping: 15,
          stiffness: 300,
        });
      }

      if (animationType === 'opacity' || animationType === 'both') {
        opacity.value = withTiming(1, { duration: 100 });
      }
    })
    .onEnd(() => {
      // Call the onPress handler on JS thread
      runOnJS(onPress)();
    });

  return (
    <GestureDetector gesture={tapGesture}>
      <Animated.View style={[styles.defaultButton, style, animatedStyle]}>
        <Text style={[styles.defaultText, textStyle]}>{text}</Text>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  defaultButton: {
    width: '100%',
    backgroundColor: '#0ea5e9',
    paddingVertical: 16,
    borderRadius: 25,
    alignItems: 'center',
  },
  defaultText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
});

