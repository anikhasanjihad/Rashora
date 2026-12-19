import {create} from 'zustand';
import {persist, createJSONStorage} from 'zustand/middleware';
import {MMKVLoader} from 'react-native-mmkv-storage';
import {settingsStorage} from '../storage';

const storage = new MMKVLoader().initialize();

export type AccentSource = 'hero' | 'wallpaper' | 'custom';

export type AppearanceMode = 'dark' | 'light' | 'system';

export interface Theme {
  mode: AppearanceMode;
  setMode: (mode: AppearanceMode) => void;
  primary: string;
  isCustom: boolean;
  /** Where the palette comes from: the hero artwork, the device wallpaper or a curated seed. */
  source: AccentSource;
  setPrimary: (type: Theme['primary']) => void;
  setCustom: (isCustom: boolean) => void;
  setSource: (source: AccentSource) => void;
}

const useThemeStore = create<Theme>()(
  persist(
    set => ({
      primary: settingsStorage.getPrimaryColor(),
      isCustom: settingsStorage.isCustomTheme(),
      source: settingsStorage.getAccentSource(),
      mode: settingsStorage.getAppearanceMode(),
      setMode: (mode: AppearanceMode) => {
        set({mode});
        settingsStorage.setAppearanceMode(mode);
      },

      setPrimary: (primary: Theme['primary']) => {
        set({primary});
        settingsStorage.setPrimaryColor(primary);
      },
      setCustom: (isCustom: Theme['isCustom']) => {
        set({isCustom});
        settingsStorage.setCustomTheme(isCustom);
      },
      setSource: (source: AccentSource) => {
        set({source});
        settingsStorage.setAccentSource(source);
      },
    }),
    {
      name: 'theme-storage',
      //@ts-expect-error
      storage: createJSONStorage(() => storage),
      // Move people still on the old coral accent to the OTT red.
      merge: (persisted: unknown, current: Theme): Theme => {
        const merged = {...current, ...(persisted as Partial<Theme>)};
        if (merged.primary?.toUpperCase() === '#FF4457') {
          merged.primary = '#E50914';
        }
        return merged;
      },
    },
  ),
);

export default useThemeStore;
