# FaceSwap Mobile App - Developer Handoff Document

**Version:** 1.0.0  
**Date:** 2026  
**Tech Stack:** React Native Expo SDK 54, TypeScript, Supabase  
**Platform:** iOS & Android

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture & Tech Stack](#architecture--tech-stack)
3. [File Structure & Component Breakdown](#file-structure--component-breakdown)
4. [Security Analysis](#security-analysis)
5. [API Integration Points](#api-integration-points)
6. [Database Schema](#database-schema)
7. [Current Implementation Status](#current-implementation-status)
8. [Critical Implementation Details](#critical-implementation-details)
9. [Next Steps & Missing Features](#next-steps--missing-features)

---

## Project Overview

**FaceSwap** is a React Native mobile application that allows users to swap faces in videos using AI processing. The app uses anonymous authentication, a credit-based system, and integrates with external AI services (Replicate/Segmind) for face swap processing.

### Key Features
- ✅ 4-screen onboarding flow with terms acceptance
- ✅ Anonymous Supabase authentication
- ✅ Video selection and trimming UI
- ✅ Face photo selection
- ✅ Credit-based job creation system
- ✅ Job status polling
- ✅ Result video playback and sharing
- ⚠️ **AI processing integration (needs implementation)**

---

## Architecture & Tech Stack

### Frontend Stack
```
React Native 0.81.5
├── Expo SDK 54
├── TypeScript 5.9.2
├── React Navigation v7 (Stack + PagerView hybrid)
├── react-native-reanimated ~4.1.1 (animations)
├── react-native-gesture-handler ~2.28.0 (gestures)
├── react-native-pager-view 6.9.1 (horizontal swipe)
├── expo-av ^16.0.7 (video playback)
├── expo-image-picker ^17.0.8 (media selection)
└── expo-video-thumbnails (thumbnail generation)
```

### Backend Stack
```
Supabase
├── PostgreSQL Database
├── Supabase Auth (Anonymous)
├── Supabase Storage (media_uploads bucket)
├── Edge Functions (Deno runtime)
│   ├── create-job (job creation + credit deduction)
│   └── job-complete-webhook (AI callback handler)
└── Row Level Security (RLS) policies
```

### Navigation Architecture

**Hybrid Navigation System:**
- **Stack Navigator** (React Navigation): Onboarding screens + feature screens
- **PagerView** (react-native-pager-view): Main app screens (Home ↔ ChooseVideo)

**Why PagerView?** Pre-mounts screens to eliminate 500ms video "pop-in" delay. Videos are already playing when user navigates.

```
App.tsx (Root)
  └── Stack.Navigator
      ├── OnboardingScreen1-4 (Stack)
      ├── MainApp (PagerView container)
      │   ├── HomeScreen (Page 0)
      │   └── ChooseVideoScreen (Page 1)
      ├── TrimVideo (Stack)
      ├── ChooseFace (Stack)
      ├── Processing (Stack)
      └── Result (Stack)
```

---

## File Structure & Component Breakdown

### Root Files

#### `App.tsx`
**Purpose:** Application entry point with navigation setup and onboarding lock.

**Key Features:**
- Checks AsyncStorage for `onboarding_complete` flag
- Dynamic `initialRouteName` (onboarding vs MainApp)
- Dev menu item: "Reset Onboarding" (shake gesture)
- Wraps app in `ErrorBoundary`, `UserProvider`, `NavigationContainer`

**Critical Logic:**
```typescript
// Onboarding lock prevents users from returning to onboarding
const completed = await AsyncStorage.getItem('onboarding_complete');
initialRouteName={completed === 'true' ? "MainApp" : "OnboardingScreen1"}
```

---

### `/screens` - Screen Components

#### `OnboardingScreen1-4.tsx`
**Purpose:** 4-step onboarding flow introducing the app.

**Screen 4 (`OnboardingScreen4.tsx`) - Critical:**
- Terms & Privacy Policy acceptance checkbox
- Calls `signInAnonymously()` on continue
- Sets `onboarding_complete` flag in AsyncStorage
- Navigates to `MainApp` on success

**Security Note:** Onboarding completion is client-side only. Server doesn't enforce this.

---

#### `HomeScreen.tsx`
**Purpose:** Landing page with demo videos and "START" button.

**Features:**
- Two synchronized background videos (HOME_VIDEO, HOME_VIDEO_2)
- Uses `useVideoSync` hook to sync videos to 0ms
- Uses `useIsFocused` to pause when screen not visible (battery optimization)
- "START" button navigates to ChooseVideoScreen via PagerView

**Video Optimization:**
- Videos compressed to 0.07 MB each (99% reduction)
- Sync delay: 16ms (using `requestAnimationFrame`)

---

#### `ChooseVideoScreen.tsx`
**Purpose:** Video selection from camera roll.

**Flow:**
1. User taps "CHOOSE VIDEO"
2. Requests media library permission
3. Opens `expo-image-picker` (videos only)
4. Navigates to `TrimVideo` screen with `videoUri`

**Key Code:**
```typescript
const result = await ImagePicker.launchImageLibraryAsync({
  mediaTypes: ImagePicker.MediaTypeOptions.Videos,
  allowsEditing: false,
  quality: 1,
});
navigation.navigate('TrimVideo', { videoUri: selectedVideo.uri });
```

---

#### `TrimVideoScreen.tsx`
**Purpose:** Video trimming UI with interactive timeline.

**Features:**
- Video preview with manual loop (respects trim boundaries)
- `Trimmer` component (gesture-based start/end handles + seek line)
- Real-time trim preview
- "Use Video" button" navigates to `ChooseFace` with `startTime` and `endTime`

**Trimmer Component:**
- Uses `react-native-reanimated` for smooth 60fps animations
- Left/right handles constrain each other (can't cross)
- Seek line updates video position in real-time
- Visual feedback: dimmed masks, highlighted selected area

**Critical Logic:**
```typescript
// Loop video between startTime and endTime
if (status.positionMillis >= endTime) {
  videoRef.current?.setPositionAsync(startTime);
}
```

---

#### `ChooseFaceScreen.tsx`
**Purpose:** Face photo selection and job creation trigger.

**Flow:**
1. Displays trimmed video preview (loops between startTime/endTime)
2. User selects face photo from camera roll
3. On "START SWAP":
   - Uploads video to Supabase Storage
   - Uploads photo to Supabase Storage
   - Calls `createJobViaEdgeFunction()` (passes storage paths)
   - Navigates to `Processing` screen with `jobId`

**Security Features:**
- Auto-fix authentication (checks session, signs in if missing)
- Gets fresh session directly from Supabase (bypasses stale React state)
- Emergency sign-in fallback if session lost

**Upload Logic:**
```typescript
// lib/uploadHelper.ts handles file validation and upload
const videoPath = await uploadFile(videoUri, userId, 'video');
const photoPath = await uploadFile(selectedImage, userId, 'photo');
const jobId = await createJobViaEdgeFunction(videoPath, photoPath);
```

---

#### `ProcessingScreen.tsx`
**Purpose:** Job status polling and progress display.

**Features:**
- Polls job status every 3 seconds using `pollJobStatus()`
- Status messages: "Queued", "Processing", "Completed", "Failed"
- Auto-navigates to `Result` screen when `status === 'completed'`
- Shows error alert if `status === 'failed'`

**Polling Logic:**
```typescript
const result = await pollJobStatus(jobId);
switch (result.status) {
  case 'completed':
    navigation.replace('Result', { videoUri: result.outputVideoUrl });
    break;
  // ...
}
```

**Note:** Could be optimized with Supabase Realtime subscriptions (see `subscribeToJobUpdates` in `apiService.ts`).

---

#### `ResultScreen.tsx`
**Purpose:** Display final swapped video with save/share options.

**Features:**
- Video playback (looping)
- "Save to Gallery" button (uses `expo-media-library`)
- "Share" button (uses `expo-sharing`)
- Downloads video from Supabase Storage to local cache before saving/sharing

**Download Logic:**
```typescript
const localUri = await downloadAsync(videoUri, cacheDirectory + filename);
await MediaLibrary.saveToLibraryAsync(localUri);
```

---

### `/components` - Reusable Components

#### `AnimatedButton.tsx`
**Purpose:** Button with scale/fade animations using Reanimated.

**Props:**
- `text`: Button label
- `onPress`: Callback
- `animationType`: "scale" | "fade"
- `style`, `textStyle`: Custom styling

---

#### `BackButton.tsx`
**Purpose:** Chevron back arrow for navigation.

**Features:**
- Uses `navigation.goBack()` for Stack screens
- Accepts `onPress` callback for PagerView screens
- Consistent positioning across screens

---

#### `Trimmer.tsx` ⭐ **CRITICAL COMPONENT**
**Purpose:** Interactive video trimmer with gesture controls.

**Architecture:**
- Uses `react-native-reanimated` SharedValues for position tracking
- Three gestures: Left handle, Right handle, Seek line
- Visual elements: Timeline track, selected area highlight, dimmed masks

**Key Calculations:**
```typescript
// Convert handle positions to time
const startRatio = leftX.value / playableWidth;
const endRatio = (rightX.value - HANDLE_WIDTH) / playableWidth;
const startTime = startRatio * duration;
const endTime = endRatio * duration;
```

**Constraints:**
- Left handle: `0 <= x <= (rightX - HANDLE_WIDTH)`
- Right handle: `(leftX + HANDLE_WIDTH) <= x <= maxRightPos`
- Seek line: `HANDLE_WIDTH <= x <= maxRightPos`

---

#### `ScreenWrapper.tsx`
**Purpose:** Safe area insets wrapper for all screens.

**Features:**
- Uses `react-native-safe-area-context` for notch/status bar padding
- Optional `noPadding` prop for immersive backgrounds
- Consistent padding across iOS/Android

---

#### `ErrorBoundary.tsx`
**Purpose:** React error boundary with fallback UI.

**Features:**
- Catches React component errors
- Shows error message with "Try Again" button
- Logs errors to console

---

#### `MuteButton.tsx`
**Purpose:** Toggle video mute state.

**Features:**
- Ionicons volume icons
- Used in `TrimVideoScreen` and `ChooseFaceScreen`

---

### `/services` - Business Logic Layer

#### `authService.ts`
**Purpose:** Supabase authentication wrapper.

**Functions:**
- `signInAnonymously()`: Creates anonymous user session
- `getSession()`: Gets current session
- `onAuthStateChange()`: Listens for auth state changes
- `signOut()`: Signs out user
- `getCurrentUser()`: Gets current user object

**Security:** All functions use Supabase client from `lib/supabase.ts`.

---

#### `apiService.ts` ⭐ **SECURITY CRITICAL**
**Purpose:** API layer with read-only database access and Edge Function calls.

**Security Model:**
- ✅ **READ-ONLY** database queries (SELECT only)
- ✅ Edge Function invocations (server-side logic)
- ❌ **NO direct writes** to `jobs` or `profiles` tables
- ❌ **NO credit deduction** (handled by Edge Function)

**Functions:**

**`createJobViaEdgeFunction()`** - Job Creation
```typescript
// Calls Supabase Edge Function with JWT token
const { data, error } = await supabase.functions.invoke('create-job', {
  body: {
    product_id: 'face-swap-basic',
    input_video_url: videoPath,
    input_photo_url: photoPath,
  },
  headers: {
    Authorization: `Bearer ${session.access_token}`,
  },
});
```

**`getUserCredits()`** - Read Credits (READ-ONLY)
```typescript
// Only reads, never writes
const { data } = await supabase
  .from('profiles')
  .select('credits')
  .eq('id', userId)
  .single();
```

**`pollJobStatus()`** - Job Status Polling (READ-ONLY)
```typescript
// Polls job status for ProcessingScreen
const { data } = await supabase
  .from('jobs')
  .select('status, output_video_url, error_message')
  .eq('job_id', jobId)
  .single();
```

**`subscribeToJobUpdates()`** - Realtime Job Updates (READ-ONLY)
```typescript
// Supabase Realtime subscription (not currently used in ProcessingScreen)
const subscription = supabase
  .channel(`job:${jobId}`)
  .on('postgres_changes', { event: 'UPDATE', table: 'jobs' }, callback)
  .subscribe();
```

**Why This Architecture?**
- Prevents client-side credit manipulation
- All credit deductions happen server-side in Edge Function
- Database RLS policies enforce additional security

---

#### `storageService.ts`
**Purpose:** Supabase Storage file upload utilities.

**Functions:**
- `uploadVideo()`: Uploads video to `media_uploads` bucket
- `uploadPhoto()`: Uploads photo to `media_uploads` bucket
- `deleteFile()`: Deletes file from storage (optional cleanup)

**Path Structure:**
```
{user_id}/videos/{timestamp}.mp4
{user_id}/photos/{timestamp}.jpg
```

**Note:** `lib/uploadHelper.ts` is also used (similar functionality, different implementation).

---

### `/lib` - Core Utilities

#### `supabase.ts`
**Purpose:** Supabase client configuration.

**Configuration:**
```typescript
const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl;
const supabaseAnonKey = Constants.expoConfig?.extra?.supabaseAnonKey;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
  },
});
```

**Security:** Uses `anon` key (not `service_role`). RLS policies enforce access control.

---

#### `types.ts`
**Purpose:** TypeScript type definitions.

**Types:**
- `RootStackParamList`: Navigation route parameters
- `Job`: Database job record
- `Profile`: User profile with credits
- `ContentReport`: Content moderation reports

---

#### `uploadHelper.ts`
**Purpose:** File upload with validation.

**Features:**
- File size validation (MAX_VIDEO_SIZE_MB, MAX_PHOTO_SIZE_MB)
- Base64 encoding for upload
- Generates unique filenames with timestamps

**Note:** Duplicates functionality with `storageService.ts`. Consider consolidating.

---

### `/contexts` - React Context Providers

#### `UserContext.tsx`
**Purpose:** Global user state management.

**State:**
- `userId`: Current user ID (from Supabase session)
- `credits`: User's credit balance
- `isLoading`: Auth loading state
- `refreshCredits()`: Manually refresh credit balance

**Usage:**
```typescript
const { userId, credits, refreshCredits } = useUser();
```

**Lifecycle:**
1. On mount: Gets session, sets `userId`
2. On `userId` change: Fetches credits from database
3. Listens to auth state changes (updates `userId`)

**Security:** Credits are read-only from client. Updates happen server-side.

---

### `/navigation` - Navigation Setup

#### `PagerNavigator.tsx`
**Purpose:** Horizontal swipe navigation for main app.

**Features:**
- Pre-mounts both `HomeScreen` and `ChooseVideoScreen`
- Eliminates video "pop-in" delay (0ms instant navigation)
- Smooth horizontal swipe gestures

**Implementation:**
```typescript
<PagerView initialPage={0} scrollEnabled={true}>
  <HomeScreen onStartPress={() => navigateToPage(1)} />
  <ChooseVideoScreen onBackPress={() => navigateToPage(0)} />
</PagerView>
```

---

### `/hooks` - Custom React Hooks

#### `useVideoSync.ts`
**Purpose:** Synchronizes multiple videos to start position (0ms).

**Usage:**
```typescript
const video1Ref = useRef<Video>(null);
const video2Ref = useRef<Video>(null);
useVideoSync([video1Ref, video2Ref], 'HomeScreen');
```

**Optimization:** Uses `requestAnimationFrame` for minimal delay (16ms).

---

### `/constants` - Configuration

#### `config.ts`
**Purpose:** App-wide configuration constants.

**Settings:**
- File size limits (MAX_VIDEO_SIZE_MB, MAX_PHOTO_SIZE_MB)
- URLs (PRIVACY_POLICY_URL, TERMS_OF_SERVICE_URL, SUPPORT_EMAIL)
- Processing settings (POLLING_INTERVAL_MS, MAX_PROCESSING_TIME_MINUTES)
- **Dev flags** (DELETE BEFORE PRODUCTION):
  - `SKIP_ONBOARDING_CHECK`: Bypasses onboarding lock

---

#### `backgrounds.ts`
**Purpose:** Asset registry for videos/images.

**Usage:**
```typescript
import { HOME_VIDEO, HOME_VIDEO_2 } from '../constants/backgrounds';
```

---

## Security Analysis

### 🔒 Authentication Security

**Current Implementation:**
- ✅ Anonymous authentication via Supabase
- ✅ Session stored in AsyncStorage (persists across app restarts)
- ✅ JWT tokens used for Edge Function authentication
- ⚠️ **No email/password auth** (anonymous only)

**Security Concerns:**
1. **Anonymous users can't recover accounts** (if app data is cleared)
2. **No user verification** (anyone can create unlimited accounts)
3. **Session persistence** relies on device storage (can be cleared)

**Recommendations:**
- Consider adding email/password auth for account recovery
- Implement device fingerprinting to prevent account spam
- Add rate limiting on anonymous sign-ups

---

### 💰 Credit System Security

**Architecture:**
```
Client (React Native)
  ↓ (JWT token)
Edge Function: create-job
  ↓ (Service Role Key)
Database: deduct_credits RPC
  ↓ (Atomic transaction)
Profiles table: credits -= amount
```

**Security Layers:**

1. **Client-Side (READ-ONLY)**
   - ✅ `apiService.ts` only reads credits (never writes)
   - ✅ `UserContext` displays credits but can't modify
   - ✅ No direct database writes from client

2. **Edge Function (Server-Side)**
   - ✅ Uses `SERVICE_ROLE_KEY` (bypasses RLS)
   - ✅ Validates JWT token from client
   - ✅ Checks product cost before deduction
   - ✅ Uses atomic RPC function (`deduct_credits`)

3. **Database (RLS Policies)**
   - ✅ Users can only READ their own profile
   - ✅ Users CANNOT UPDATE credits (enforced by RLS)
   - ✅ Only `deduct_credits` RPC can modify credits (SECURITY DEFINER)

**Critical Security Function: `deduct_credits` RPC**

```sql
CREATE OR REPLACE FUNCTION deduct_credits(user_id UUID, amount INTEGER)
RETURNS JSONB AS $$
DECLARE
  current_credits INTEGER;
  result JSONB;
BEGIN
  -- Lock row for update (prevents race conditions)
  SELECT credits INTO current_credits
  FROM profiles
  WHERE id = user_id
  FOR UPDATE;
  
  -- Check sufficient credits
  IF current_credits < amount THEN
    RETURN jsonb_build_object('success', false, 'message', 'Insufficient credits');
  END IF;
  
  -- Atomic update
  UPDATE profiles
  SET credits = credits - amount
  WHERE id = user_id;
  
  RETURN jsonb_build_object('success', true, 'new_balance', current_credits - amount);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

**Security Features:**
- ✅ `FOR UPDATE` lock prevents double-spending
- ✅ `SECURITY DEFINER` allows bypassing RLS (only this function can modify credits)
- ✅ Atomic transaction (all-or-nothing)
- ✅ Returns success/failure status

**Edge Function Refund Logic:**
```typescript
// If job creation fails AFTER credit deduction, refund credits
const safeRefund = async () => {
  await adminClient.rpc('deduct_credits', { 
    user_id: user.id, 
    amount: -product.credit_cost // Negative = Refund
  });
};
```

**Potential Vulnerabilities:**
1. ⚠️ **Race Conditions:** Multiple simultaneous job creations could deduct credits twice (mitigated by `FOR UPDATE` lock)
2. ⚠️ **Refund Failures:** If refund fails after job creation error, user loses credits (logged as CRITICAL error)
3. ⚠️ **No Credit History:** Can't audit credit transactions (consider adding `credit_transactions` table)

**Recommendations:**
- Add `credit_transactions` table for audit trail
- Implement webhook retry logic for refund failures
- Add rate limiting on job creation (prevent spam)

---

### 📋 Job System Security

**Current Implementation:**
- ✅ Jobs created only via Edge Function (no client-side inserts)
- ✅ RLS policies: Users can only read their own jobs
- ✅ Job status updates handled by webhook (server-side)

**Database RLS Policies:**
```sql
-- Users can only read their own jobs
CREATE POLICY "Users can read own jobs"
ON jobs FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Users CANNOT insert jobs (handled by Edge Function)
-- No INSERT policy = blocked by default
```

**Security Concerns:**
1. ⚠️ **No job ownership validation in webhook:** Webhook should verify `job_id` belongs to requesting user
2. ⚠️ **No input validation:** Edge Function doesn't validate video/photo file types or sizes
3. ⚠️ **No rate limiting:** Users could spam job creation

**Recommendations:**
- Add file type validation in Edge Function
- Implement job creation rate limiting
- Add webhook signature verification (HMAC)

---

### 🔐 Storage Security

**Current Implementation:**
- ✅ Private bucket (`media_uploads`)
- ✅ RLS policies: Users can only upload to their own folder
- ✅ Path structure: `{user_id}/videos/{filename}`

**RLS Policies:**
```sql
-- Users can only upload to their own folder
CREATE POLICY "Users can upload to own folder"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'media_uploads' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Users can only read their own files
CREATE POLICY "Users can read own files"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'media_uploads' AND
  (storage.foldername(name))[1] = auth.uid()::text
);
```

**Security Features:**
- ✅ Path-based access control (user_id in path)
- ✅ Private bucket (not publicly accessible)
- ✅ Signed URLs for Edge Function access (temporary, 10-minute expiry)

**Potential Vulnerabilities:**
1. ⚠️ **Path Traversal:** If user_id contains `../`, could access other users' files (Supabase should sanitize, but verify)
2. ⚠️ **No file size limits in RLS:** Client-side validation can be bypassed (add server-side validation)

**Recommendations:**
- Add server-side file size validation in Edge Function
- Implement file type validation (video must be MP4, photo must be JPG/PNG)
- Add virus scanning for uploaded files

---

## API Integration Points

### 🎯 Where to Plug in Deepfake API

The deepfake processing is **NOT YET IMPLEMENTED**. Here's where to add it:

---

### **Location 1: Edge Function - `create-job`**

**File:** `supabase/functions/create-job/index.ts` (if exists) or create new Edge Function

**Current Flow:**
```typescript
// Step 1-6: Auth, credit check, job creation (already implemented)
// Step 7: Call AI service (NEEDS IMPLEMENTATION)
```

**What to Add:**

```typescript
// After job creation (line ~115 in create-job/index.ts)
const { data: job } = await adminClient.from('jobs').insert({...}).select().single();

// ========== ADD AI SERVICE CALL HERE ==========
try {
  // Generate signed URLs for video and photo (10-minute expiry)
  const videoUrl = await adminClient.storage
    .from('media_uploads')
    .createSignedUrl(input_video_url, 600); // 10 minutes
  
  const photoUrl = await adminClient.storage
    .from('media_uploads')
    .createSignedUrl(input_photo_url, 600);
  
  // Webhook URL for AI service to call when done
  const webhookUrl = `${SUPABASE_URL}/functions/v1/job-complete-webhook?job_id=${job.job_id}`;
  
  // ===== CALL YOUR AI SERVICE HERE =====
  // Option A: Replicate API
  const replicateResponse = await fetch('https://api.replicate.com/v1/predictions', {
    method: 'POST',
    headers: {
      'Authorization': `Token ${Deno.env.get('REPLICATE_API_TOKEN')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      version: 'your-model-version-id',
      input: {
        video_url: videoUrl.signedUrl,
        face_image_url: photoUrl.signedUrl,
        webhook: webhookUrl,
        webhook_events_filter: ['completed', 'failed'],
      },
    }),
  });
  
  const replicateData = await replicateResponse.json();
  
  // Option B: Segmind API (similar structure)
  // Option C: Custom AI service endpoint
  
  // Store external job ID for tracking
  await adminClient
    .from('jobs')
    .update({ external_job_id: replicateData.id, status: 'processing' })
    .eq('job_id', job.job_id);
    
} catch (aiError) {
  // If AI service call fails, refund credits
  await safeRefund();
  await adminClient
    .from('jobs')
    .update({ status: 'failed', error_message: aiError.message })
    .eq('job_id', job.job_id);
  
  return new Response(JSON.stringify({ error: 'AI service unavailable' }), { status: 503 });
}
```

**Required Environment Variables:**
```bash
# Add to Supabase Edge Function secrets
REPLICATE_API_TOKEN=your_token_here
# OR
SEGMIND_API_KEY=your_key_here
```

---

### **Location 2: Edge Function - `job-complete-webhook`**

**File:** `supabase/functions/job-complete-webhook/index.ts` (if exists) or create new

**Purpose:** Receives callback from AI service when processing completes.

**What to Implement:**

```typescript
Deno.serve(async (req) => {
  try {
    // Step 1: Verify webhook signature (HMAC) - PREVENT FRAUD
    const signature = req.headers.get('X-Webhook-Signature');
    const expectedSignature = await generateHMAC(JSON.stringify(await req.json()));
    if (signature !== expectedSignature) {
      return new Response(JSON.stringify({ error: 'Invalid signature' }), { status: 401 });
    }
    
    // Step 2: Parse webhook payload
    const { job_id, status, output_video_url, error_message } = await req.json();
    
    // Step 3: Get admin client
    const adminClient = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);
    
    // Step 4: Update job status
    if (status === 'completed' && output_video_url) {
      // Download output video from AI service
      const videoResponse = await fetch(output_video_url);
      const videoBlob = await videoResponse.blob();
      
      // Upload to Supabase Storage
      const storagePath = `${user_id}/outputs/${job_id}.mp4`;
      await adminClient.storage
        .from('media_uploads')
        .upload(storagePath, videoBlob, { contentType: 'video/mp4' });
      
      // Update job record
      await adminClient
        .from('jobs')
        .update({
          status: 'completed',
          output_video_url: storagePath,
          completed_at: new Date().toISOString(),
        })
        .eq('job_id', job_id);
    } else if (status === 'failed') {
      await adminClient
        .from('jobs')
        .update({
          status: 'failed',
          error_message: error_message || 'Processing failed',
        })
        .eq('job_id', job_id);
    }
    
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error('Webhook error:', error);
    return new Response(JSON.stringify({ error: 'Webhook processing failed' }), { status: 500 });
  }
});
```

**Webhook URL Format:**
```
https://{supabase-project}.supabase.co/functions/v1/job-complete-webhook?job_id={job_id}
```

**Security:**
- ✅ Verify HMAC signature (prevents fake webhooks)
- ✅ Validate `job_id` exists and belongs to valid user
- ✅ Handle both success and failure cases

---

### **Location 3: AI Service Selection**

**Recommended Services:**

1. **Replicate API** (Recommended)
   - Model: `lucataco/faceswap` or similar
   - Pricing: Pay-per-use
   - Webhook support: ✅
   - Documentation: https://replicate.com/docs

2. **Segmind API**
   - Face swap models available
   - Pricing: Credits-based
   - Webhook support: ✅
   - Documentation: https://www.segmind.com/docs

3. **Custom AI Service**
   - Self-hosted or third-party
   - Must support webhook callbacks
   - Must accept video/photo URLs

**Integration Checklist:**
- [ ] Get API key/token
- [ ] Test API with sample video/photo
- [ ] Implement webhook endpoint
- [ ] Add error handling and retries
- [ ] Test full flow: job creation → processing → webhook → result

---

## Database Schema

### Tables

#### `public.profiles`
```sql
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  credits INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Users can read their own profile
CREATE POLICY "Users can read own profile"
ON profiles FOR SELECT
TO authenticated
USING (id = auth.uid());

-- Users CANNOT update credits (enforced by RLS + no UPDATE policy)
-- Only deduct_credits RPC can modify credits
```

**Initial Credits:** Set via database trigger or Edge Function on user creation:
```sql
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, credits)
  VALUES (NEW.id, 10); -- Give 10 free credits
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

---

#### `public.products`
```sql
CREATE TABLE public.products (
  product_id TEXT PRIMARY KEY,
  credit_cost INTEGER NOT NULL,
  name TEXT,
  description TEXT
);

-- RLS Policies
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- All authenticated users can read products
CREATE POLICY "Users can read products"
ON products FOR SELECT
TO authenticated
USING (true);

-- Insert default product
INSERT INTO products (product_id, credit_cost, name)
VALUES ('face-swap-basic', 1, 'Basic Face Swap');
```

---

#### `public.jobs`
```sql
CREATE TABLE public.jobs (
  job_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id TEXT REFERENCES public.products(product_id),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  input_video_url TEXT NOT NULL,
  input_photo_url TEXT NOT NULL,
  output_video_url TEXT,
  external_job_id TEXT, -- AI service job ID (e.g., Replicate prediction ID)
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- RLS Policies
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;

-- Users can only read their own jobs
CREATE POLICY "Users can read own jobs"
ON jobs FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Users CANNOT insert jobs (handled by Edge Function)
-- No INSERT policy = blocked by default

-- Users CANNOT update jobs (handled by webhook)
-- No UPDATE policy = blocked by default
```

**Indexes:**
```sql
CREATE INDEX idx_jobs_user_id ON jobs(user_id);
CREATE INDEX idx_jobs_status ON jobs(status);
CREATE INDEX idx_jobs_created_at ON jobs(created_at DESC);
```

---

#### `public.content_reports`
```sql
CREATE TABLE public.content_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID REFERENCES public.jobs(job_id) ON DELETE CASCADE,
  reported_by UUID REFERENCES auth.users(id),
  reason TEXT NOT NULL,
  reported_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  reviewed BOOLEAN DEFAULT FALSE
);

-- RLS Policies
ALTER TABLE content_reports ENABLE ROW LEVEL SECURITY;

-- Users can report content
CREATE POLICY "Users can report content"
ON content_reports FOR INSERT
TO authenticated
WITH CHECK (reported_by = auth.uid());
```

---

### Functions

#### `deduct_credits` RPC
```sql
CREATE OR REPLACE FUNCTION deduct_credits(user_id UUID, amount INTEGER)
RETURNS JSONB AS $$
DECLARE
  current_credits INTEGER;
  result JSONB;
BEGIN
  -- Lock row for update (prevents race conditions)
  SELECT credits INTO current_credits
  FROM profiles
  WHERE id = user_id
  FOR UPDATE;
  
  -- Check sufficient credits
  IF current_credits < amount THEN
    RETURN jsonb_build_object('success', false, 'message', 'Insufficient credits');
  END IF;
  
  -- Atomic update
  UPDATE profiles
  SET credits = credits - amount
  WHERE id = user_id;
  
  RETURN jsonb_build_object('success', true, 'new_balance', current_credits - amount);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

**Security:** `SECURITY DEFINER` allows bypassing RLS (only this function can modify credits).

---

## Current Implementation Status

### ✅ Completed Features

1. **Onboarding Flow**
   - ✅ 4 onboarding screens
   - ✅ Terms & Privacy Policy acceptance
   - ✅ Anonymous authentication
   - ✅ Onboarding lock (AsyncStorage)

2. **Navigation**
   - ✅ Stack Navigator (onboarding + features)
   - ✅ PagerView (main app screens)
   - ✅ Back button navigation
   - ✅ Gesture prevention (can't swipe back to onboarding)

3. **Video Features**
   - ✅ Video selection from camera roll
   - ✅ Video trimming UI (Trimmer component)
   - ✅ Video playback with loop support
   - ✅ Video synchronization (multiple videos)
   - ✅ Battery optimization (pause when not focused)

4. **Face Selection**
   - ✅ Photo selection from camera roll
   - ✅ Face preview overlay
   - ✅ Video preview with trim boundaries

5. **Job System**
   - ✅ File upload to Supabase Storage
   - ✅ Job creation via Edge Function
   - ✅ Credit deduction (server-side)
   - ✅ Job status polling
   - ✅ Error handling

6. **Result Display**
   - ✅ Video playback
   - ✅ Save to gallery
   - ✅ Share functionality

7. **Security**
   - ✅ Anonymous authentication
   - ✅ Credit system (server-side deduction)
   - ✅ RLS policies (database security)
   - ✅ Storage access control

---

### ⚠️ Partially Implemented

1. **Processing Screen**
   - ✅ Polling implementation
   - ⚠️ Could use Realtime subscriptions (more efficient)

2. **Credit System**
   - ✅ Deduction logic
   - ⚠️ No credit history/audit trail
   - ⚠️ No credit purchase flow

---

### ❌ Missing Features

1. **AI Processing Integration**
   - ❌ Edge Function AI service call (Location 1)
   - ❌ Webhook handler (Location 2)
   - ❌ Error handling for AI failures
   - ❌ Retry logic for failed jobs

2. **Credit Management**
   - ❌ Credit purchase flow
   - ❌ Credit history/transactions table
   - ❌ Credit refund UI

3. **User Features**
   - ❌ My Creations screen (list completed jobs)
   - ❌ Job history
   - ❌ Delete jobs
   - ❌ Re-download results

4. **Content Moderation**
   - ❌ Content reporting UI
   - ❌ Admin review dashboard
   - ❌ Auto-moderation (NSFW detection)

5. **Production Readiness**
   - ❌ Remove dev flags (`CONFIG.__DEV__`)
   - ❌ Update URLs (privacy policy, terms, support)
   - ❌ Error tracking (Sentry/Crashlytics)
   - ❌ Analytics (Mixpanel/Amplitude)
   - ❌ App Store metadata

---

## Critical Implementation Details

### Video Playback Optimization

**Problem:** Videos had 500ms "pop-in" delay when navigating.

**Solution:** PagerView pre-mounts screens, videos start playing immediately.

**Key Code:**
```typescript
// PagerNavigator.tsx
<PagerView initialPage={0}>
  <HomeScreen /> {/* Pre-mounted */}
  <ChooseVideoScreen /> {/* Pre-mounted */}
</PagerView>
```

**Result:** 0ms instant navigation.

---

### Battery Drain Fix

**Problem:** Videos kept playing when navigating away.

**Solution:** `useIsFocused` hook controls playback.

**Key Code:**
```typescript
const isFocused = useIsFocused();
<Video shouldPlay={isFocused} />
```

**Result:** Videos only play when screen is visible.

---

### Credit Deduction Race Condition Prevention

**Problem:** Multiple simultaneous job creations could deduct credits twice.

**Solution:** `FOR UPDATE` lock in `deduct_credits` RPC.

**Key Code:**
```sql
SELECT credits INTO current_credits
FROM profiles
WHERE id = user_id
FOR UPDATE; -- Locks row until transaction completes
```

**Result:** Atomic credit deduction, no double-spending.

---

### Authentication Auto-Fix

**Problem:** User session could be lost between screens.

**Solution:** Auto-fix in `ChooseFaceScreen` checks session and signs in if missing.

**Key Code:**
```typescript
// ChooseFaceScreen.tsx
const { data: { session } } = await supabase.auth.getSession();
if (!session) {
  const { user } = await signInAnonymously();
}
```

**Result:** Seamless user experience, no auth errors.

---

## Next Steps & Missing Features

### Priority 1: AI Integration (CRITICAL)

1. **Create Edge Function: `create-job`**
   - Add AI service API call after job creation
   - Generate signed URLs for video/photo
   - Call Replicate/Segmind API
   - Store `external_job_id` in database

2. **Create Edge Function: `job-complete-webhook`**
   - Verify webhook signature (HMAC)
   - Download output video from AI service
   - Upload to Supabase Storage
   - Update job status to `completed`

3. **Test Full Flow**
   - Create job → AI processing → Webhook → Result display

---

### Priority 2: Production Readiness

1. **Remove Dev Flags**
   ```typescript
   // constants/config.ts
   // DELETE THIS ENTIRE SECTION:
   __DEV__: {
     SKIP_ONBOARDING_CHECK: true,
   },
   ```

2. **Update URLs**
   ```typescript
   // constants/config.ts
   PRIVACY_POLICY_URL: 'https://yoursite.com/privacy',
   TERMS_OF_SERVICE_URL: 'https://yoursite.com/terms',
   SUPPORT_EMAIL: 'support@yourapp.com',
   ```

3. **Add Error Tracking**
   - Install Sentry or Crashlytics
   - Wrap app in error boundary
   - Log critical errors

4. **Add Analytics**
   - Track screen views
   - Track job creation
   - Track errors

---

### Priority 3: User Features

1. **My Creations Screen**
   - List completed jobs
   - Replay videos
   - Delete jobs
   - Re-download results

2. **Credit Purchase Flow**
   - In-app purchases (iOS/Android)
   - Stripe integration (web)
   - Credit history

3. **Job History**
   - Show all jobs (pending, processing, completed, failed)
   - Retry failed jobs
   - Cancel pending jobs

---

### Priority 4: Security Hardening

1. **Rate Limiting**
   - Limit job creation (e.g., 10 jobs/hour)
   - Limit anonymous sign-ups (prevent spam)

2. **Input Validation**
   - Validate file types in Edge Function
   - Validate file sizes in Edge Function
   - Sanitize file paths

3. **Webhook Security**
   - Implement HMAC signature verification
   - Validate webhook payload
   - Add retry logic for failed webhooks

---

## Development Commands

```bash
# Start development server
cd FaceSwapApp
npx expo start --clear

# Reset onboarding (dev menu)
# Shake device → Dev Menu → "Reset Onboarding"

# Build for production
npx expo build:ios
npx expo build:android
```

---

## Environment Variables

**Required in `app.json`:**
```json
{
  "extra": {
    "supabaseUrl": "https://your-project.supabase.co",
    "supabaseAnonKey": "your-anon-key"
  }
}
```

**Required in Supabase Edge Functions:**
```bash
# Set via Supabase Dashboard → Edge Functions → Secrets
REPLICATE_API_TOKEN=your_token
# OR
SEGMIND_API_KEY=your_key
```

---

## Support & Documentation

- **Supabase Docs:** https://supabase.com/docs
- **Expo Docs:** https://docs.expo.dev
- **React Navigation:** https://reactnavigation.org
- **Replicate API:** https://replicate.com/docs

---

## Contact

For questions about this codebase, refer to:
- Code comments in source files
- This handoff document
- Supabase Edge Function logs (Dashboard → Edge Functions → Logs)

---

**End of Handoff Document**
