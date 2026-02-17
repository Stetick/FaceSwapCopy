# 🎨 Background Usage Examples (Option 3)

## ✅ New Pattern: Individual Named Exports

Each asset is exported individually. Import only what each screen needs.

---

## 📝 **Basic Usage**

### **1. Single Video on Screen**

**File: `OnboardingScreen1.tsx`**
```typescript
import BackgroundVideo from '../components/BackgroundVideo';
import { ONBOARDING1_VIDEO } from '../constants/backgrounds';

export default function OnboardingScreen1({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <BackgroundVideo source={ONBOARDING1_VIDEO} overlayOpacity={0.6} />
      {/* Your content */}
    </View>
  );
}
```

---

### **2. Single Image on Screen**

**File: `ProfileScreen.tsx`**
```typescript
import BackgroundImage from '../components/BackgroundImage';
import { PROFILE_IMAGE } from '../constants/backgrounds';

export default function ProfileScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <BackgroundImage source={PROFILE_IMAGE} overlayOpacity={0.5} />
      {/* Your content */}
    </View>
  );
}
```

---

## 🎯 **Advanced Usage**

### **3. Video + Image on Same Screen**

**File: `HomeScreen.tsx`**
```typescript
import BackgroundVideo from '../components/BackgroundVideo';
import BackgroundImage from '../components/BackgroundImage';
import { HOME_VIDEO, OVERLAY_IMAGE } from '../constants/backgrounds';

export default function HomeScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <BackgroundVideo source={HOME_VIDEO} overlayOpacity={0.6} />
      <BackgroundImage source={OVERLAY_IMAGE} overlayOpacity={0.3} />
      {/* Your content */}
    </View>
  );
}
```

---

### **4. Multiple Images on Same Screen**

**File: `SplitScreen.tsx`**
```typescript
import BackgroundImage from '../components/BackgroundImage';
import { HERO_IMAGE, FOOTER_IMAGE } from '../constants/backgrounds';

export default function SplitScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      {/* Top half */}
      <View style={styles.topSection}>
        <BackgroundImage source={HERO_IMAGE} overlayOpacity={0.4} />
        <Text>Hero Section</Text>
      </View>
      
      {/* Bottom half */}
      <View style={styles.bottomSection}>
        <BackgroundImage source={FOOTER_IMAGE} overlayOpacity={0.6} />
        <Text>Footer Section</Text>
      </View>
    </View>
  );
}
```

---

### **5. Reuse Same Asset Across Multiple Screens**

**File: `OnboardingScreen2.tsx`**
```typescript
import BackgroundImage from '../components/BackgroundImage';
import { SHARED_BACKGROUND } from '../constants/backgrounds';

export default function OnboardingScreen2({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <BackgroundImage source={SHARED_BACKGROUND} overlayOpacity={0.5} />
      {/* Your content */}
    </View>
  );
}
```

**File: `OnboardingScreen3.tsx`**
```typescript
import BackgroundImage from '../components/BackgroundImage';
import { SHARED_BACKGROUND } from '../constants/backgrounds'; // ← Same import!

export default function OnboardingScreen3({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <BackgroundImage source={SHARED_BACKGROUND} overlayOpacity={0.5} />
      {/* Your content */}
    </View>
  );
}
```

**✅ Result:** Both screens load the same asset (efficient memory usage!)

---

## 📦 **Adding New Assets**

### **Step 1: Add File**
Place file in appropriate folder:
- Videos: `FaceSwapApp/assets/videos/my-video.mp4`
- Images: `FaceSwapApp/assets/images/my-image.jpg`

### **Step 2: Register in backgrounds.ts**
```typescript
// For video:
export const MY_VIDEO = require('../assets/videos/my-video.mp4');

// For image:
export const MY_IMAGE = require('../assets/images/my-image.jpg');
```

### **Step 3: Import in Screen**
```typescript
import { MY_VIDEO } from '../constants/backgrounds';
```

### **Step 4: Use It**
```typescript
<BackgroundVideo source={MY_VIDEO} overlayOpacity={0.6} />
```

---

## 🔄 **Swapping Backgrounds**

### **Change Video for One Screen:**
Just change the import name:
```typescript
// Before:
import { HOME_VIDEO } from '../constants/backgrounds';

// After:
import { ONBOARDING1_VIDEO } from '../constants/backgrounds';
```

### **Change Video for All Screens:**
Update the export in `backgrounds.ts`:
```typescript
// Before:
export const HOME_VIDEO = require('../assets/videos/IanSolo.mp4');

// After:
export const HOME_VIDEO = require('../assets/videos/NewVideo.mp4');
```
All screens using `HOME_VIDEO` automatically use the new video!

---

## ✅ **Benefits of This Pattern**

✅ **Tree-shakeable** - Only loads assets you import  
✅ **Centralized** - All assets registered in one file  
✅ **Flexible** - Mix videos/images per screen  
✅ **Reusable** - Same asset across multiple screens  
✅ **Clear** - Explicit imports show what screen uses  
✅ **Efficient** - No unused assets loaded  

---

## 🎯 **Current Setup**

**HomeScreen** is already using this pattern:
```typescript
import { HOME_VIDEO } from '../constants/backgrounds';
<BackgroundVideo source={HOME_VIDEO} overlayOpacity={0.6} />
```

**Only `HOME_VIDEO` is loaded** - nothing else from `backgrounds.ts`!

