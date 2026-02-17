export const CONFIG = {
   // File limits
  MAX_VIDEO_SIZE_MB: 100,
  MAX_PHOTO_SIZE_MB: 10,
  MAX_VIDEO_DURATION_SECONDS: 60,
  
  // URLs (UPDATE THESE BEFORE APP STORE SUBMISSION)
  PRIVACY_POLICY_URL: 'https://yoursite.com/privacy',
  TERMS_OF_SERVICE_URL: 'https://yoursite.com/terms',
  SUPPORT_EMAIL: 'support@yourapp.com',
  
  // Content policy
  MIN_AGE: 13,
  
  // Processing
  POLLING_INTERVAL_MS: 3000,
  MAX_PROCESSING_TIME_MINUTES: 10,
  
  // Development flags (DELETE THIS SECTION BEFORE APP STORE SUBMISSION)
  __DEV__: {
    SKIP_ONBOARDING_CHECK: true, // Set false to test production behavior, or delete this entire section
  },
};

export const PRODUCT_IDS = {
  BASIC_FACESWAP: 'basic_faceswap',
};

