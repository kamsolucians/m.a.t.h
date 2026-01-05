import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
  whatsappNumber: string;
  supportEmail: string;
  companyName: string;
  theme: 'light' | 'dark';
  updateSettings: (settings: Partial<SettingsState>) => void;
  toggleTheme: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      whatsappNumber: '1234567890', // Default mock number
      supportEmail: 'support@kamsolucians.com',
      companyName: 'KAMSolucians',
      theme: 'light',
      updateSettings: (newSettings) => set((state) => ({ ...state, ...newSettings })),
      toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
    }),
    {
      name: 'app-settings',
    }
  )
);
