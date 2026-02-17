import React from 'react';
import { StyleSheet, View, ImageBackground } from 'react-native';

interface BackgroundImageProps {
  source: any;
  overlayOpacity?: number;
}

export default function BackgroundImage({ 
  source, 
  overlayOpacity = 0.5 
}: BackgroundImageProps) {
  return (
    <>
      <ImageBackground
        source={source}
        style={styles.image}
        resizeMode="cover"
      />
      <View style={[styles.overlay, { opacity: overlayOpacity }]} />
    </>
  );
}

const styles = StyleSheet.create({
  image: {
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

