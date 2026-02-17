import React, { useRef } from 'react';
import { StyleSheet } from 'react-native';
import PagerView from 'react-native-pager-view';
import HomeScreen from '../screens/HomeScreen';
import ChooseVideoScreen from '../screens/ChooseVideoScreen';

/**
 * PagerNavigator - Horizontal swipe navigation for main app screens
 * 
 * Benefits:
 * - Pre-mounts ChooseVideoScreen before user navigates to it
 * - Videos are already playing when user swipes/taps
 * - Eliminates the "pop-in" delay (0ms instant experience)
 * - Smooth horizontal swipe gestures
 */
export default function PagerNavigator() {
  const pagerRef = useRef<PagerView>(null);

  const navigateToPage = (pageIndex: number) => {
    pagerRef.current?.setPage(pageIndex);
  };

  return (
    <PagerView 
      ref={pagerRef} 
      initialPage={0}
      style={styles.pager}
      scrollEnabled={true}
    >
      {/* Page 0: Home Screen */}
      <HomeScreen 
        key="home"
        onStartPress={() => navigateToPage(1)} 
      />
      
      {/* Page 1: Choose Video Screen - Pre-mounted! */}
      <ChooseVideoScreen 
        key="choose"
        onBackPress={() => navigateToPage(0)}
      />
    </PagerView>
  );
}

const styles = StyleSheet.create({
  pager: {
    flex: 1,
  },
});

