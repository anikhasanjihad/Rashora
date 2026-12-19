import React, {useState} from 'react';
import {Platform, Pressable, ToastAndroid, View} from 'react-native';
import {isDynamicColorAvailable} from '@expo/ui/jetpack-compose';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import useThemeStore from '../../../lib/zustand/themeStore';
import {M3_SEEDS} from '../../../theme/seeds';
import {useM3Colors} from '../../../theme/M3PaletteContext';
import AppText from '../../../components/ui/Text';
import Surface from '../../../components/ui/Surface';
import SettingsSwitchRow from '../../../components/ui/SettingsSwitchRow';
import {setLauncherIcon, type LauncherIcon} from '../../../lib/launcherIcon';
import {settingsStorage} from '../../../lib/storage';
import {TVFocusable} from '../../../components/tv/TVFocusable';
import {isTV} from '../../../lib/tv';

const LAUNCHER_ICONS: Array<{id: LauncherIcon; label: string; color: string}> =
  [
    {id: 'white', label: 'White', color: '#FFFFFF'},
    {id: 'tomato', label: 'Tomato', color: '#FF6347'},
    {id: 'gray', label: 'Gray', color: '#9E9E9E'},
    {id: 'blue', label: 'Blue', color: '#2196F3'},
    {id: 'lavender', label: 'Lavender', color: '#B2A4D4'},
  ];

const AppearancePreference = () => {
  const source = useThemeStore(state => state.source);
  const setSource = useThemeStore(state => state.setSource);
  const mode = useThemeStore(state => state.mode);
  const setMode = useThemeStore(state => state.setMode);
  const primary = useThemeStore(state => state.primary);
  const setPrimary = useThemeStore(state => state.setPrimary);
  const colors = useM3Colors();
  const [launcherIcon, setSelectedLauncherIcon] = useState<LauncherIcon>(() =>
    settingsStorage.getLauncherIcon(),
  );
  const [dynamicInfoAccentEnabled, setDynamicInfoAccentEnabled] = useState(() =>
    settingsStorage.isDynamicInfoAccentEnabled(),
  );

  const wallpaperActive = source === 'wallpaper';

  return (
    <View className="mb-6">
      <AppText role="labelLarge" className="mb-3 text-m3-on-surface-variant">
        Theme
      </AppText>
      <Surface level="low" className="mb-6 overflow-hidden">
        <View className="flex-row gap-2 p-3">
          {(
            [
              {id: 'dark', label: 'Dark', icon: 'weather-night'},
              {id: 'light', label: 'Light', icon: 'white-balance-sunny'},
              {id: 'system', label: 'System', icon: 'cellphone-cog'},
            ] as const
          ).map(option => {
            const active = mode === option.id;
            return (
              <TVFocusable
                key={option.id}
                testID={`appearance-mode-${option.id}`}
                accessibilityRole="button"
                accessibilityState={{selected: active}}
                onPress={() => setMode(option.id)}
                borderRadius={14}
                style={{
                  alignItems: 'center',
                  backgroundColor: active
                    ? colors.primary
                    : colors.surfaceContainerHigh,
                  borderRadius: 14,
                  flex: 1,
                  paddingVertical: 14,
                }}>
                <MaterialCommunityIcons
                  name={option.icon}
                  size={22}
                  color={active ? colors.onPrimary : colors.onSurfaceVariant}
                />
                <AppText
                  role="labelLarge"
                  style={{
                    color: active ? colors.onPrimary : colors.onSurface,
                    fontWeight: '600',
                    marginTop: 6,
                  }}>
                  {option.label}
                </AppText>
              </TVFocusable>
            );
          })}
        </View>
      </Surface>

      <AppText role="labelLarge" className="mb-3 text-m3-on-surface-variant">
        Accent
      </AppText>
      <Surface level="low" className="overflow-hidden">
        <TVFocusable
          testID="accent-source-hero"
          onPress={() => setSource('hero')}
          borderRadius={12}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            padding: 16,
          }}>
          <View
            className="mr-4 h-11 w-11 items-center justify-center rounded-2xl"
            style={{backgroundColor: colors.primaryContainer}}>
            <MaterialCommunityIcons
              name="movie-open-star-outline"
              size={22}
              color={colors.onPrimaryContainer}
            />
          </View>
          <View className="mr-4 flex-1 shrink">
            <AppText
              role="bodyLargeEmphasized"
              numberOfLines={1}
              className="text-m3-on-surface">
              Dynamic hero theme
            </AppText>
            <AppText
              role="bodySmall"
              numberOfLines={2}
              className="mt-1 text-m3-on-surface-variant">
              Accent colors adapt to the artwork on the home banner
            </AppText>
          </View>
          {source === 'hero' ? (
            <MaterialCommunityIcons
              name="check-circle"
              size={22}
              color={colors.primary}
            />
          ) : null}
        </TVFocusable>

        <View className="h-px bg-m3-outline-variant" />

        <TVFocusable
          testID="accent-source-wallpaper"
          disabled={!isDynamicColorAvailable}
          onPress={() => setSource('wallpaper')}
          borderRadius={12}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            padding: 16,
          }}>
          <View
            className="mr-4 h-11 w-11 items-center justify-center rounded-2xl"
            style={{backgroundColor: colors.tertiaryContainer}}>
            <MaterialCommunityIcons
              name="wallpaper"
              size={22}
              color={colors.onTertiaryContainer}
            />
          </View>
          <View className="mr-4 flex-1 shrink">
            <AppText
              role="bodyLargeEmphasized"
              numberOfLines={1}
              className="text-m3-on-surface">
              Wallpaper colors
            </AppText>
            <AppText
              role="bodySmall"
              numberOfLines={2}
              className="mt-1 text-m3-on-surface-variant">
              {isDynamicColorAvailable
                ? 'Match the system Material You palette'
                : 'Requires Android 12 or newer'}
            </AppText>
          </View>
          {wallpaperActive && isDynamicColorAvailable ? (
            <MaterialCommunityIcons
              name="check-circle"
              size={22}
              color={colors.primary}
            />
          ) : null}
        </TVFocusable>

        <View className="h-px bg-m3-outline-variant" />

        <View className="p-4">
          <AppText role="bodyLargeEmphasized" className="text-m3-on-surface">
            Static accent color
          </AppText>
          <AppText role="bodySmall" className="mt-1 text-m3-on-surface-variant">
            Pick one fixed accent that never changes with the banner
          </AppText>
          <View className="mt-4 flex-row flex-wrap gap-3">
            {M3_SEEDS.map(seed => {
              const isSelected =
                source === 'custom' &&
                primary.toLowerCase() === seed.color.toLowerCase();
              return (
                <TVFocusable
                  key={seed.color}
                  testID={`accent-seed-${seed.name}`}
                  accessibilityRole="button"
                  accessibilityLabel={`${seed.name} accent color`}
                  accessibilityState={{selected: isSelected}}
                  borderRadius={18}
                  onPress={() => {
                    setSource('custom');
                    setPrimary(seed.color);
                  }}
                  style={{
                    backgroundColor: seed.color,
                    borderColor: isSelected
                      ? colors.onSurface
                      : colors.outlineVariant,
                    borderRadius: 18,
                    borderWidth: isSelected ? 3 : 1,
                    height: 52,
                    width: 52,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  <MaterialCommunityIcons
                    name={isSelected ? 'check' : 'palette'}
                    size={22}
                    color={isSelected ? colors.scrim : '#17100F'}
                  />
                </TVFocusable>
              );
            })}
          </View>
        </View>

        <View className="h-px bg-m3-outline-variant" />

        {Platform.OS === 'android' ? (
          <View className="p-4">
            <AppText role="bodyLargeEmphasized" className="text-m3-on-surface">
              Launcher icon
            </AppText>
            <AppText
              role="bodySmall"
              className="mt-1 text-m3-on-surface-variant">
              {isTV
                ? 'Choose the icon color shown on your home screen. It applies after you leave Rashora.'
                : 'Choose the icon color shown on your home screen'}
            </AppText>
            <View className="mt-4 flex-row gap-3">
              {LAUNCHER_ICONS.map(icon => {
                const isSelected = launcherIcon === icon.id;
                return (
                  <TVFocusable
                    key={icon.id}
                    accessibilityRole="button"
                    accessibilityLabel={`${icon.label} launcher icon`}
                    accessibilityState={{selected: isSelected}}
                    borderRadius={18}
                    onPress={async () => {
                      try {
                        await setLauncherIcon(icon.id);
                        settingsStorage.setLauncherIcon(icon.id);
                        setSelectedLauncherIcon(icon.id);
                      } catch {
                        ToastAndroid.show('Could not change the launcher icon', ToastAndroid.LONG);
                      }
                    }}
                    style={{
                      alignItems: 'center',
                      backgroundColor: icon.color,
                      borderColor: isSelected
                        ? colors.onSurface
                        : colors.outlineVariant,
                      borderRadius: 18,
                      borderWidth: isSelected ? 3 : 1,
                      height: 52,
                      justifyContent: 'center',
                      width: 52,
                    }}>
                    <MaterialCommunityIcons
                      name={isSelected ? 'check' : 'rocket-launch-outline'}
                      size={22}
                      color={
                        isSelected
                          ? icon.id === 'white'
                            ? '#211F1E'
                            : colors.scrim
                          : icon.id === 'white'
                            ? '#211F1E'
                            : '#17100F'
                      }
                    />
                  </TVFocusable>
                );
              })}
            </View>
          </View>
        ) : null}

        <SettingsSwitchRow
          title="Dynamic info accent"
          description="Match the info page accent to each title's artwork"
          value={dynamicInfoAccentEnabled}
          onValueChange={enabled => {
            setDynamicInfoAccentEnabled(enabled);
            settingsStorage.setDynamicInfoAccentEnabled(enabled);
          }}
        />
      </Surface>
    </View>
  );
};

export default AppearancePreference;
