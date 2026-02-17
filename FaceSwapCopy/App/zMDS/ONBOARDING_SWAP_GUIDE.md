# 🔄 Onboarding Screen Swapping Guide

## Quick Reference: How to Swap Screen Order

All onboarding screens are **identical in structure** - only 2 things differ per screen:
1. **Title text** (the number displayed)
2. **Navigation target** (where Continue button goes)

---

## Example: Swap Screen 2 and Screen 3 Positions

**Goal:** Make the flow go: `1 → 3 → 2 → 4`

### Step 1: Update OnboardingScreen1
Change where it navigates:
```typescript
// In OnboardingScreen1.tsx
const handleContinue = () => {
  navigation.navigate('OnboardingScreen3'); // Changed from OnboardingScreen2
};
```

### Step 2: Update OnboardingScreen3
Change where it navigates:
```typescript
// In OnboardingScreen3.tsx
const handleContinue = () => {
  navigation.navigate('OnboardingScreen2'); // Changed from OnboardingScreen4
};
```

### Step 3: Update OnboardingScreen2
Change where it navigates:
```typescript
// In OnboardingScreen2.tsx
const handleContinue = () => {
  navigation.navigate('OnboardingScreen4'); // Changed from OnboardingScreen3
};
```

**Done!** The flow is now: `1 → 3 → 2 → 4`

---

## Current Flow (Default)

```
OnboardingScreen1 → OnboardingScreen2 → OnboardingScreen3 → OnboardingScreen4
       (1)                 (2)                 (3)                 (4)
```

---

## Key Files

- **Screen Files:** `FaceSwapApp/screens/OnboardingScreen[1-4].tsx`
- **Navigation Types:** `FaceSwapApp/lib/types.ts`
- **Screen Registration:** `FaceSwapApp/App.tsx`

---

## Tips

✅ **Only change:** The `navigation.navigate('ScreenName')` line in each screen's `handleContinue` function

✅ **Keep identical:** Everything else (styles, structure, button text)

✅ **Test:** After swapping, just click through the flow to verify the new order

❌ **Don't change:** Screen names in `types.ts` or `App.tsx` - those stay the same regardless of order

