/**
 * Background Assets Registry
 * 
 * Each asset is exported individually for tree-shaking.
 * Import only what you need per screen.
 * 
 * Usage Examples:
 * - Single asset:    import { HOME_VIDEO } from '../constants/backgrounds';
 * - Multiple assets: import { HOME_VIDEO, PROFILE_IMAGE } from '../constants/backgrounds';
 * - Reuse assets:    Same import works across multiple screens
 */

// ========================================
// VIDEO BACKGROUNDS
// ========================================
// Add your video files to: FaceSwapApp/assets/videos/

export const HOME_VIDEO = require('../assets/videos/IanSolo.mp4');
export const HOME_VIDEO_2 = require('../assets/videos/HOME_VIDEO_2.mp4');

// Uncomment and add more videos as needed:
// export const ONBOARDING1_VIDEO = require('../assets/videos/onboarding1.mp4');
// export const ONBOARDING2_VIDEO = require('../assets/videos/onboarding2.mp4');
// export const ONBOARDING3_VIDEO = require('../assets/videos/onboarding3.mp4');
// export const RESULTS_VIDEO = require('../assets/videos/results.mp4');

// ========================================
// IMAGE BACKGROUNDS
// ========================================
// Add your image files to: FaceSwapApp/assets/images/

// Uncomment when you add image files:
// export const HOME_IMAGE = require('../assets/images/home-bg.jpg');
// export const SHARED_BACKGROUND = require('../assets/images/shared-bg.jpg');
// export const PROFILE_IMAGE = require('../assets/images/profile-bg.jpg');
// export const HERO_IMAGE = require('../assets/images/hero.jpg');

// ========================================
// REMOTE ASSETS (Alternative)
// ========================================
// For remote URLs instead of local files:
// export const REMOTE_VIDEO = { uri: 'https://example.com/video.mp4' };
// export const REMOTE_IMAGE = { uri: 'https://example.com/image.jpg' };

