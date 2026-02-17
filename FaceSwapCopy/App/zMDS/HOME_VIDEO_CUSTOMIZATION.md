# HomeScreen Video Customization Guide

## 📐 Current Setup

The video on HomeScreen is now **centered and sized** (not fullscreen background).

**Current dimensions:** 300px wide × 400px tall

---

## 🎨 How to Customize

### **Change Video Position**

In `HomeScreen.tsx`, adjust these lines:

```typescript
videoContainer: {
  marginTop: 0,   // ← Move UP (negative) or DOWN (positive)
  marginLeft: 0,  // ← Move LEFT (negative) or RIGHT (positive)
},
```

**Examples:**

| Direction | marginTop | marginLeft | Result |
|-----------|-----------|------------|--------|
| Up | `-50` | `0` | Video moves up 50px |
| Down | `50` | `0` | Video moves down 50px |
| Left | `0` | `-30` | Video moves left 30px |
| Right | `0` | `30` | Video moves right 30px |
| Up-Left | `-50` | `-30` | Diagonal |
| Down-Right | `50` | `30` | Diagonal |

---

### **Change Video Size**

In `HomeScreen.tsx`, modify these lines:

```typescript
videoContainer: {
  width: 300,   // ← Change this number
  height: 400,  // ← Change this number
  borderRadius: 20,
  overflow: 'hidden',
  alignSelf: 'center',
},
```

**Examples:**

| Size | Width | Height | Use Case |
|------|-------|--------|----------|
| Small | 250 | 350 | Portrait orientation |
| Medium | 300 | 400 | Current (default) |
| Large | 350 | 500 | More prominent |
| Square | 300 | 300 | Instagram-style |
| Wide | 400 | 250 | Landscape orientation |

---

### **Change Rounded Corners**

```typescript
borderRadius: 20,  // ← Change this number
```

| Value | Result |
|-------|--------|
| `0` | Sharp corners (rectangle) |
| `10` | Slightly rounded |
| `20` | Rounded (current) |
| `30` | Very rounded |
| `150` | Circular (if width = height) |

---

### **Change Video Overlay Darkness**

```typescript
videoOverlay: {
  opacity: 0.3,  // ← Change this number (0-1)
},
```

| Value | Result |
|-------|--------|
| `0` | No overlay (bright video) |
| `0.2` | Light overlay |
| `0.3` | Current (subtle) |
| `0.5` | Medium overlay |
| `0.7` | Dark overlay |
| `1` | Completely black |

---

## 📱 Layout Structure

```
┌─────────────────────────────────────┐
│  "Face Swap Demo" (title)           │  ← Top
│                                      │
│         ┌───────────────┐            │
│         │               │            │
│         │   VIDEO       │            │  ← Middle (centered)
│         │   (300x400)   │            │
│         │               │            │
│         └───────────────┘            │
│                                      │
│  [   START   ]  (button)             │  ← Bottom
└─────────────────────────────────────┘
```

---

## 🔄 Switch Back to Fullscreen Background

If you want the video to cover the entire screen again:

**Replace this:**
```typescript
import { Video, ResizeMode } from 'expo-av';
```

**With this:**
```typescript
import BackgroundVideo from '../components/BackgroundVideo';
```

**And replace this:**
```typescript
<View style={styles.videoContainer}>
  <Video
    source={HOME_VIDEO}
    style={styles.video}
    resizeMode={ResizeMode.COVER}
    shouldPlay={true}
    isLooping={true}
    isMuted={true}
    rate={1.0}
  />
  <View style={styles.videoOverlay} />
</View>
```

**With this:**
```typescript
<BackgroundVideo source={HOME_VIDEO} overlayOpacity={0.6} />
```

Then remove the `videoContainer`, `video`, and `videoOverlay` styles.

---

## 🎯 Quick Adjustments

### Make Video Bigger:
```typescript
width: 350,
height: 500,
```

### Make Video Smaller:
```typescript
width: 250,
height: 350,
```

### Make Video Square:
```typescript
width: 300,
height: 300,
```

### Remove Overlay (Brighter Video):
```typescript
opacity: 0,
```

### Sharper Corners:
```typescript
borderRadius: 10,
```

---

**💡 Tip:** Changes will hot-reload automatically in Expo Go! Just save the file and watch it update on your phone.

