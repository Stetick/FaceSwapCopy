# Demo to Final Transition Guide

This document tracks the changes made to enable "Demo Mode" and lists the steps required to transition to a fully functional production app.

## 🚧 Demo Mode Changes (Current State)

### 1. `ChooseFaceScreen.tsx`
- **Change:** Bypassed actual file upload and API calls in `handleNext`.
- **Change:** Implemented direct navigation to `ProcessingScreen` with a fake `jobId`.
- **Reason:** To simulate the flow without requiring backend infrastructure or waiting for real processing during demos.

### 2. `ProcessingScreen.tsx`
- **Change:** Created a new screen that simulates a 4-stage processing delay (10 seconds total) using `setTimeout`.
- **Change:** Navigates to `ResultScreen` upon completion.
- **Reason:** To mimic the user experience of waiting for the server to process the video.

### 3. `ResultScreen.tsx`
- **Change:** Created a new screen that displays a hardcoded video URL (currently a placeholder).
- **Change:** "Save" and "Share" buttons are UI-only (show alerts instead of performing actions).
- **Reason:** To demonstrate the final success state and available actions.

---

## 🚀 Steps to Go Live (Production Transition)

When you are ready to connect the real backend, follow these steps:

### 1. Revert `ChooseFaceScreen.tsx`
- Uncomment the API call logic in `handleNext`.
- Ensure `uploadFile` is imported from `../lib/uploadHelper`.
- Ensure `createJobViaEdgeFunction` is imported from `../services/apiService`.
- The flow should be:
  1. Upload Video -> Get Storage Path
  2. Upload Photo -> Get Storage Path
  3. Call `createJobViaEdgeFunction` -> Get Job ID
  4. Navigate to `Processing` with real `jobId`.

### 2. Update `ProcessingScreen.tsx`
- Remove the `setTimeout` logic.
- Import `pollJobStatus` from `../services/apiService`.
- Implement a `useEffect` that polls the status every 3 seconds.
- **Logic:**
  - If `status === 'processing'`: Update UI text.
  - If `status === 'completed'`: Navigate to `Result` with `outputVideoUrl`.
  - If `status === 'failed'`: Navigate back or show error alert.

### 3. Update `ResultScreen.tsx`
- Accept `outputVideoUrl` via route params.
- Replace the hardcoded video source with `{ uri: route.params.outputVideoUrl }`.
- Implement real `MediaLibrary.saveToLibraryAsync` for the Save button.
- Implement real `Sharing.shareAsync` for the Share button.

### 4. Security & Privacy
- **App Store:** Ensure `NSPhotoLibraryUsageDescription` and other permission strings are user-friendly.
- **Backend:** Verify Supabase Row Level Security (RLS) policies are active for the `media_uploads` bucket.

