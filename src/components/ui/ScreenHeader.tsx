import React, {type ReactNode} from 'react';
import {View} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import AppText from './Text';
import {TVFocusable} from '../tv';
import {useM3Colors} from '../../theme/M3PaletteContext';
import {isTV} from '../../lib/tv';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  /** Shows a back chevron when provided. */
  onBack?: () => void;
  /** Right-side actions (icon buttons). */
  right?: ReactNode;
}

/**
 * Large-title header used by every redesigned screen, iOS style: a quiet back
 * chevron, a big tight-tracked title and an optional subtitle.
 */
const ScreenHeader = ({title, subtitle, onBack, right}: ScreenHeaderProps) => {
  const colors = useM3Colors();
  const padding = isTV ? 32 : 20;
  return (
    <View style={{paddingHorizontal: padding, paddingBottom: 12, paddingTop: 8}}>
      <View style={{alignItems: 'center', flexDirection: 'row', minHeight: 40}}>
        {onBack ? (
          <TVFocusable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={onBack}
            borderRadius={20}
            style={{
              alignItems: 'center',
              height: 40,
              justifyContent: 'center',
              marginLeft: -8,
              width: 40,
            }}>
            <MaterialCommunityIcons
              name="chevron-left"
              size={30}
              color={colors.primary}
            />
          </TVFocusable>
        ) : null}
        <View style={{flex: 1}} />
        {right}
      </View>
      <AppText
        role="headlineLargeEmphasized"
        numberOfLines={1}
        style={{color: colors.onBackground, fontWeight: '800', letterSpacing: -0.8}}>
        {title}
      </AppText>
      {subtitle ? (
        <AppText
          role="bodyMedium"
          style={{color: colors.onSurfaceVariant, marginTop: 2}}>
          {subtitle}
        </AppText>
      ) : null}
    </View>
  );
};

export default React.memo(ScreenHeader);
