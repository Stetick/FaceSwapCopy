# Face Swap App - Mobile App

A React Native Expo application for creating AI-powered face swap videos.

## Setup

### Prerequisites

- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (Mac only) or Android Emulator
- Supabase account

### Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:

Copy the Supabase URL and anon key from your Supabase dashboard into a `.env` file (create it if it doesn't exist):

```
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### Running the App

```bash
# Start the development server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android

# Run on Web
npm run web
```

## Project Structure

```
FaceSwapApp/
├── screens/           # App screens
│   ├── OnboardingScreen.tsx
│   ├── HomeScreen.tsx
│   ├── ChooseVideoScreen.tsx
│   ├── TrimVideoScreen.tsx
│   ├── ChooseFaceScreen.tsx
│   ├── ProcessingScreen.tsx
│   └── MyCreationsScreen.tsx
├── lib/
│   ├── supabase.ts   # Supabase client config
│   └── types.ts      # TypeScript types
└── App.tsx           # Main app entry with navigation

## Features

- **Onboarding**: 4-slide carousel with anonymous sign-in
- **Video Upload**: Pick videos from device gallery
- **Video Trimming**: Preview and trim videos (MVP: uploads full video)
- **Photo Upload**: Pick and crop photos with square aspect ratio
- **Processing**: Real-time job status updates via Supabase Realtime
- **Gallery**: View all completed face swap videos

## Backend Integration

The app connects to Supabase Edge Functions:

- `create-job`: Creates a new face swap job with credit deduction
- `job-complete-webhook`: Receives updates when AI processing is complete

## Important Notes for MVP

1. **Video Trimming**: Currently uploads the full video without actual trimming. FFmpeg integration for client-side trimming will be added in a future update.

2. **Storage**: All files are uploaded to a private Supabase Storage bucket. The backend generates temporary signed URLs for AI processing.

3. **Credits**: Users need credits to generate videos. For testing, manually add credits via the Supabase dashboard:
   - Go to Table Editor > `profiles`
   - Update the `credits` column for your test user

4. **Anonymous Auth**: Users are signed in anonymously on first launch. Email/social auth can be added later.

## Testing

1. Launch the app
2. Complete onboarding
3. Manually add test credits to your user profile in Supabase
4. Upload a video and photo
5. Generate a face swap
6. View results in "My Creations"

## Environment Setup

Make sure your Supabase project has:

- The `media_uploads` storage bucket set to **Private**
- Edge Functions deployed (`create-job`, `job-complete-webhook`)
- Database tables created (`profiles`, `products`, `jobs`)
- RLS policies configured correctly
- Realtime enabled for the `jobs` table

