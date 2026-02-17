import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import ScreenWrapper from '../components/ScreenWrapper';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../lib/types';
import { pollJobStatus } from '../services/apiService';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

type ProcessingScreenRouteProp = RouteProp<RootStackParamList, 'Processing'>;
type ProcessingScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Processing'>;

export default function ProcessingScreen() {
  const navigation = useNavigation<ProcessingScreenNavigationProp>();
  const route = useRoute<ProcessingScreenRouteProp>();
  const { jobId } = route.params;
  const [statusText, setStatusText] = useState("Initializing job...");
  const pollInterval = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Initial status
    setStatusText("Uploading to processing server...");

    const checkStatus = async () => {
      console.log(`🔍 Polling job: ${jobId}`);
      const result = await pollJobStatus(jobId);

      if (!result) return; // Network error, just keep waiting

      switch (result.status) {
        case 'pending':
          setStatusText("Queued for processing...");
          break;
        case 'processing':
          setStatusText("AI is swapping faces...");
          break;
        case 'completed':
          if (result.outputVideoUrl) {
            clearInterval(pollInterval.current!);
            setStatusText("Finalizing...");
            navigation.replace('Result', { videoUri: result.outputVideoUrl });
          }
          break;
        case 'failed':
          clearInterval(pollInterval.current!);
          Alert.alert("Failed", result.errorMessage || "Processing failed");
          navigation.goBack();
          break;
      }
    };

    // Poll every 3 seconds
    pollInterval.current = setInterval(checkStatus, 3000);

    return () => {
      if (pollInterval.current) {
        clearInterval(pollInterval.current);
      }
    };
  }, [jobId, navigation]);

  return (
    <ScreenWrapper style={styles.container}>
      <View style={styles.content}>
        <ActivityIndicator size="large" color="#0ea5e9" style={styles.spinner} />
        <Text style={styles.title}>Processing Video</Text>
        <Text style={styles.status}>{statusText}</Text>
        <Text style={styles.subtext}>This may take up to a minute.</Text>
        <Text style={styles.subtext}>Please don't close the app.</Text>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    gap: 15,
  },
  spinner: {
    transform: [{ scale: 1.5 }],
    marginBottom: 20,
  },
  title: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  status: {
    color: '#0ea5e9', // Blue accent
    fontSize: 18,
    fontWeight: '500',
    textAlign: 'center',
  },
  subtext: {
    color: '#666',
    marginTop: 5,
  },
});
