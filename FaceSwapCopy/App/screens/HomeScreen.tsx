import React, { useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { Video, ResizeMode } from 'expo-av';
import AnimatedButton from '../components/AnimatedButton';
import ScreenWrapper from '../components/ScreenWrapper';
import { HOME_VIDEO, HOME_VIDEO_2 } from '../constants/backgrounds';
import { useVideoSync } from '../hooks/useVideoSync';

interface Props {
  onStartPress?: () => void; // Callback for PagerView navigation
}

export default function HomeScreen({ onStartPress }: Props) {
  // Track if this screen is focused (handles both PagerView and Stack navigation)
  const isFocused = useIsFocused();
  
  // Refs to control both videos
  const video1Ref = useRef<Video>(null);
  const video2Ref = useRef<Video>(null);

  // Synchronize video position to start (0ms) - shouldPlay prop handles playback
  useVideoSync([video1Ref, video2Ref], 'HomeScreen');

  const handleStart = () => {
    if (onStartPress) {
      onStartPress(); // Use callback for PagerView
    }
  };

  return (
    <ScreenWrapper>
      <View style={styles.content}>
        {/* Title Header */}
        <View style={styles.headerContainer}>
          <Text style={styles.title}>Face Swap Demo</Text>
        </View>

        {/* 🎥 Video Row Container */}
        <View style={styles.videoRow}>
          {/* First Video */}
          <View style={styles.videoContainer}>
            <Video
              ref={video1Ref}
              source={HOME_VIDEO}
              style={styles.video}
              resizeMode={ResizeMode.COVER}
              shouldPlay={isFocused}
              isLooping={true}
              isMuted={true}
              rate={1.0}
              progressUpdateIntervalMillis={500}
            />
            <View style={styles.videoOverlay} />
          </View>

          {/* Second Video */}
          <View style={styles.videoContainer}>
            <Video
              ref={video2Ref}
              source={HOME_VIDEO_2}
              style={styles.video}
              resizeMode={ResizeMode.COVER}
              shouldPlay={isFocused}
              isLooping={true}
              isMuted={true}
              rate={1.0}
              progressUpdateIntervalMillis={500}
            />
            <View style={styles.videoOverlay} />
          </View>
        </View>

        {/* START Button */}
        <AnimatedButton
          text="START"
          onPress={handleStart}
          style={styles.button}
          textStyle={styles.buttonText}
          animationType="scale"
        />
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingBottom: 20, // Reduced from 80 since wrapper handles bottom inset
  },
  headerContainer: {
    alignItems: 'center',
    marginTop: 25,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    letterSpacing: 1,
  },
  videoRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    width: '100%',
  },
  videoContainer: {
    width: '45%',        // Responsive width
    aspectRatio: 1,      // Maintain square aspect ratio
    borderRadius: 20,
    overflow: 'hidden',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  videoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000',
    opacity: 0.3,
  },
  button: {
    width: '100%',
    backgroundColor: '#0ea5e9',
    paddingVertical: 16,
    borderRadius: 25,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
});
