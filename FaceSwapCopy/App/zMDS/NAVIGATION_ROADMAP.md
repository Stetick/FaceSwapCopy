# 🗺️ Navigation Roadmap

## Current State (Testing Phase)

### Flow Right Now:
```
OnboardingScreen1 → OnboardingScreen2 → OnboardingScreen3 → OnboardingScreen4 → Home
                                                                                   ↓
                                                                            (console.log)
```

---

## Future State (When ChooseVideoScreen is Built)

### Two Separate Paths:

**Path 1: First-Time User**
```
Launch App → OnboardingScreen1 → 2 → 3 → 4 → ChooseVideoScreen
                                             (SKIPS Home)
```

**Path 2: Returning User**
```
Launch App → Home → ChooseVideoScreen
```

---

## Simple Changes Needed Later

### 1️⃣ Update OnboardingScreen4 (1 line)
**File:** `FaceSwapApp/screens/OnboardingScreen4.tsx`

**Change line 18 from:**
```typescript
navigation.navigate('Home');
```

**To:**
```typescript
navigation.navigate('ChooseVideo'); // or whatever the screen is named
```

---

### 2️⃣ Update HomeScreen (1 line)
**File:** `FaceSwapApp/screens/HomeScreen.tsx`

**Change line 17-18 from:**
```typescript
console.log('START clicked - Ready to navigate to ChooseVideoScreen');
```

**To:**
```typescript
navigation.navigate('ChooseVideo'); // or whatever the screen is named
```

---

### 3️⃣ Add AsyncStorage Check in App.tsx (later phase)

When implementing the full flow, App.tsx will need to:
- Check `AsyncStorage.getItem('onboarding_complete')`
- If `'true'` → `initialRouteName = 'Home'`
- If `false/null` → `initialRouteName = 'OnboardingScreen1'`

This is Phase 2 - not needed for current testing.

---

## Key Points

✅ **Current setup allows full testing** of each screen individually

✅ **Only 2 lines need changing** when ChooseVideoScreen is built

✅ **No deletions needed** - everything is additive

✅ **AsyncStorage logic comes last** - once all screens are proven to work

