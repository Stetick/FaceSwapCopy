import React from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Props {
  onPress: () => void;
  color?: string;
  size?: number;
}

/**
 * BackButton - Simple back arrow for navigation
 * 
 * Usage:
 * <BackButton onPress={() => navigation.goBack()} />
 * <BackButton onPress={handleBack} color="#fff" size={28} />
 */
export default function BackButton({ onPress, color = '#fff', size = 24 }: Props) {
  const insets = useSafeAreaInsets();
  const topPosition = insets.top + 10; // Dynamic Island safe + small buffer

  return (
    <TouchableOpacity 
      style={[styles.container, { top: topPosition }]} 
      onPress={onPress}
      activeOpacity={0.7}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <View style={styles.iconContainer}>
        <Ionicons name="chevron-back" size={size} color={color} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 5,
    zIndex: 100,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
