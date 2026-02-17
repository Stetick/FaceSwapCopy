import React from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface MuteButtonProps {
  isMuted: boolean;
  onPress: () => void;
  style?: ViewStyle;
  color?: string;
  size?: number;
}

export default function MuteButton({ 
  isMuted, 
  onPress, 
  style, 
  color = '#fff', 
  size = 24 
}: MuteButtonProps) {
  return (
    <TouchableOpacity 
      style={[styles.container, style]} 
      onPress={onPress} 
      hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
      activeOpacity={0.7}
    >
      <Ionicons 
        name={isMuted ? "volume-mute" : "volume-high"} 
        size={size} 
        color={color} 
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

