import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, DevSettings } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RootStackParamList } from './lib/types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { UserProvider } from './contexts/UserContext';
import { CONFIG } from './constants/config';

// Screens
import OnboardingScreen1 from './screens/OnboardingScreen1';
import OnboardingScreen2 from './screens/OnboardingScreen2';
import OnboardingScreen3 from './screens/OnboardingScreen3';
import OnboardingScreen4 from './screens/OnboardingScreen4';
import PagerNavigator from './navigation/PagerNavigator';
import TrimVideoScreen from './screens/TrimVideoScreen';
import ChooseFaceScreen from './screens/ChooseFaceScreen';
import ProcessingScreen from './screens/ProcessingScreen';
import ResultScreen from './screens/ResultScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);

  useEffect(() => {
    checkOnboardingStatus();
    setupDevMenu();
  }, []);

  const checkOnboardingStatus = async () => {
    try {
      // 🔧 DEV MODE: Skip check if flag is enabled
      if (CONFIG.__DEV__?.SKIP_ONBOARDING_CHECK) {
        console.log('🔧 DEV MODE: Skipping onboarding check - always showing onboarding');
        setHasCompletedOnboarding(false);
        setIsLoading(false);
        return;
      }

      // 🚀 PRODUCTION: Check AsyncStorage
      const completed = await AsyncStorage.getItem('onboarding_complete');
      setHasCompletedOnboarding(completed === 'true');
      console.log('✅ Onboarding status:', completed === 'true' ? 'Completed' : 'Not completed');
    } catch (error) {
      console.error('❌ Error checking onboarding status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const setupDevMenu = () => {
    // 🔧 DEV ONLY: Shake gesture to toggle onboarding lock
    if (__DEV__) {
      DevSettings.addMenuItem('🔄 Reset Onboarding', async () => {
        await AsyncStorage.removeItem('onboarding_complete');
        console.log('✅ Onboarding reset - restart app to see onboarding again');
        DevSettings.reload();
      });
    }
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' }}>
        <ActivityIndicator size="large" color="#0ea5e9" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ErrorBoundary>
          <UserProvider>
            <NavigationContainer>
            <Stack.Navigator
              initialRouteName={hasCompletedOnboarding ? "MainApp" : "OnboardingScreen1"}
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: '#000' },
              }}
            >
              {/* Onboarding Flow - Stack Navigator */}
              <Stack.Screen 
                name="OnboardingScreen1" 
                component={OnboardingScreen1}
                options={{ gestureEnabled: false }} // Prevent swipe back on first screen
              />
              <Stack.Screen name="OnboardingScreen2" component={OnboardingScreen2} />
              <Stack.Screen name="OnboardingScreen3" component={OnboardingScreen3} />
              <Stack.Screen name="OnboardingScreen4" component={OnboardingScreen4} />
              
              {/* Main App - PagerView (pre-mounts screens for instant navigation) */}
              <Stack.Screen 
                name="MainApp" 
                component={PagerNavigator}
                options={{ gestureEnabled: false }} // Prevent swipe back to onboarding
              />
              
              {/* Feature Screens */}
              <Stack.Screen name="TrimVideo" component={TrimVideoScreen} />
              <Stack.Screen name="ChooseFace" component={ChooseFaceScreen} />
              <Stack.Screen name="Processing" component={ProcessingScreen} />
              <Stack.Screen name="Result" component={ResultScreen} />
            </Stack.Navigator>
            </NavigationContainer>
            <StatusBar style="light" />
          </UserProvider>
        </ErrorBoundary>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
