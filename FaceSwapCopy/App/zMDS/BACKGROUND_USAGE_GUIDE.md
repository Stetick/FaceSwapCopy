# 🎨 Background System Usage Guide

## Overview

Modular, reusable background components for videos and images across all screens.

---

## 📁 Files Created

1. **`components/BackgroundVideo.tsx`** - Video background handler
2. **`components/BackgroundImage.tsx`** - Image background handler
3. **`constants/backgrounds.ts`** - Centralized source management

---

## 🎬 Using Video Backgrounds

### 1. Add Your Video File
Place video in: `FaceSwapApp/assets/videos/home-background.mp4`

### 2. Register in Constants
```typescript
// constants/backgrounds.ts
export const VIDEO_BACKGROUNDS = {
  home: require('../assets/videos/home-background.mp4'),
};
```

### 3. Use in Any Screen
```typescript
import BackgroundVideo from '../components/BackgroundVideo';
import { VIDEO_BACKGROUNDS } from '../constants/backgrounds';

export default function HomeScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <BackgroundVideo 
        source={VIDEO_BACKGROUNDS.home} 
        overlayOpacity={0.6}  // Optional: 0-1 (higher = darker)
      />
      
      {/* Your content here */}
      <View style={styles.content}>
        <Text>Content over video</Text>
      </View>
    </View>
  );
}
```

---

## 🖼️ Using Image Backgrounds

### 1. Add Your Image File
Place image in: `FaceSwapApp/assets/images/home-background.jpg`

### 2. Register in Constants
```typescript
// constants/backgrounds.ts
export const IMAGE_BACKGROUNDS = {
  home: require('../assets/images/home-background.jpg'),
};
```

### 3. Use in Any Screen
```typescript
import BackgroundImage from '../components/BackgroundImage';
import { IMAGE_BACKGROUNDS } from '../constants/backgrounds';

export default function OnboardingScreen1({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <BackgroundImage 
        source={IMAGE_BACKGROUNDS.onboarding} 
        overlayOpacity={0.5}
      />
      
      {/* Your content here */}
      <View style={styles.content}>
        <Text>Content over image</Text>
      </View>
    </View>
  );
}
```

---

## 🎯 Props Reference

### BackgroundVideo Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `source` | `any` | **required** | Video source from `VIDEO_BACKGROUNDS` |
| `overlayOpacity` | `number` | `0.5` | Dark overlay (0 = clear, 1 = black) |

### BackgroundImage Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `source` | `any` | **required** | Image source from `IMAGE_BACKGROUNDS` |
| `overlayOpacity` | `number` | `0.5` | Dark overlay (0 = clear, 1 = black) |

---

## 💡 Tips

### Video Performance
- **Keep short:** 3-10 second loops are ideal
- **Compress:** Use 720p or lower for backgrounds
- **Format:** `.mp4` works best on mobile
- **File size:** Under 5MB recommended

### Overlay Darkness
```typescript
overlayOpacity={0}    // No overlay (video at full brightness)
overlayOpacity={0.3}  // Light overlay
overlayOpacity={0.5}  // Medium overlay (default)
overlayOpacity={0.7}  // Dark overlay
overlayOpacity={1}    // Completely black (video hidden)
```

### No Background
Don't import anything - just rely on the screen's black background:
```typescript
export default function SomeScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      {/* No background component = solid black */}
    </View>
  );
}
```

---

## 🔄 Switching Between Video/Image

**Same screen, different background?** Just change 2 lines:

### From Video to Image:
```typescript
// Before:
import BackgroundVideo from '../components/BackgroundVideo';
import { VIDEO_BACKGROUNDS } from '../constants/backgrounds';
<BackgroundVideo source={VIDEO_BACKGROUNDS.home} />

// After:
import BackgroundImage from '../components/BackgroundImage';
import { IMAGE_BACKGROUNDS } from '../constants/backgrounds';
<BackgroundImage source={IMAGE_BACKGROUNDS.home} />
```

---

## 📂 Expected Folder Structure

```
FaceSwapApp/
├── components/
│   ├── BackgroundVideo.tsx
│   └── BackgroundImage.tsx
├── constants/
│   └── backgrounds.ts
├── assets/
│   ├── videos/
│   │   ├── home-background.mp4        ← Add your videos here
│   │   └── onboarding-background.mp4
│   └── images/
│       ├── home-background.jpg        ← Add your images here
│       └── onboarding-bg.jpg
└── screens/
    ├── HomeScreen.tsx
    └── OnboardingScreen1.tsx
```

---

## ✅ Benefits

✅ **2 lines per screen** - Import + component  
✅ **Centralized assets** - All sources in one file  
✅ **Easy swapping** - Change video/image without touching screen code  
✅ **Consistent overlay** - Same dark layer across all screens  
✅ **Performance** - Only imports what you need  
✅ **Type-safe** - Full TypeScript support  

---

## 🚀 Next Steps

1. Add your video/image files to `assets/videos/` or `assets/images/`
2. Register them in `constants/backgrounds.ts`
3. Import and use in any screen!

**Example on HomeScreen is already implemented!** Check `screens/HomeScreen.tsx` to see it in action.

