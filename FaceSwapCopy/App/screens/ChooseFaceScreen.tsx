import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, Image, Alert, Platform } from 'react-native';
import BackButton from '../components/BackButton';
import AnimatedButton from '../components/AnimatedButton';
import ScreenWrapper from '../components/ScreenWrapper';
import { Video, ResizeMode, AVPlaybackStatus } from 'expo-av';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation, useRoute, RouteProp, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../lib/types';
import MuteButton from '../components/MuteButton';

import { uploadFile } from '../lib/uploadHelper';
import { createJobViaEdgeFunction } from '../services/apiService';
import { useUser } from '../contexts/UserContext'; 
import { signInAnonymously } from '../services/authService';
import { supabase } from '../lib/supabase'; // Import supabase here

type ChooseFaceRouteProp = RouteProp<RootStackParamList, 'ChooseFace'>;
type ChooseFaceNavigationProp = NativeStackNavigationProp<RootStackParamList, 'ChooseFace'>;

const { width } = Dimensions.get('window');
const PADDING = 20;

export default function ChooseFaceScreen() {
  const navigation = useNavigation<ChooseFaceNavigationProp>();
  const route = useRoute<ChooseFaceRouteProp>();
  const isFocused = useIsFocused();
  const { videoUri, startTime, endTime } = route.params;
  const { user } = useUser(); 
  
  const videoRef = useRef<Video>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(true); // Default to muted
  const [isLoading, setIsLoading] = useState(false);

  // DEBUG & AUTO-FIX: Check user status and force login if needed
  useEffect(() => {
    console.log("🔍 ChooseFaceScreen Mounted. User context:", user);
    
    const checkAndFixAuth = async () => {
       if (!user) {
          console.log("⚠️ No user in context! Attempting auto-fix login...");
          try {
             const { user: newUser, error } = await signInAnonymously();
             if (newUser) {
                console.log("✅ Auto-fix login successful:", newUser.id);
             } else {
                console.error("❌ Auto-fix login failed:", error);
             }
          } catch (e) {
             console.error("❌ Auto-fix exception:", e);
          }
       }
    };
    
    checkAndFixAuth();
  }, [user]);

  const handleSelectFace = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'We need access to your photos to select a face.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false, // Typically we want the full face, maybe cropping later
        quality: 1,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setSelectedImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to select image.');
    }
  };

  const handleNext = async () => {
    if (!selectedImage) {
      Alert.alert('No Face Selected', 'Please select a face photo to continue.');
      return;
    }

    // ⚡️ FIX: Get the freshest user session directly from Supabase
    // This bypasses any stale React state or Context delays
    const { data: { session } } = await supabase.auth.getSession();
    const currentUser = session?.user;

    if (!currentUser) {
      // Last ditch effort: Try to sign in again right now
      console.log("⚠️ No active session found. Attempting emergency sign-in...");
      const { user: newUser } = await signInAnonymously();
      if (!newUser) {
          Alert.alert('Authentication Error', 'Could not log you in. Please check internet connection.');
          return;
      }
      // If successful, proceed with newUser
      return processUpload(newUser);
    }

    // Proceed with existing user
    processUpload(currentUser);
  };

  const processUpload = async (currentUser: any) => {
    setIsLoading(true);
    try {
       console.log("🚀 Starting upload process for user:", currentUser.id);
       
       // 1. Upload Video
       const videoPath = await uploadFile(videoUri, currentUser.id, 'video');
       console.log("✅ Video uploaded:", videoPath);
       
       // 2. Upload Photo
       const photoPath = await uploadFile(selectedImage, currentUser.id, 'photo');
       console.log("✅ Photo uploaded:", photoPath);
       
       // 3. Create Job
       const jobId = await createJobViaEdgeFunction(videoPath, photoPath);
       console.log("✅ Job created:", jobId);
       
       if (jobId) {
         navigation.navigate('Processing', { jobId });
       } else {
         Alert.alert("Error", "Failed to start swap job. Please check your internet connection.");
       }
    } catch (e) {
       console.error("❌ Process failed:", e);
       Alert.alert("Error", "An error occurred while uploading. Please try again.");
    } finally {
       setIsLoading(false);
    }
  };

  // Handle video loop manually to respect trim boundaries if needed
  const handlePlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (status.isLoaded) {
      // Loop logic: if we pass endTime, go back to startTime
      if (status.positionMillis >= (endTime || 0) && (endTime || 0) > 0) {
        // Loop back to start time
        videoRef.current?.setPositionAsync(startTime || 0, { toleranceMillisBefore: 0, toleranceMillisAfter: 0 });
        if (!status.isPlaying) {
            videoRef.current?.playAsync();
        }
      } 
      // Handle natural end of file
      else if (status.didJustFinish) {
         videoRef.current?.setPositionAsync(startTime || 0, { toleranceMillisBefore: 0, toleranceMillisAfter: 0 });
         videoRef.current?.playAsync();
      }
    }
  };

  // Set initial position when video loads
  const handleLoad = () => {
    videoRef.current?.setPositionAsync(startTime || 0, { toleranceMillisBefore: 0, toleranceMillisAfter: 0 });
  };

  return (
    <ScreenWrapper>
      <BackButton onPress={() => navigation.goBack()} />
      
      <View style={styles.content}>
        {/* Header Title */}
        <View style={styles.headerRow}>
          <Text style={styles.title}>Choose Face</Text>
        </View>

        {/* Video Preview */}
        <View style={styles.mediaContainer}>
          <Video
            ref={videoRef}
            source={{ uri: videoUri }}
            style={styles.video}
            resizeMode={ResizeMode.CONTAIN}
            shouldPlay={isFocused} // Play when focused
            isLooping={false} // Manual loop for trim support
            // positionMillis removed to prevent restart on state change
            isMuted={isMuted}
            onPlaybackStatusUpdate={handlePlaybackStatusUpdate}
            onLoad={handleLoad}
          />
          
          {/* Overlay selected face if available */}
          {selectedImage && (
            <View style={styles.faceOverlay}>
               <Image source={{ uri: selectedImage }} style={styles.faceImage} />
            </View>
          )}
        </View>
        
        {/* Controls Area - Mimics Trimmer layout spacing */}
        <View style={styles.controlsArea}>
           <Text style={styles.instructions}>
              {selectedImage ? 'Face selected! Ready to swap.' : 'Select a photo with a clear face.'}
           </Text>

           {/* Mute Button aligned to right, same position as TrimVideoScreen */}
           <View style={styles.muteContainer}>
              <MuteButton 
                isMuted={isMuted} 
                onPress={() => setIsMuted(!isMuted)} 
              />
           </View>
        </View>

        <AnimatedButton
          text={isLoading ? "UPLOADING..." : (selectedImage ? "START SWAP" : "SELECT FACE")}
          onPress={isLoading ? () => {} : (selectedImage ? handleNext : handleSelectFace)}
          style={[styles.button, isLoading && { opacity: 0.7 }]}
          textStyle={styles.buttonText}
        />
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 16 : 20, // Adjusted top padding for alignment
    paddingBottom: 20, 
    paddingHorizontal: PADDING,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700',
  },
  mediaContainer: {
    width: '120%', 
    flex: 1, 
    backgroundColor: '#000',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 20, 
    position: 'relative',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  faceOverlay: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 100,
    height: 120,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#0ea5e9',
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  faceImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  instructions: {
    color: '#ccc',
    fontSize: 16,
    flex: 1, // Allow text to wrap if needed
    textAlign: 'center',
    marginRight: 1, // Roughly visually offsets the mute button width to center text relative to screen
  },
  controlsArea: {
    width: '100%',
    height: 60, // Reduced height since we are using row layout
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  muteContainer: {
    // Removed width: '100%'
    alignItems: 'flex-end',
  },
  button: {
    width: '100%',
    backgroundColor: '#0ea5e9',
    paddingVertical: 16,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 0, 
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
});
