# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

One React Native (Expo) codebase shipped to Android (Google Play, live) and iOS (App Store, planned). One brand design across both, honoring each OS's native affordances (back navigation, system dialogs, haptics, safe areas, edge-to-edge on Android).

## Users

General wellness audience: anyone who wants to understand their own energy across the day, with no specific niche. They open the app in short moments (morning, afternoon, night) to log how they feel, and occasionally sit with it longer to see what their patterns say.

## Product Purpose

Dispo turns three quick daily energy check-ins (0-10, morning / afternoon / night) plus a simple habit checklist into personal patterns and concrete routine suggestions. Success: the user keeps logging long enough for the app to tell them something true about themselves, and they change something small because of it.

## Positioning

The app computes the user's real patterns itself (energy on days with vs without each habit, by weekday, by period) and an AI coach (Gemini via Firebase AI Logic) interprets only those verified numbers into a headline insight, findings and a plan for tomorrow. Insight is grounded in the user's own data, never generic wellness advice.

## Operating Context

- Check-ins happen three times a day, nudged by local reminders at user-chosen times; a period unlocks by time of day (morning until 12:00, afternoon until 18:00, night after).
- A streak counts consecutive days with all three periods logged; achievements reward milestones.
- Daily habit checklist: hydration, balanced meal, movement, focus block.
- Optional free-text notes on each check-in are sent to the AI.
- Works offline for check-ins; syncs to Firebase when online. Email/password accounts.
- Languages: Portuguese (primary), English, Spanish.

## Capabilities and Constraints

- Stack: Expo SDK 58, React Native 0.88, expo-router, Reanimated 4, Firebase (Auth, Firestore, AI Logic), i18next.
- Screens: splash, login, register (terms consent), onboarding, home, check-in, history, profile, achievements, notification settings, about, help.
- Must remain a wellness tool, not a medical device: no diagnosis, health disclaimer in the terms.
- AI is optional at runtime: when unavailable, the app falls back to locally computed patterns and rule-based tips.
- Undecided: coach chat screen (planned after the redesign), Health Connect / Apple Health integration, home-screen widget.

## Brand Commitments

- The name "Dispo" is binding.
- Everything else (logo, slogan, palette, typography) is open to redesign.

## Evidence on Hand

- Live Play Store app (com.disposoapp.official), academic origin (university final project) with advisors who see potential in the AI pattern analysis.
- No testimonials, user counts, reviews or press. Do not fabricate any.

## Product Principles

1. The user's own data is the hero; every insight must trace back to numbers they logged.
2. Logging must cost seconds. Anything that slows a check-in needs a strong reason.
3. Calm, not clinical: supportive language, never alarmist, never diagnostic.
4. Honest with thin data: say what to keep logging instead of inventing a pattern.
5. Works without the AI; the AI makes it better, not possible.
