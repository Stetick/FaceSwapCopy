import React, { useState, useRef, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, Platform } from 'react-native';
import { Video, ResizeMode, AVPlaybackStatus } from 'expo-av';
import { useRoute, useNavigation, RouteProp, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../lib/types';
import AnimatedButton from '../components/AnimatedButton';
import BackButton from '../components/BackButton';
import Trimmer from '../components/Trimmer';
import MuteButton from '../components/MuteButton';
import ScreenWrapper from '../components/ScreenWrapper';

type TrimVideoScreenRouteProp = RouteProp<RootStackParamList, 'TrimVideo'>;
type TrimVideoScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'TrimVideo'>;

const { width } = Dimensions.get('window');
const PADDING = 20;

export default function TrimVideoScreen() {
  const route = useRoute<TrimVideoScreenRouteProp>();
  const navigation = useNavigation<TrimVideoScreenNavigationProp>();
  const isFocused = useIsFocused(); // Track focus state
  const { videoUri } = route.params;

  const videoRef = useRef<Video>(null);
  const [duration, setDuration] = useState<number>(0);
  const [startTime, setStartTime] = useState(0);
  const [endTime, setEndTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [currentPosition, setCurrentPosition] = useState(0);

  const handleLoad = (status: AVPlaybackStatus) => {
    if (status.isLoaded) {
      setDuration(status.durationMillis || 0);
      setEndTime(status.durationMillis || 0);
    }
  };

  const handlePlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (status.isLoaded) {
      setCurrentPosition(status.positionMillis); // Sync seek line

      // Loop logic: if we pass endTime, go back to startTime
      // Add a small buffer (e.g. 100ms) to ensure we don't get stuck
      if (status.positionMillis >= endTime && endTime > 0 && duration > 0) {
        // Loop back to start time with precise seeking
        videoRef.current?.setPositionAsync(startTime, { toleranceMillisBefore: 0, toleranceMillisAfter: 0 });
        // Ensure it keeps playing
        if (!status.isPlaying) {
            videoRef.current?.playAsync();
        }
      } 
      // Handle case where video naturally ended (didFinish)
      else if (status.didJustFinish) {
         videoRef.current?.setPositionAsync(startTime, { toleranceMillisBefore: 0, toleranceMillisAfter: 0 });
         videoRef.current?.playAsync();
      }
    }
  };

  const handleTrimChange = useCallback((start: number, end: number) => {
    setStartTime(start);
    setEndTime(end);
  }, []);

  const handleSeek = useCallback((position: number) => {
    // When user drags seek line
    videoRef.current?.setPositionAsync(position, { toleranceMillisBefore: 0, toleranceMillisAfter: 0 });
    setCurrentPosition(position);
  }, []);

  // Seek when handle release (or use a separate prop on Trimmer if we added onTrimEnd)
  // For now, Trimmer calls onTrimChange on release (runOnJS in onEnd)
  // So we can seek here.
  useEffect(() => {
      if (videoRef.current) {
          videoRef.current.setPositionAsync(startTime, { toleranceMillisBefore: 0, toleranceMillisAfter: 0 });
      }
  }, [startTime]);

  const handleNext = () => {
    // Pause video before navigating to avoid audio leak
    videoRef.current?.pauseAsync();
    
    // Navigate to ChooseFace with trim params
    navigation.navigate('ChooseFace', { 
      videoUri,
      startTime,
      endTime
    });
  };

  return (
    <ScreenWrapper>
      <BackButton onPress={() => navigation.goBack()} />
      
      <View style={styles.content}>
        <Text style={styles.title}>Trim Video</Text>
        
        <View style={styles.videoContainer}>
          <Video
            ref={videoRef}
            source={{ uri: videoUri }}
            style={styles.video}
            resizeMode={ResizeMode.CONTAIN}
            useNativeControls={false}
            isLooping={false} // We handle looping manually
            shouldPlay={isFocused} // Only play when screen is focused
            isMuted={isMuted}
            onPlaybackStatusUpdate={handlePlaybackStatusUpdate}
            onLoad={handleLoad}
            progressUpdateIntervalMillis={50} // Smooth seek line updates
          />
        </View>

        {/* Trimmer UI */}
        {duration > 0 && (
          <View style={styles.trimmerContainer}>
             {/* Mute Button aligned to right */}
             <View style={styles.muteContainer}>
                <MuteButton 
                  isMuted={isMuted} 
                  onPress={() => setIsMuted(!isMuted)} 
                />
             </View>

             <View style={styles.timeLabels}>
                <Text style={styles.timeText}>{(startTime / 1000).toFixed(1)}s</Text>
                <Text style={styles.timeText}>{(endTime / 1000).toFixed(1)}s</Text>
             </View>
             
             <Trimmer 
                duration={duration} 
                width={width - PADDING * 2} 
                onTrimChange={handleTrimChange} 
                onSeek={handleSeek}
                currentPosition={currentPosition}
             />
             
             <Text style={styles.durationText}>
               Total Duration: {((endTime - startTime) / 1000).toFixed(1)}s
             </Text>
          </View>
        )}

        <AnimatedButton
          text="Use Video"
          onPress={handleNext}
          style={styles.button}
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
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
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
  trimmerContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 20,
  },
  muteContainer: {
    width: '100%',
    alignItems: 'flex-end',
    marginBottom: 10,
  },
  timeLabels: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  timeText: {
    color: '#ccc',
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
  durationText: {
    color: '#666',
    marginTop: 10,
    fontSize: 12,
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
