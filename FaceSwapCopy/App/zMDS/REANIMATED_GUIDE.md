# 🎬 React Native Reanimated Guide

## ✅ Installed & Ready!

React Native Reanimated is now set up and ready for all your animation needs.

---

## 🎯 **What You Can Do Now**

### **Current Implementation:**

✅ **AnimatedButton component** - Reusable button with smooth animations  
✅ **HomeScreen** - Already using the animated button as an example  

---

## 📝 **Using AnimatedButton (Already Created)**

### **Basic Usage:**

```typescript
import AnimatedButton from '../components/AnimatedButton';

<AnimatedButton
  text="Continue"
  onPress={handlePress}
  animationType="scale"  // 'scale', 'opacity', or 'both'
/>
```

### **With Custom Styles:**

```typescript
<AnimatedButton
  text="START"
  onPress={handleStart}
  style={styles.button}        // Your button styles
  textStyle={styles.buttonText} // Your text styles
  animationType="both"          // Scale + opacity fade
/>
```

### **Animation Types:**

- **`scale`** - Button shrinks on press (default)
- **`opacity`** - Button fades on press
- **`both`** - Both scale + opacity

---

## 🚀 **Future Animation Examples**

### **1. Shared Element Transitions**

Make an element smoothly morph between screens:

```typescript
import Animated from 'react-native-reanimated';

// Screen 1
<Animated.View sharedTransitionTag="videoPlayer">
  <Video source={VIDEO} />
</Animated.View>

// Screen 2 - Same tag = smooth transition!
<Animated.View sharedTransitionTag="videoPlayer">
  <Video source={VIDEO} style={styles.fullScreen} />
</Animated.View>
```

---

### **2. Gesture-Based Animations**

Swipe to dismiss, drag to reorder:

```typescript
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle } from 'react-native-reanimated';

const translateX = useSharedValue(0);

const gesture = Gesture.Pan()
  .onChange((e) => {
    translateX.value = e.translationX;
  })
  .onEnd(() => {
    translateX.value = withSpring(0);
  });

const animatedStyle = useAnimatedStyle(() => ({
  transform: [{ translateX: translateX.value }]
}));

<GestureDetector gesture={gesture}>
  <Animated.View style={animatedStyle}>
    <Text>Swipe me!</Text>
  </Animated.View>
</GestureDetector>
```

---

### **3. Layout Animations**

Elements automatically animate when position changes:

```typescript
import Animated, { Layout } from 'react-native-reanimated';

<Animated.View layout={Layout.springify()}>
  {items.map(item => (
    <Animated.View key={item.id} layout={Layout.springify()}>
      <Text>{item.name}</Text>
    </Animated.View>
  ))}
</Animated.View>
```

**When you add/remove/reorder items, they smoothly animate!**

---

### **4. Scroll-Driven Effects**

Parallax, scaling based on scroll position:

```typescript
import Animated, { useAnimatedScrollHandler, useAnimatedStyle } from 'react-native-reanimated';

const scrollY = useSharedValue(0);

const scrollHandler = useAnimatedScrollHandler({
  onScroll: (event) => {
    scrollY.value = event.contentOffset.y;
  }
});

const headerStyle = useAnimatedStyle(() => ({
  transform: [{ scale: 1 - scrollY.value / 500 }],
  opacity: 1 - scrollY.value / 300,
}));

<Animated.ScrollView onScroll={scrollHandler}>
  <Animated.View style={headerStyle}>
    <Text>Header scales/fades as you scroll</Text>
  </Animated.View>
</Animated.ScrollView>
```

---

### **5. Physics-Based Animations**

Spring, bounce, decay:

```typescript
import { withSpring, withTiming, withDecay } from 'react-native-reanimated';

// Spring (bouncy)
value.value = withSpring(100, {
  damping: 15,
  stiffness: 150,
});

// Timing (linear/easing)
value.value = withTiming(100, {
  duration: 300,
  easing: Easing.bezier(0.25, 0.1, 0.25, 1),
});

// Decay (like throwing)
value.value = withDecay({
  velocity: 1000,
  deceleration: 0.998,
});
```

---

### **6. Custom Screen Transitions**

Replace default navigation animations:

```typescript
// App.tsx
import { TransitionPresets } from '@react-navigation/stack';

<Stack.Screen
  name="Details"
  component={DetailsScreen}
  options={{
    ...TransitionPresets.ModalPresentationIOS, // Or custom
  }}
/>
```

---

### **7. Interactive Video Controls**

Draggable progress bar:

```typescript
const progress = useSharedValue(0);

const gesture = Gesture.Pan()
  .onChange((e) => {
    progress.value = Math.max(0, Math.min(1, e.translationX / screenWidth));
  })
  .onEnd(() => {
    // Seek video to progress.value
  });

const animatedStyle = useAnimatedStyle(() => ({
  width: `${progress.value * 100}%`,
}));

<GestureDetector gesture={gesture}>
  <View style={styles.progressBar}>
    <Animated.View style={[styles.progress, animatedStyle]} />
  </View>
</GestureDetector>
```

---

### **8. Fade In/Out Transitions**

Smooth component mounting:

```typescript
import { FadeIn, FadeOut } from 'react-native-reanimated';

<Animated.View
  entering={FadeIn.duration(300)}
  exiting={FadeOut.duration(200)}
>
  <Text>I fade in when mounted, fade out when unmounted</Text>
</Animated.View>
```

---

## 🎨 **Converting Existing Components**

### **Replace TouchableOpacity:**

**Before:**
```typescript
<TouchableOpacity style={styles.button} onPress={handlePress}>
  <Text>Click Me</Text>
</TouchableOpacity>
```

**After (with AnimatedButton):**
```typescript
<AnimatedButton
  text="Click Me"
  onPress={handlePress}
  style={styles.button}
/>
```

---

## 📚 **Best Practices**

### **1. Use `useSharedValue` for Animated Values**
```typescript
const scale = useSharedValue(1); // ✅ Right
const [scale, setScale] = useState(1); // ❌ Wrong (not animated)
```

### **2. Use `useAnimatedStyle` for Styles**
```typescript
const animatedStyle = useAnimatedStyle(() => ({
  transform: [{ scale: scale.value }],
}));
```

### **3. Use `withSpring` for Natural Motion**
```typescript
scale.value = withSpring(1.5); // ✅ Bouncy, natural
scale.value = 1.5; // ❌ Instant, jarring
```

### **4. Run Animations on UI Thread**
Reanimated animations automatically run at 60fps on the UI thread (not blocked by JS)

---

## 🔧 **Current Setup**

### **Files Created:**
- ✅ `components/AnimatedButton.tsx` - Reusable animated button
- ✅ `screens/HomeScreen.tsx` - Example usage (START button)

### **Next Steps:**
1. Use `AnimatedButton` in other screens (OnboardingScreens 1-4)
2. Add gesture animations when needed
3. Implement shared element transitions for video player
4. Add scroll-driven effects for galleries

---

## 📖 **Official Resources**

- [Reanimated Docs](https://docs.swmansion.com/react-native-reanimated/)
- [Examples Gallery](https://docs.swmansion.com/react-native-reanimated/examples/)
- [API Reference](https://docs.swmansion.com/react-native-reanimated/docs/api/)

---

## ✅ **You're Ready!**

React Native Reanimated is installed and working. Start using `AnimatedButton` across your screens, then explore advanced animations as you build!

