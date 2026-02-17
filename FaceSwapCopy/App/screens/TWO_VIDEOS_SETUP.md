# Two Videos Side-by-Side Setup

**Date:** Completed  
**Status:** ✅ LIVE

---

## 🎬 **What Was Implemented:**

Two videos now play side-by-side on the HomeScreen:
- **Left video:** IanSolo.mp4 (original)
- **Right video:** HOME_VIDEO_2.mp4 (new)

---

## 📁 **Files Changed:**

### **1. constants/backgrounds.ts**
**Added line 19:**
```typescript
export const HOME_VIDEO_2 = require('../assets/videos/HOME_VIDEO_2.mp4');
```

### **2. screens/HomeScreen.tsx**

**Imported second video (line 7):**
```typescript
import { HOME_VIDEO, HOME_VIDEO_2 } from '../constants/backgrounds';
```

**Created video row container (lines 32-61):**
```typescript
<View style={styles.videoRow}>
  {/* First Video */}
  <View style={styles.videoContainer}>
    <Video source={HOME_VIDEO} {...} />
  </View>

  {/* Second Video */}
  <View style={styles.videoContainer}>
    <Video source={HOME_VIDEO_2} {...} />
  </View>
</View>
```

**Added videoRow style (lines 100-104):**
```typescript
videoRow: {
  flexDirection: 'row',      // Side by side
  justifyContent: 'center',  // Center them
  gap: 20,                   // Space between videos
},
```

---

## 🎨 **Layout:**

```
┌─────────────────────────────────────┐
│                                      │
│     "Face Swap Demo"                 │  ← Title
│                                      │
│    [Video 1]   [Video 2]             │  ← Two videos side by side
│      140px       140px               │    with 20px gap
│                                      │
│   [      START      ]                │  ← Button
│                                      │
└─────────────────────────────────────┘
```

---

## 🔧 **Customization Options:**

### **Change Video Size:**
```typescript
videoContainer: {
  width: 140,   // Make bigger: 160, smaller: 120
  height: 140,
},
```

### **Change Gap Between Videos:**
```typescript
videoRow: {
  gap: 20,  // Wider: 30, closer: 10
},
```

### **Add More Videos:**

Just duplicate the video block inside `videoRow`:

```typescript
<View style={styles.videoRow}>
  <View style={styles.videoContainer}>
    <Video source={HOME_VIDEO} {...} />
  </View>
  
  <View style={styles.videoContainer}>
    <Video source={HOME_VIDEO_2} {...} />
  </View>
  
  {/* Add third video */}
  <View style={styles.videoContainer}>
    <Video source={HOME_VIDEO_3} {...} />
  </View>
</View>
```

---

## 📱 **Testing:**

1. Save the file
2. App hot-reloads automatically
3. You'll see two videos playing side by side
4. Both loop independently
5. Both have the same overlay darkness

---

## 🎯 **To Add Another Video:**

1. Drop video file in `assets/videos/`
2. Register in `constants/backgrounds.ts`:
   ```typescript
   export const MY_VIDEO = require('../assets/videos/myvideo.mp4');
   ```
3. Import in HomeScreen.tsx:
   ```typescript
   import { HOME_VIDEO, HOME_VIDEO_2, MY_VIDEO } from '../constants/backgrounds';
   ```
4. Add another `<View style={styles.videoContainer}>` block in the row

---

## ✅ **Complete!**

Two videos are now playing side by side on your HomeScreen! 🎬

