import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SETTINGS_KEY = '@upnudge_settings';

interface SettingsState {
    isDark: boolean;
    use24Hour: boolean;
    loaded: boolean;
    toggleTheme: () => void;
    toggleTimeFormat: () => void;
    loadSettings: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
    isDark: false,
    use24Hour: false,
    loaded: false,

    toggleTheme: () => {
        const next = { isDark: !get().isDark, use24Hour: get().use24Hour };
        set({ isDark: next.isDark });
        AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    },

    toggleTimeFormat: () => {
        const next = { isDark: get().isDark, use24Hour: !get().use24Hour };
        set({ use24Hour: next.use24Hour });
        AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    },

    loadSettings: async () => {
        try {
            const json = await AsyncStorage.getItem(SETTINGS_KEY);
            if (json) {
                const parsed = JSON.parse(json);
                set({ isDark: parsed.isDark ?? false, use24Hour: parsed.use24Hour ?? false, loaded: true });
            } else {
                set({ loaded: true });
            }
        } catch {
            set({ loaded: true });
        }
    },
}));
