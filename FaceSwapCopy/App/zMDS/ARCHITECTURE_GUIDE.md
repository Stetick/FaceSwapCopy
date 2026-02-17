# Face Swap App - Architecture Guide

## 📁 Project Structure Overview

```
FaceSwap/                           ← ROOT PROJECT FOLDER
│
├── 🔧 BACKEND (Supabase Edge Functions)
│   └── supabase/
│       └── functions/              ← All backend code lives here
│           ├── _shared/            ← Shared utilities/libraries
│           │   └── ai_service.ts   ← AI provider logic (Replicate/Segmind)
│           │
│           ├── create-job/         ← Edge Function #1
│           │   ├── index.ts        ← Main logic: credit check, debit, job creation
│           │   └── deno.json       ← Deno config (backend runtime)
│           │
│           └── job-complete-webhook/  ← Edge Function #2
│               └── index.ts           ← Handles AI completion callbacks
│
└── 📱 FRONTEND (React Native Mobile App)
    └── FaceSwapApp/                ← All mobile app code lives here
        ├── screens/                ← UI screens (what users see)
        │   ├── OnboardingScreen.tsx
        │   ├── HomeScreen.tsx
        │   ├── ChooseVideoScreen.tsx
        │   ├── TrimVideoScreen.tsx
        │   ├── ChooseFaceScreen.tsx
        │   ├── ProcessingScreen.tsx
        │   └── MyCreationsScreen.tsx
        │
        ├── lib/                    ← Frontend utilities
        │   ├── supabase.ts         ← Supabase client (talks to backend)
        │   └── types.ts            ← TypeScript type definitions
        │
        ├── App.tsx                 ← Main app entry + navigation
        └── package.json            ← Frontend dependencies
```

---

## 🎯 Backend vs Frontend - Simple Explanation

### 🔧 BACKEND = The Brain (Server-side)
**Location**: `supabase/functions/`

**What it does**:
- Handles money (credits) 💰
- Talks to the database securely 🔒
- Manages user accounts 👤
- Processes face swap requests 🎬
- Talks to AI services (Replicate/Segmind) 🤖
- Receives notifications when AI finishes ✉️

**Why it's separate**: 
- Security! Users can't fake credits or access other users' data
- Uses admin powers (SERVICE_ROLE_KEY) that frontend can't have

**Runs on**: Supabase servers (Deno runtime)

---

### 📱 FRONTEND = The Face (Client-side)
**Location**: `FaceSwapApp/`

**What it does**:
- Shows pretty screens to users 🎨
- Lets users upload videos and photos 📸
- Displays results 🎥
- Talks to backend when it needs something 📡
- Shows loading spinners and error messages ⚠️

**Why it's separate**: 
- Runs on user's phone (iOS/Android) 📱
- Can't be trusted with sensitive operations
- Only shows what users are allowed to see

**Runs on**: User's mobile device (React Native/Expo)

---

## 🔄 How They Communicate

```
┌─────────────────────────────────────────────────────────────┐
│  USER'S PHONE (Frontend)                                    │
│  - User uploads video & photo                               │
│  - App uploads to Supabase Storage                          │
│  - App says: "Create face swap job"                         │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │ HTTPS Request (with JWT token)
                     ↓
┌─────────────────────────────────────────────────────────────┐
│  SUPABASE CLOUD (Backend)                                   │
│  supabase/functions/create-job/                             │
│  1. Check: Does user have credits? ✓                        │
│  2. Deduct credits from database                            │
│  3. Create job in database                                  │
│  4. Generate secure signed URLs                             │
│  5. Tell AI service to start working                        │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │ Webhook URL + Signed URLs
                     ↓
┌─────────────────────────────────────────────────────────────┐
│  AI SERVICE (Replicate/Segmind)                             │
│  - Downloads video & photo using signed URLs                │
│  - Processes face swap (takes 2-5 minutes)                  │
│  - When done, calls webhook                                 │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │ Webhook callback (with HMAC signature)
                     ↓
┌─────────────────────────────────────────────────────────────┐
│  SUPABASE CLOUD (Backend)                                   │
│  supabase/functions/job-complete-webhook/                   │
│  1. Verify signature (prevent fraud) ✓                      │
│  2. Update job status to "completed"                        │
│  3. Save output video URL                                   │
│  4. Database triggers Realtime event                        │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │ Realtime Database Event (WebSocket)
                     ↓
┌─────────────────────────────────────────────────────────────┐
│  USER'S PHONE (Frontend)                                    │
│  - Listening for updates...                                 │
│  - Job completed! 🎉                                        │
│  - Navigate to "My Creations" screen                        │
└─────────────────────────────────────────────────────────────┘
```

---

## 📂 Detailed Folder Breakdown

### 🔧 Backend Folders

#### `supabase/functions/_shared/`
**Purpose**: Code shared by multiple Edge Functions

**Contains**: `ai_service.ts` - Abstraction layer for AI providers

**Why?**: 
- Keeps code DRY (Don't Repeat Yourself)
- Easy to switch between Replicate and Segmind
- Both `create-job` and other functions can import this

**Analogy**: Like a toolbox that multiple workers share

---

#### `supabase/functions/create-job/`
**Purpose**: The "job creator" - starts new face swap jobs

**What it does**:
1. ✅ Authenticates the user
2. ✅ Checks credits
3. ✅ Deducts credits
4. ✅ Creates database record
5. ✅ Generates signed URLs
6. ✅ Calls AI service

**Security**: Uses `SERVICE_ROLE_KEY` (admin powers)

**Analogy**: Like a cashier - checks if you can pay, takes your money, processes your order

---

#### `supabase/functions/job-complete-webhook/`
**Purpose**: The "result receiver" - handles AI completion notifications

**What it does**:
1. ✅ Receives callback from AI service
2. ✅ Validates HMAC signature
3. ✅ Updates job status
4. ✅ Refunds credits if job failed

**Security**: HMAC SHA-256 signature validation prevents fraud

**Analogy**: Like a delivery notification - confirms your package arrived

---

### 📱 Frontend Folders

#### `FaceSwapApp/screens/`
**Purpose**: The actual app screens users see

| File | What User Sees | What It Does |
|------|----------------|--------------|
| `OnboardingScreen.tsx` | 4-slide intro | Signs user in anonymously |
| `HomeScreen.tsx` | Main menu | Navigation hub |
| `ChooseVideoScreen.tsx` | Upload video | Opens camera roll |
| `TrimVideoScreen.tsx` | Video player | Uploads video |
| `ChooseFaceScreen.tsx` | Upload photo + crop | Uploads photo, calls create-job |
| `ProcessingScreen.tsx` | Loading spinner | Listens for completion |
| `MyCreationsScreen.tsx` | Video gallery | Shows completed videos |

---

#### `FaceSwapApp/lib/`

**`supabase.ts`** - The "connector" to backend
- Creates connection to Supabase
- Every screen imports this to talk to backend

**`types.ts`** - Type definitions
- Defines data structures
- Helps TypeScript catch errors

---

#### `FaceSwapApp/App.tsx`
**Purpose**: The "main entrance"

**What it does**:
- Sets up navigation
- Checks if user completed onboarding
- Determines which screen to show first

**Analogy**: Like the lobby of a building

---

## 🎓 Key Concepts

### Why Two Separate Codebases?

**Different Runtimes**:
- Backend: Deno (server-side)
- Frontend: React Native (mobile)

**Security Separation**:
```
Without Backend (Insecure):
User's Phone → Database
❌ User could fake credits
❌ User could see other users' data

With Backend (Secure):
User's Phone → Backend → Database
✅ Backend verifies everything
✅ Backend enforces security
```

---

## 📊 Summary Table

| Aspect | Backend | Frontend |
|--------|---------|----------|
| **Location** | `supabase/functions/` | `FaceSwapApp/` |
| **Language** | TypeScript (Deno) | TypeScript (React Native) |
| **Runs On** | Supabase servers | User's phone |
| **Purpose** | Business logic | User interface |
| **Powers** | Admin (SERVICE_ROLE_KEY) | Limited (ANON_KEY) |
| **Deploy** | `supabase functions deploy` | App Store |

---

## 🎯 Quick Reference

- **Change UI** → Edit `FaceSwapApp/screens/`
- **Change business logic** → Edit `supabase/functions/`
- **Add new screen** → Create file in `FaceSwapApp/screens/`
- **Add backend endpoint** → Create folder in `supabase/functions/`
- **Change credit system** → Edit `supabase/functions/create-job/index.ts`

