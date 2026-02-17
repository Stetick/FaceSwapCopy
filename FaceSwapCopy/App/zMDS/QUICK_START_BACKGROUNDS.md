# 🚀 Quick Start: Adding Backgrounds

## ✅ System is Ready!

The background system is set up and ready to use. Here's how to add your first background:

---

## 📹 Adding a Video Background (3 Steps)

### Step 1: Add Video File
1. Get your `.mp4` video file
2. Place it in: `FaceSwapApp/assets/videos/home-background.mp4`

### Step 2: Register in Constants
The video is already registered! Check `constants/backgrounds.ts`:
```typescript
export const VIDEO_BACKGROUNDS = {
  home: require('../assets/videos/home-background.mp4'),
};
```

### Step 3: Uncomment in HomeScreen
Open `screens/HomeScreen.tsx` and uncomment these lines:

**Lines 5-6:** Uncomment imports
```typescript
import BackgroundVideo from '../components/BackgroundVideo';
import { VIDEO_BACKGROUNDS } from '../constants/backgrounds';
```

**Line 26:** Uncomment component
```typescript
<BackgroundVideo source={VIDEO_BACKGROUNDS.home} overlayOpacity={0.6} />
```

**Done!** Save and reload Expo. Your video will play as the background! 🎬

---

## 🖼️ Adding an Image Background (Same 3 Steps)

### Step 1: Add Image File
1. Get your `.jpg` or `.png` image
2. Place it in: `FaceSwapApp/assets/images/home-background.jpg`

### Step 2: Update Constants
Uncomment in `constants/backgrounds.ts`:
```typescript
export const IMAGE_BACKGROUNDS = {
  home: require('../assets/images/home-background.jpg'),
};
```

### Step 3: Use in Any Screen
```typescript
import BackgroundImage from '../components/BackgroundImage';
import { IMAGE_BACKGROUNDS } from '../constants/backgrounds';

// Inside your return statement:
<BackgroundImage source={IMAGE_BACKGROUNDS.home} overlayOpacity={0.5} />
```

---

## 🎨 Adjusting the Overlay

The dark overlay makes text readable. Adjust it:

```typescript
overlayOpacity={0}     // No overlay (full brightness)
overlayOpacity={0.3}   // Light overlay
overlayOpacity={0.5}   // Medium overlay
overlayOpacity={0.7}   // Dark overlay
overlayOpacity={1}     // Completely black
```

---

## 📂 Folder Structure (Created for You!)

```
FaceSwapApp/
├── components/
│   ├── BackgroundVideo.tsx     ✅ Created
│   └── BackgroundImage.tsx     ✅ Created
├── constants/
│   └── backgrounds.ts          ✅ Created
├── assets/
│   ├── videos/                 ✅ Created
│   │   └── README.md           ✅ Instructions inside
│   └── images/                 ✅ Created
│       └── README.md           ✅ Instructions inside
└── screens/
    └── HomeScreen.tsx          ✅ Example ready (commented out)
```

---

## 💡 Example Already in HomeScreen!

HomeScreen has a ready-to-use example. Just:
1. Add `home-background.mp4` to `assets/videos/`
2. Uncomment 3 lines in `HomeScreen.tsx`
3. Done! 🎉

---

## 📖 Full Documentation

See `BACKGROUND_USAGE_GUIDE.md` for complete reference with all options and examples.

