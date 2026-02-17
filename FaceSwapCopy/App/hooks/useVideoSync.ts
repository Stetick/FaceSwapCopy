import { useEffect } from 'react';
import { Video } from 'expo-av';

/**
 * Custom hook to synchronize multiple videos to start position (0ms)
 * 
 * @param videoRefs - Array of Video refs to synchronize
 * @param screenName - Optional screen name for logging (default: 'Screen')
 * 
 * @example
 * const video1Ref = useRef<Video>(null);
 * const video2Ref = useRef<Video>(null);
 * useVideoSync([video1Ref, video2Ref], 'HomeScreen');
 */
export function useVideoSync(
  videoRefs: React.RefObject<Video>[],
  screenName: string = 'Screen'
) {
  useEffect(() => {
    const syncVideoPositions = async () => {
      try {
        // Minimal delay - just wait for next frame
        await new Promise(resolve => requestAnimationFrame(resolve));
        
        // Check if all refs are available
        const allRefsReady = videoRefs.every(ref => ref.current !== null);
        
        if (!allRefsReady) {
          console.log('⏳ Video refs not ready yet, retrying...');
          setTimeout(syncVideoPositions, 50);
          return;
        }
        
        // Reset all videos to position 0 (start) for synchronization
        await Promise.all(
          videoRefs.map(ref => ref.current?.setPositionAsync(0))
        );
        
        console.log(`✅ ${screenName}: Videos synced to start position`);
      } catch (error) {
        console.error('❌ Error syncing videos:', error);
      }
    };

    syncVideoPositions();
  }, [videoRefs, screenName]);
}

