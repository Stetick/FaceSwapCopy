import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  runOnJS,
} from 'react-native-reanimated';

interface TrimmerProps {
  duration: number;
  width: number;
  onTrimChange: (start: number, end: number) => void;
  onSeek?: (position: number) => void;
  currentPosition?: number;
}

const HANDLE_WIDTH = 20;
const TIMELINE_HEIGHT = 50;
const TOUCH_TARGET_WIDTH = 44;
const TOUCH_OFFSET = (TOUCH_TARGET_WIDTH - HANDLE_WIDTH) / 2;

export default function Trimmer({ 
  duration, 
  width, 
  onTrimChange,
  onSeek,
  currentPosition = 0
}: TrimmerProps) {
  // The area available for the video timeline (between the handles when fully expanded)
  const playableWidth = width - (HANDLE_WIDTH * 2);
  
  // Max position for the right handle (flush with right edge)
  const maxRightPos = width - HANDLE_WIDTH;

  // Handle positions
  // Left handle starts at 0
  const leftX = useSharedValue(0);
  // Right handle starts at the end of the playable area (flush right)
  const rightX = useSharedValue(maxRightPos);

  // Seek line position
  const seekX = useSharedValue(HANDLE_WIDTH);

  // Context for gestures
  const leftContext = useSharedValue(0);
  const rightContext = useSharedValue(maxRightPos);
  const seekContext = useSharedValue(0);

  // Sync seek line with external currentPosition
  useEffect(() => {
    if (duration > 0) {
      const ratio = currentPosition / duration;
      const pos = (ratio * playableWidth) + HANDLE_WIDTH;
      seekX.value = Math.max(HANDLE_WIDTH, Math.min(pos, maxRightPos));
    }
  }, [currentPosition, duration, playableWidth, maxRightPos]);

  // Reset handles when duration/width changes
  useEffect(() => {
    leftX.value = 0;
    rightX.value = maxRightPos;
  }, [duration, maxRightPos]);

  const updateTrim = () => {
    // Calculate time based on handle positions relative to playable width
    const startRatio = leftX.value / playableWidth;
    // Right handle value needs to be offset by one handle width to get the "inner" edge ratio
    const endRatio = (rightX.value - HANDLE_WIDTH) / playableWidth;
    
    const startTime = Math.max(0, startRatio * duration);
    const endTime = Math.min(duration, endRatio * duration);
    
    onTrimChange(startTime, endTime);
  };

  const reportSeek = (x: number) => {
    if (onSeek && duration > 0) {
      // Map x position back to time. x is absolute in container.
      // Remove left handle offset
      const effectiveX = x - HANDLE_WIDTH;
      const ratio = effectiveX / playableWidth;
      const position = ratio * duration;
      onSeek(Math.max(0, Math.min(position, duration)));
    }
  };

  // Left Handle Gesture
  const leftGesture = Gesture.Pan()
    .onStart(() => {
      leftContext.value = leftX.value;
    })
    .onUpdate((e) => {
      const newPos = leftContext.value + e.translationX;
      // Constrain between 0 and (Right Handle - Handle Width)
      leftX.value = Math.min(Math.max(newPos, 0), rightX.value - HANDLE_WIDTH);
    })
    .onEnd(() => {
      runOnJS(updateTrim)();
    });

  // Right Handle Gesture
  const rightGesture = Gesture.Pan()
    .onStart(() => {
      rightContext.value = rightX.value;
    })
    .onUpdate((e) => {
      const newPos = rightContext.value + e.translationX;
      // Constrain between (Left Handle + Handle Width) and Max Right Pos
      rightX.value = Math.max(Math.min(newPos, maxRightPos), leftX.value + HANDLE_WIDTH);
    })
    .onEnd(() => {
      runOnJS(updateTrim)();
    });

  // Seek Line Gesture
  const seekGesture = Gesture.Pan()
    .onStart(() => {
      seekContext.value = seekX.value;
    })
    .onUpdate((e) => {
      const newPos = seekContext.value + e.translationX;
      // Constrain seek within the playable area (between visual handles)
      seekX.value = Math.max(HANDLE_WIDTH, Math.min(newPos, maxRightPos));
      runOnJS(reportSeek)(seekX.value);
    });

  // Animated Styles
  const leftStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: leftX.value - TOUCH_OFFSET }],
  }));

  const rightStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: rightX.value - TOUCH_OFFSET }],
  }));

  const seekLineStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: seekX.value }],
  }));

  const overlayStyle = useAnimatedStyle(() => ({
    left: leftX.value + HANDLE_WIDTH,
    width: rightX.value - leftX.value - HANDLE_WIDTH,
  }));

  const leftMaskStyle = useAnimatedStyle(() => ({
    width: leftX.value,
  }));

  const rightMaskStyle = useAnimatedStyle(() => ({
    left: rightX.value + HANDLE_WIDTH,
    width: width - (rightX.value + HANDLE_WIDTH),
  }));

  return (
    <View style={[styles.container, { width }]}>
      {/* Timeline Track Background */}
      <View style={[styles.track, { left: HANDLE_WIDTH, width: playableWidth }]} />

      {/* Selected Area Highlight */}
      <Animated.View style={[styles.selectedArea, overlayStyle]} />

      {/* Dimmed Masks */}
      <Animated.View style={[styles.mask, styles.leftMask, leftMaskStyle]} />
      <Animated.View style={[styles.mask, styles.rightMask, rightMaskStyle]} />

      {/* Left Handle */}
      <GestureDetector gesture={leftGesture}>
        <Animated.View style={[styles.touchTarget, leftStyle]}>
          <View style={styles.visualHandle}>
            <View style={styles.handleBar} />
          </View>
        </Animated.View>
      </GestureDetector>

      {/* Right Handle */}
      <GestureDetector gesture={rightGesture}>
        <Animated.View style={[styles.touchTarget, rightStyle]}>
          <View style={[styles.visualHandle, styles.rightVisualHandleBase]}>
            <View style={styles.handleBar} />
          </View>
        </Animated.View>
      </GestureDetector>

      {/* Seek Line (Playhead) */}
      <GestureDetector gesture={seekGesture}>
        <Animated.View style={[styles.seekLineContainer, seekLineStyle]}>
          <View style={styles.seekLine} />
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: TIMELINE_HEIGHT,
    backgroundColor: '#333',
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  track: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    backgroundColor: '#333', // Or a different color to show the "timeline" area clearly?
  },
  selectedArea: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(14, 165, 233, 0.3)', // Blue tint
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: '#0ea5e9',
  },
  mask: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  leftMask: {
    left: 0,
  },
  rightMask: {
    // Right mask position handled by animated style
  },
  touchTarget: {
    position: 'absolute',
    width: TOUCH_TARGET_WIDTH,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20, // Above masks
  },
  visualHandle: {
    width: HANDLE_WIDTH,
    height: '100%',
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 4,
  },
  rightVisualHandleBase: {
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
  },
  handleBar: {
    width: 2,
    height: 20,
    backgroundColor: '#000',
    borderRadius: 1,
  },
  seekLineContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 20, // Hit slop for drag
    marginLeft: -10, // Center over position (20/2)
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 30, // Topmost
  },
  seekLine: {
    width: 2,
    height: '100%',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.5,
    shadowRadius: 2,
    elevation: 5,
  },
});
