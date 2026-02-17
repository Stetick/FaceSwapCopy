# Choose Video Screen Guide

## Overview

The **ChooseVideoScreen** allows users to select a video from their camera roll to use for face swapping.

## Features

✅ **Same Layout as HomeScreen**: Maintains visual consistency  
✅ **Camera Roll Access**: Opens native media picker (videos only)  
✅ **Permission Handling**: Requests and handles media library permissions  
✅ **Synced Videos**: Background videos play in perfect sync  
✅ **Error Handling**: Graceful alerts for permission denial or errors  

---

## File Location

```
FaceSwapApp/screens/ChooseVideoScreen.tsx
```

---

## Navigation Flow

```
HomeScreen
    ↓ (Click "START")
ChooseVideoScreen
    ↓ (Click "CHOOSE VIDEO")
Camera Roll Opens
    ↓ (Select Video)
[Next Screen - TBD]
```

---

## How It Works

### 1. Permission Request

When user clicks "CHOOSE VIDEO":
- Requests `MediaLibrary` permission
- If denied → Shows alert explaining why permission is needed
- If granted → Opens camera roll

### 2. Video Selection

```typescript
const result = await ImagePicker.launchImageLibraryAsync({
  mediaTypes: ImagePicker.MediaTypeOptions.Videos,  // Videos only
  allowsEditing: false,                              // No editing
  quality: 1,                                        // Best quality
});
```

### 3. Result Handling

```typescript
if (!result.canceled && result.assets && result.assets.length > 0) {
  const selectedVideo = result.assets[0];
  console.log('✅ Video selected:', selectedVideo.uri);
  
  // TODO: Navigate to next screen with video URI
  // navigation.navigate('TrimVideo', { videoUri: selectedVideo.uri });
}
```

---

## Customization

### Change Title

```typescript
<Text style={styles.title}>Choose Your Video</Text>
```

### Change Button Text

```typescript
<AnimatedButton
  text="CHOOSE VIDEO"  // 🎯 Change this
  onPress={handleChooseVideo}
  // ...
/>
```

### Allow Photos + Videos

```typescript
mediaTypes: ImagePicker.MediaTypeOptions.All,  // Instead of .Videos
```

### Enable Video Editing

```typescript
allowsEditing: true,  // Allows trimming/cropping in picker
```

---

## Next Steps

Once `TrimVideoScreen` is built:

1. **Update `handleChooseVideo`** to navigate with video URI:
   ```typescript
   navigation.navigate('TrimVideo', { videoUri: selectedVideo.uri });
   ```

2. **Remove the debug Alert**:
   ```typescript
   // DELETE THIS:
   Alert.alert('Video Selected!', `URI: ${selectedVideo.uri}`);
   ```

---

## Dependencies

- `expo-image-picker` (Already installed ✅)
- `@react-navigation/native-stack`
- `expo-av` (for background videos)
- `react-native-reanimated` (for button animation)

---

## Testing Checklist

- [ ] Screen loads with synced videos
- [ ] "CHOOSE VIDEO" button opens camera roll
- [ ] Permission alert appears if permission not granted
- [ ] Video selection works
- [ ] Cancel works (no crash)
- [ ] Console logs video URI on selection
- [ ] Alert shows video URI (temporary debug)

---

## Common Issues

### Issue: "Permission Required" alert keeps showing
**Fix**: Go to phone Settings → App Permissions → Photos → Enable

### Issue: Videos not syncing
**Fix**: Check console for video loading errors. Ensure video files exist in `assets/videos/`

### Issue: Camera roll not opening
**Fix**: 
1. Restart Expo dev server
2. Ensure `expo-image-picker` is installed: `npx expo install expo-image-picker`
3. Check phone permissions

---

## Video URI Format

Selected video URI will look like:
```
file:///data/user/0/host.exp.exponent/cache/ExperienceData/%2540anonymous%252FfaceswapApp-abc123/ImagePicker/abc123.mp4
```

This URI can be:
- Uploaded to Supabase Storage
- Passed to video trimming libraries
- Played in `Video` component

---

**Last Updated**: After adding ChooseVideoScreen  
**Status**: ✅ Screen complete, ready for next screen integration

