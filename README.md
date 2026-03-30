# AppNudge 🔔

> **A nudge you can't ignore — solve a task to dismiss.**

Cross-platform alarm app (iOS + Android) built with React Native (Expo) + TypeScript. Set alarms, and you'll need to solve a math puzzle to dismiss them!

## Features

- **Alarms CRUD** — Create, edit, delete, enable/disable (max 5 in free version)
- **Puzzle dismissal** — Must solve a random math puzzle to stop an alarm
- **Timer** — Countdown with preset chips + custom presets
- **Stopwatch** — With lap tracking
- **Tasks screen** — Preview available puzzle tasks
- **Dark mode** — Premium dark UI by default
- **Persistence** — Alarms + presets saved locally via AsyncStorage

## Setup

```bash
# Install dependencies
npm install

# Start Expo dev server
npx expo start

# Run on specific platform
npx expo start --android
npx expo start --ios
```

## Project Structure

```
app/                        # Expo Router screens
  _layout.tsx               # Root stack (tabs + modals)
  (tabs)/
    _layout.tsx             # Bottom tab navigator
    index.tsx               # Alarms list
    timer.tsx               # Timer
    stopwatch.tsx           # Stopwatch
    tasks.tsx               # Tasks
  alarm-form.tsx            # Add/Edit alarm modal
  ringing.tsx               # Full-screen ringing + puzzle
  puzzle-preview.tsx        # Preview puzzle from Tasks tab

src/
  domain/                   # Pure types & logic
    types.ts                # Alarm, TimerPreset, PuzzleTask
    puzzleLogic.ts          # Puzzle generation & validation
    timeUtils.ts            # Formatting & date calculation
  data/                     # Side-effecting services
    alarmRepository.ts      # AsyncStorage persistence
    notificationService.ts  # expo-notifications scheduling
    soundService.ts         # expo-av alarm sound
  stores/                   # Zustand state
    alarmStore.ts           # Alarm CRUD + notification sync
    timerStore.ts           # Countdown logic + presets
    stopwatchStore.ts       # Elapsed time + laps
  ui/
    theme.ts                # Dark theme, colors, spacing
    components/
      PuzzleCard.tsx        # Reusable puzzle UI
      PaywallModal.tsx      # Max-5 paywall placeholder
      DayChips.tsx          # Repeat-day selector
```

## Alarm Scheduling (How It Works)

### Both Platforms
- Alarms are scheduled using `expo-notifications`
- **One-shot alarms** → `SchedulableTriggerInputTypes.DATE` (fire once at exact date)
- **Repeating alarms** → `SchedulableTriggerInputTypes.WEEKLY` (one notification per repeat day)
- When the user taps the notification, the app opens and navigates to the **Ringing screen**
- The Ringing screen loops an alarm sound via `expo-av` and displays a math puzzle
- The alarm cannot be dismissed (back button blocked, no close button) until the puzzle is solved correctly

### iOS Specifics
- Notification permissions must be granted (prompted on first launch)
- `playsInSilentModeIOS: true` ensures alarm sound plays even in silent mode
- Notifications appear as banners; tapping opens the Ringing screen
- **Limitation**: If the app is terminated (force-closed), the notification will still fire, but the full ringing experience (sound loop + puzzle) only activates when the user taps the notification to open the app

### Android Specifics
- Notification permissions requested on Android 13+ (API 33+)
- Notifications are set to `MAX` priority for heads-up display
- `staysActiveInBackground: true` helps keep audio playing
- **Limitation**: Same as iOS — the notification fires reliably, but the in-app ringing flow requires the user to tap the notification

### Known Limitations (Both Platforms)
1. **No true background alarm ringing**: Expo managed workflow cannot guarantee the app will ring like a native alarm clock when the app is killed. The notification will always fire, but sound + puzzle require the app to be opened.
2. **Exact timing**: Notification delivery timing may vary by a few seconds depending on the OS power management (especially on Android with battery optimization).
3. **Battery optimization**: On some Android devices, aggressive battery optimization may delay or suppress notifications. Users may need to exclude AppNudge from battery optimization in device settings.

## Testing Alarms

### Android Emulator
1. Run `npx expo start --android`
2. Create an alarm set 1-2 minutes in the future
3. Background the app or lock the screen
4. Wait for notification → tap it → Ringing screen opens
5. Solve the puzzle → alarm dismisses

### iOS Simulator
- **Notifications do NOT work on iOS Simulator**
- You can test the Ringing screen flow manually by navigating to it from code
- For real notification testing, use a **physical iOS device** with Expo Go

### iOS Physical Device
1. Install Expo Go from the App Store
2. Run `npx expo start` and scan the QR code
3. Grant notification permissions when prompted
4. Create an alarm, background the app, and wait

## Max 5 Alarms (Free Tier)

The MVP limits users to 5 alarms. When trying to add a 6th, a modal displays:

> "AppNudge Free supports up to 5 alarms. Premium coming soon!"

No payments are integrated yet — this is a placeholder for future monetization.

## Tech Stack

| Technology | Purpose |
|---|---|
| React Native + Expo | Cross-platform framework |
| TypeScript | Type safety |
| Expo Router | File-based navigation |
| Zustand | State management |
| AsyncStorage | Local persistence |
| expo-notifications | Alarm scheduling |
| expo-av | Alarm sound playback |
| expo-keep-awake | Prevent screen sleep during ringing |
| react-native-paper | Material Design UI components |
