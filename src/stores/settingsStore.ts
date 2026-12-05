import { create } from 'zustand';
import { DEFAULT_SETTINGS, getDatabase } from '@/database/db';
import { AppSettings, BusinessProfile } from '@/types/receipt';

interface SettingsState {
  settings: AppSettings;
  isLoading: boolean;
  loadSettings: () => Promise<void>;
  updateSettings: (partial: Partial<AppSettings>) => Promise<void>;
  updateBusinessProfile: (profile: BusinessProfile) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  isLoading: false,

  loadSettings: async () => {
    set({ isLoading: true });
    try {
      const db = await getDatabase();
      const row = await db.getFirstAsync<{ value: string }>(
        'SELECT value FROM settings WHERE key = ?',
        ['app_settings']
      );
      if (row?.value) {
        const parsed = JSON.parse(row.value) as AppSettings;
        set({ settings: { ...DEFAULT_SETTINGS, ...parsed }, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  updateSettings: async (partial) => {
    const next = { ...get().settings, ...partial };
    const db = await getDatabase();
    await db.runAsync(
      'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
      ['app_settings', JSON.stringify(next)]
    );
    set({ settings: next });
  },

  updateBusinessProfile: async (businessProfile) => {
    await get().updateSettings({ businessProfile });
  },
}));
