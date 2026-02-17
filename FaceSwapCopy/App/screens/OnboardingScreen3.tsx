import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../lib/types';
import AnimatedButton from '../components/AnimatedButton';
import BackButton from '../components/BackButton';

type OnboardingScreen3NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'OnboardingScreen3'
>;

interface Props {
  navigation: OnboardingScreen3NavigationProp;
}

export default function OnboardingScreen3({ navigation }: Props) {
  const handleContinue = () => {
    navigation.navigate('OnboardingScreen4');
  };

  return (
    <View style={styles.container}>
      <BackButton onPress={() => navigation.goBack()} />
      
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Text style={styles.title}>3</Text>
        </View>

        <AnimatedButton
          text="Continue"
          onPress={handleContinue}
          style={styles.button}
          textStyle={styles.buttonText}
          animationType="scale"
        />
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
});

