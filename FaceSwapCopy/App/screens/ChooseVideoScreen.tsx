import React from 'react';
import { View, Text, StyleSheet, Alert, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import AnimatedButton from '../components/AnimatedButton';
import BackButton from '../components/BackButton';
import ScreenWrapper from '../components/ScreenWrapper';
import { RootStackParamList } from '../lib/types';

interface Props {
  onBackPress?: () => void; // Callback for PagerView navigation
}

// Ensure you have added the image to assets/images/
const CORRECT_FACE_POSITIONING = require('../assets/images/CorrectFacePositioning.png');

export default function ChooseVideoScreen({ onBackPress }: Props) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  
  const handleChooseVideo = async () => {
    try {
      // Request permission to access media library
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'We need permission to access your camera roll to select a video.',
          [{ text: 'OK' }]
        );
        return;
      }

      // Open camera roll - videos only
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        allowsEditing: false,
        quality: 1,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedVideo = result.assets[0];
        console.log('✅ Video selected:', selectedVideo.uri);
        
        navigation.navigate('TrimVideo', { videoUri: selectedVideo.uri });
      } else {
        console.log('❌ Video selection cancelled');
      }
    } catch (error) {
      console.error('❌ Error picking video:', error);
      Alert.alert('Error', 'Failed to open camera roll. Please try again.');
    }
  };

  return (
    <ScreenWrapper>
      <BackButton onPress={onBackPress || (() => {})} />
      
      <View style={styles.content}>
        {/* Title Header */}
        <View style={styles.headerContainer}>
          <Text style={styles.title}>Choose Your Video</Text>
        </View>

        {/* 📷 Single Photo Container */}
        <View style={styles.imageContainer}>
          <Image
            source={CORRECT_FACE_POSITIONING}
            style={styles.image}
            resizeMode="contain"
          />
        </View>

        {/* Choose Video Button */}
        <AnimatedButton
          text="CHOOSE VIDEO"
          onPress={handleChooseVideo}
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
    paddingBottom: 20,
  },
  headerContainer: {
    alignItems: 'center',
    marginTop: 9,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    letterSpacing: 1,
  },
  imageContainer: {
    width: '100%',
    flex: 1, // Take up available space between header and button
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 20,
  },
  image: {
    width: '100%',
    height: '100%',
    maxHeight: 400, // Prevent it from getting too tall on large screens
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
