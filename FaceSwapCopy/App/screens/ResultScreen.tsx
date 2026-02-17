import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform, ActivityIndicator } from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { downloadAsync, cacheDirectory } from 'expo-file-system/legacy';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from '../components/ScreenWrapper';
import BackButton from '../components/BackButton';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../lib/types';

type ResultScreenRouteProp = RouteProp<RootStackParamList, 'Result'>;

export default function ResultScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<ResultScreenRouteProp>();
  const { videoUri } = route.params || {}; // Fallback if tested directly
  
  // Use provided URI or fallback to demo if testing
  const videoSource = videoUri ? { uri: videoUri } : require('../assets/videos/cookiefinaldemo.mp4');

  const videoRef = useRef<Video>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  // Helper to download video to local cache
  const downloadToCache = async () => {
    if (!videoUri) return null;
    const filename = videoUri.split('/').pop() || 'swap_result.mp4';
    const fileUri = cacheDirectory + filename;
    const { uri } = await downloadAsync(videoUri, fileUri);
    return uri;
  };

  const handleSave = async () => {
    if (!videoUri) {
        Alert.alert("Demo Mode", "This is a local demo video (cannot save).");
        return;
    }

    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to save video.');
      return;
    }
    
    try {
      setIsSaving(true);
      const localUri = await downloadToCache();
      if (localUri) {
        await MediaLibrary.saveToLibraryAsync(localUri);
        Alert.alert('Success', 'Video saved to your gallery!');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to save video.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleShare = async () => {
    if (!videoUri) {
        Alert.alert("Demo Mode", "This is a local demo video (cannot share).");
        return;
    }

    if (!(await Sharing.isAvailableAsync())) {
      Alert.alert('Error', 'Sharing is not available on this device');
      return;
    }

    try {
        setIsSharing(true);
        const localUri = await downloadToCache();
        if (localUri) {
            await Sharing.shareAsync(localUri);
        }
    } catch (error) {
        console.error(error);
        Alert.alert('Error', 'Failed to share video.');
    } finally {
        setIsSharing(false);
    }
  };

  return (
    <ScreenWrapper>
      <BackButton onPress={() => navigation.navigate('MainApp')} />
      
      <View style={styles.content}>
        <Text style={styles.title}>Swap Complete!</Text>
        
        <View style={styles.videoContainer}>
          <Video
            ref={videoRef}
            source={videoSource}
            style={styles.video}
            resizeMode={ResizeMode.CONTAIN}
            shouldPlay
            isLooping
            useNativeControls={false}
            isMuted={false}
          />
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.button, styles.shareButton]} 
            onPress={handleShare}
            disabled={isSharing}
          >
            {isSharing ? <ActivityIndicator color="#fff" /> : <Ionicons name="share-social-outline" size={24} color="#fff" />}
            <Text style={styles.buttonText}>{isSharing ? "Sharing..." : "Share"}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.button, styles.saveButton]} 
            onPress={handleSave}
            disabled={isSaving}
          >
            {isSaving ? <ActivityIndicator color="#fff" /> : <Ionicons name="download-outline" size={24} color="#fff" />}
            <Text style={styles.buttonText}>{isSaving ? "Saving..." : "Save to Gallery"}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 16 : 10, 
    paddingHorizontal: 20,
    paddingBottom: 200,
    justifyContent: 'flex-start',
  },
  title: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 20,
  },
  videoContainer: {
    width: '120%', 
    flex: 1,      
    backgroundColor: '#000', 
    borderRadius: 12, 
    overflow: 'hidden',
    marginBottom: 20,
  },
  video: {
    width: '100%',
    height: '100%',
  },
  buttonContainer: {
    width: '100%',
    gap: 15,
    position: 'absolute', 
    bottom: 50, 
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 25,
    gap: 10,
  },
  saveButton: {
    backgroundColor: '#333', 
    borderWidth: 1,
    borderColor: '#555',
  },
  shareButton: { 
    backgroundColor: '#0ea5e9', 
    borderWidth: 0,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
