# 🎯 HomeScreen Positioning Guide

## Adjust "Face Swap Demo" Header Position

### Main Y-Axis Control

**File:** `FaceSwapApp/screens/HomeScreen.tsx`  
**Line:** 57

```typescript
headerContainer: {
  alignItems: 'center',
  marginTop: 60, // 🎯 CHANGE THIS NUMBER
},
```

### How It Works:

- **Increase number** → Header moves DOWN (lower on screen)
- **Decrease number** → Header moves UP (higher on screen)
- **Set to 0** → Header at very top (just below status bar)

### Examples:

```typescript
marginTop: 0,    // Very top
marginTop: 30,   // Slightly lower
marginTop: 60,   // Current (moderate)
marginTop: 100,  // Much lower
marginTop: 150,  // Near center
```

---

## Other Position Controls (Fine-Tuning)

### Overall Top Padding
**Line:** 52
```typescript
paddingTop: 100,  // Space from screen top to content area
```
- Affects both header and overall layout
- Adjust if header feels too close to status bar

### Bottom Padding (Button)
**Line:** 53
```typescript
paddingBottom: 80,  // Space from button to screen bottom
```
- Makes button sit higher/lower on screen

---

## Quick Test Workflow:

1. Change `marginTop` value in line 57
2. Save file (Ctrl+S)
3. Expo will auto-reload on your phone
4. See the change instantly
5. Repeat until it feels perfect!

---

## Current Values:
- `marginTop: 60` ← **Your tuning knob**
- `paddingTop: 100`
- `paddingBottom: 80`

