import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, ActivityIndicator, TouchableOpacity, Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../lib/types';
import AnimatedButton from '../components/AnimatedButton';
import BackButton from '../components/BackButton';
import { signInAnonymously } from '../services/authService';
import { CONFIG } from '../constants/config';

type OnboardingScreen4NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'OnboardingScreen4'
>;

interface Props {
  navigation: OnboardingScreen4NavigationProp;
}

export default function OnboardingScreen4({ navigation }: Props) {
  const [loading, setLoading] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const handleContinue = async () => {
    // Check if terms are accepted
    if (!termsAccepted) {
      Alert.alert(
        'Terms Required',
        'Please accept our Terms of Service and Privacy Policy to continue.'
      );
      return;
    }

    try {
      setLoading(true);

      // Sign in anonymously - this triggers backend to create profile with 10 credits
      const { user, error } = await signInAnonymously();

      if (error) {
        throw error;
      }

      // 🔒 Mark onboarding as complete (locks user out of onboarding)
      await AsyncStorage.setItem('onboarding_complete', 'true');

      // Success! Navigate to MainApp (PagerView)
      console.log('✅ User authenticated:', user?.id);
      console.log('🔒 Onboarding marked complete - user cannot return to onboarding');
      navigation.navigate('MainApp');
    } catch (error) {
      console.error('❌ Authentication failed:', error);
      Alert.alert(
        'Authentication Error',
        'Failed to sign in. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <BackButton onPress={() => navigation.goBack()} />
      
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Text style={styles.title}>4</Text>
        </View>

        {/* Terms Acceptance */}
        <View style={styles.termsContainer}>
          <TouchableOpacity 
            style={styles.checkboxRow}
            onPress={() => setTermsAccepted(!termsAccepted)}
            activeOpacity={0.7}
          >
            <View style={[styles.checkbox, termsAccepted && styles.checkboxChecked]}>
              {termsAccepted && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={styles.termsText}>
              I agree to the{' '}
              <Text 
                style={styles.link}
                onPress={() => Linking.openURL(CONFIG.TERMS_OF_SERVICE_URL)}
              >
                Terms of Service
              </Text>
              {' '}and{' '}
              <Text 
                style={styles.link}
                onPress={() => Linking.openURL(CONFIG.PRIVACY_POLICY_URL)}
              >
                Privacy Policy
              </Text>
            </Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#0ea5e9" />
            <Text style={styles.loadingText}>Setting up your account...</Text>
          </View>
        ) : (
          <AnimatedButton
            text="Continue"
            onPress={handleContinue}
            style={styles.button}
            textStyle={styles.buttonText}
            animationType="scale"
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  content: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingBottom: 80,
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  button: {
    width: '100%',
    backgroundColor: '#0ea5e9',
    paddingVertical: 16,
    borderRadius: 25,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
  loadingContainer: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 24,
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 16,
    opacity: 0.8,
  },
  termsContainer: {
    width: '100%',
    marginBottom: 20,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#0ea5e9',
    borderRadius: 4,
    marginRight: 12,
    marginTop: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#0ea5e9',
  },
  checkmark: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  termsText: {
    flex: 1,
    color: '#9ca3af',
    fontSize: 14,
    lineHeight: 20,
  },
  link: {
    color: '#0ea5e9',
    textDecorationLine: 'underline',
  },
});

