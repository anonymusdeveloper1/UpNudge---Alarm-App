import { Audio } from 'expo-av';
import { Platform } from 'react-native';

let sound: Audio.Sound | null = null;

// Bundled fallback sound
let alarmSoundAsset: any = null;
try {
    alarmSoundAsset = require('../../assets/alarm-sound.wav');
} catch {
    // File doesn't exist yet
}

// Lazy-load Notifee
let notifee: any = null;
try { notifee = require('@notifee/react-native').default; } catch { }

/**
 * Start looping the alarm sound.
 * If a customUri is provided, use that instead of the bundled sound.
 * Sound plays with staysActiveInBackground so it survives app backgrounding.
 */
export async function startAlarmSound(customUri?: string): Promise<void> {
    // Don't double-start if already playing
    if (sound) return;

    try {
        await Audio.setAudioModeAsync({
            allowsRecordingIOS: false,
            staysActiveInBackground: true,
            playsInSilentModeIOS: true,
            shouldDuckAndroid: false,
            playThroughEarpieceAndroid: false,
        });

        const source = customUri
            ? { uri: customUri }
            : alarmSoundAsset;

        if (source) {
            const { sound: loadedSound } = await Audio.Sound.createAsync(
                source,
                { isLooping: true, volume: 1.0, shouldPlay: true }
            );
            sound = loadedSound;
        } else {
            console.warn(
                '[SoundService] No alarm sound available. Add a WAV at assets/alarm-sound.wav or pick a custom sound.'
            );
        }
    } catch (err) {
        console.error('[SoundService] Error starting alarm sound:', err);
    }
}

/**
 * Stop and unload the alarm sound, and stop the Android foreground service.
 */
export async function stopAlarmSound(): Promise<void> {
    try {
        if (sound) {
            await sound.stopAsync();
            await sound.unloadAsync();
            sound = null;
        }
    } catch (err) {
        console.error('[SoundService] Error stopping alarm sound:', err);
    }

    // Stop the Notifee foreground service (which keeps the notification alive)
    if (Platform.OS === 'android' && notifee) {
        try {
            await notifee.stopForegroundService();
        } catch {
            // Service might not be running — safe to ignore
        }
    }
}
