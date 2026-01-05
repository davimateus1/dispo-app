# Dispo - Wellness Energy Tracker

**Sua disposição, no seu tempo.**

A complete React Native + Expo mobile application for tracking daily energy levels, identifying patterns, and receiving personalized wellness insights.

## Features

- 📱 **Onboarding Flow**: Smooth first-launch experience with user name registration
- 🔔 **Daily Reminders**: 3 automatic notifications (morning, afternoon, night)
- ⚡ **Energy Check-ins**: Quick and intuitive energy level tracking (0-10 scale)
- 📊 **Dashboard**: Beautiful charts showing energy evolution and period comparisons
- 🧠 **AI Insights**: Automatic pattern detection and personalized insights
- 💡 **Wellness Tips**: Context-aware recommendations based on your data
- 📅 **History**: Complete log of all energy entries with filtering
- 🎨 **Modern UI**: Dark theme with wellness-focused green color palette

## Tech Stack

- **React Native** + **Expo** (Managed Workflow)
- **Expo Router** for navigation
- **AsyncStorage** for local data persistence
- **Expo Notifications** for daily reminders
- **React Native Chart Kit** for data visualization
- **TypeScript** for type safety
- **Expo Linear Gradient** for smooth UI effects

## Project Structure

```
app/
  ├── (tabs)/          # Tab navigation screens
  │   ├── index.tsx    # Home/Dashboard
  │   ├── history.tsx  # History view
  │   └── profile.tsx  # User profile
  ├── _layout.tsx      # Root layout
  ├── index.tsx        # Splash screen
  ├── onboarding.tsx   # First-time user setup
  └── check-in.tsx     # Energy entry screen
components/            # Reusable UI components
hooks/                 # Custom React hooks
services/              # Business logic & storage
  ├── storage.ts       # AsyncStorage wrapper
  └── notifications.ts # Notification scheduling
theme/                 # Design tokens & colors
types/                 # TypeScript definitions
utils/                 # Helper functions & insights generator
```

## Installation & Running

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npx expo start
   ```

3. **Run on your device:**
   - Scan the QR code with **Expo Go** app (iOS/Android)
   - Or press `i` for iOS Simulator / `a` for Android Emulator

## Features Breakdown

### Data Persistence
All data is stored locally using AsyncStorage:
- User profile (name, onboarding status)
- Energy entries (date, time period, score, comments)
- No backend required

### Automatic Insights
The app analyzes your data to provide:
- Best time of day for energy
- Weekly trends and patterns
- Personalized wellness recommendations

### Notifications
Three daily reminders:
- Morning (8:00 AM)
- Afternoon (2:00 PM)
- Night (8:00 PM)

## Academic Context

This project was developed as a university final project (TCC) with emphasis on:
- Clean, scalable architecture
- Component-based design
- Modern React patterns (hooks, functional components)
- Type safety with TypeScript
- Production-ready code quality

## License

This is an academic project developed for educational purposes.
