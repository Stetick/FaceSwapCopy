import React from 'react';
import { View, StyleSheet, ViewStyle, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ScreenWrapperProps {
  children: React.ReactNode;
  style?: ViewStyle;
  noPadding?: boolean; // If true, no safe area padding is applied (for immersive backgrounds)
  backgroundColor?: string;
}

export default function ScreenWrapper({ 
  children, 
  style, 
  noPadding = false,
  backgroundColor = '#000'
}: ScreenWrapperProps) {
  const insets = useSafeAreaInsets();

  const containerStyle = {
    flex: 1,
    backgroundColor,
    paddingTop: noPadding ? 0 : insets.top,
    paddingBottom: noPadding ? 0 : insets.bottom,
    paddingLeft: noPadding ? 0 : insets.left,
    paddingRight: noPadding ? 0 : insets.right,
  };

  return (
    <View style={[containerStyle, style]}>
      {/* 
         StatusBar placeholder for non-immersive screens 
         If we have padding, we might want to ensure the status bar doesn't overlap content 
         but usually padding handles it. 
      */}
      {children}
    </View>
  );
}

