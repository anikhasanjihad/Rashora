import React, {useMemo} from 'react';
import {View, useColorScheme, type StyleProp, type ViewStyle} from 'react-native';
import {SystemBars} from 'react-native-edge-to-edge';
import {vars} from 'nativewind';
import {getMaterialColors} from '@expo/ui/jetpack-compose';
import {M3_COLOR_ROLES, roleToCssVar} from './colors';
import {
  createCoherentAccentRoles,
  DEFAULT_SEED,
  createCoherentAccentRolesLight,
  IOS_DARK,
  IOS_LIGHT,
  LEGACY_NEUTRAL_SURFACE_ROLES,
  LEGACY_NEUTRAL_SURFACE_ROLES_LIGHT,
} from './seeds';
import {M3HostThemeContext, M3PaletteContext} from './M3PaletteContext';
import {M3SchemeContext} from './M3SchemeContext';
import useThemeStore from '../lib/zustand/themeStore';
import useHeroAccentStore from '../lib/zustand/heroAccentStore';
import {normalizeHeroAccent} from './heroTheme';
import {useTweenedColor} from './useTweenedColor';

export const FIXED_THEME_PRIMARY = '#E4E4E4';

export type ThemeScheme = 'dark' | 'light';

interface M3ThemeProviderProps {
  children: React.ReactNode;
  /** Pins this subtree to a scheme, ignoring the user's appearance setting. */
  forceScheme?: ThemeScheme;
  /** False when the subtree sits in a list header and must size to content. */
  fill?: boolean;
  /** Whether this provider drives the status/navigation bar icon colors. */
  systemBars?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const M3ThemeProvider = ({
  children,
  forceScheme,
  fill = true,
  systemBars = true,
  style: styleOverride,
}: M3ThemeProviderProps) => {
  const mode = useThemeStore(state => state.mode);
  const systemScheme = useColorScheme();
  const scheme: ThemeScheme =
    forceScheme ??
    (mode === 'system' ? (systemScheme === 'light' ? 'light' : 'dark') : mode);
  const isLight = scheme === 'light';
  const primary = useThemeStore(state => state.primary);
  const source = useThemeStore(state => state.source);
  const heroAccent = useHeroAccentStore(state => state.accent);
  // Brand red until the first hero has been read, then ease into each hero's
  // colour so a carousel change never snaps the whole UI.
  const heroSeed = useTweenedColor(
    source === 'hero' && heroAccent
      ? normalizeHeroAccent(heroAccent, DEFAULT_SEED)
      : DEFAULT_SEED,
  );
  const palette = useMemo(() => {
    const generatedPalette = getMaterialColors({
      scheme,
      ...(source === 'custom' ? {seedColor: primary} : {}),
    });
    const accentFor = isLight
      ? createCoherentAccentRolesLight
      : createCoherentAccentRoles;
    const customAccentRoles =
      source === 'hero'
        ? accentFor(heroSeed)
        : source === 'custom' && primary.toUpperCase() === DEFAULT_SEED
          ? accentFor(DEFAULT_SEED)
          : {};
    if (isLight) {
      return {
        ...generatedPalette,
        ...customAccentRoles,
        ...LEGACY_NEUTRAL_SURFACE_ROLES_LIGHT,
        background: IOS_LIGHT.background,
        onBackground: IOS_LIGHT.label,
      } as const;
    }
    return {
      ...generatedPalette,
      ...customAccentRoles,
      ...LEGACY_NEUTRAL_SURFACE_ROLES,
      background: IOS_DARK.background,
      onBackground: IOS_DARK.label,
      onSurface: IOS_DARK.label,
      onSurfaceVariant: IOS_DARK.secondaryLabel,
      outline: IOS_DARK.chevron,
      outlineVariant: IOS_DARK.separator,
    } as const;
  }, [primary, source, heroSeed, scheme, isLight]);
  const hostTheme = useMemo(
    () => ({
      colorScheme: scheme,
      ...(source === 'custom'
        ? {seedColor: primary}
        : source === 'hero'
          ? {seedColor: heroSeed}
          : {}),
    }),
    [primary, source, heroSeed, scheme],
  );

  const style = useMemo(() => {
    const entries = M3_COLOR_ROLES.map(role => [
      roleToCssVar(role),
      palette[role],
    ]);
    return vars(Object.fromEntries(entries));
  }, [palette]);

  return (
    <M3HostThemeContext.Provider value={hostTheme}>
      <M3SchemeContext.Provider value={scheme}>
        <M3PaletteContext.Provider value={palette}>
          <View
            style={[
              fill ? {flex: 1} : null,
              // Only the outermost provider paints the canvas; pinned
              // sub-scopes stay transparent over their own content.
              forceScheme ? null : {backgroundColor: isLight ? IOS_LIGHT.background : '#000000'},
              style,
              styleOverride,
            ]}>
            {systemBars ? (
              <SystemBars style={isLight ? 'dark' : 'light'} />
            ) : null}
            {children}
          </View>
        </M3PaletteContext.Provider>
      </M3SchemeContext.Provider>
    </M3HostThemeContext.Provider>
  );
};

export {useM3Colors} from './M3PaletteContext';

/** Keeps a subtree dark (artwork-led screens, the player) in any appearance. */
export const DarkScope = ({
  children,
  fill = true,
  systemBars = true,
}: {
  children: React.ReactNode;
  fill?: boolean;
  systemBars?: boolean;
}) => (
  <M3ThemeProvider forceScheme="dark" fill={fill} systemBars={systemBars}>
    {children}
  </M3ThemeProvider>
);

/** Wraps a screen component so it always renders in the dark scheme. */
export function withDarkScope<P extends object>(
  Component: React.ComponentType<P>,
): React.ComponentType<P> {
  const Wrapped = (props: P) => (
    <DarkScope>
      <Component {...props} />
    </DarkScope>
  );
  Wrapped.displayName = `DarkScope(${Component.displayName ?? Component.name ?? 'Screen'})`;
  return Wrapped;
}
