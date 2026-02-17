import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Video, ResizeMode } from 'expo-av';

interface BackgroundVideoProps {
  source: any;
  overlayOpacity?: number;
}

export default function BackgroundVideo({ 
  source, 
  overlayOpacity = 0.5 
}: BackgroundVideoProps) {
  return (
    <>
      <Video
        source={source}
        style={styles.video}
        resizeMode={ResizeMode.COVER}
        shouldPlay={true}
        isLooping={true}
        isMuted={true}
        rate={1.0}
      />
      <View style={[styles.overlay, { opacity: overlayOpacity }]} />
    </>
  );
}

const styles = StyleSheet.create({
  video: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000',
  },
});

