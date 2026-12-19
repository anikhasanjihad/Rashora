import React from 'react';
import {View} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import AppText from './Text';
import {useM3Colors} from '../../theme/M3PaletteContext';
import {withAlpha} from '../../theme/heroTheme';

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

/** Calm, accent-tinted empty state: round icon, title, one line of guidance. */
const EmptyState = ({
  icon,
  title,
  message,
  children,
}: {
  icon: IconName;
  title: string;
  message?: string;
  children?: React.ReactNode;
}) => {
  const colors = useM3Colors();
  return (
    <View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
        paddingVertical: 56,
      }}>
      <View
        style={{
          alignItems: 'center',
          backgroundColor: withAlpha(colors.primary, 0.16),
          borderRadius: 36,
          height: 72,
          justifyContent: 'center',
          marginBottom: 18,
          width: 72,
        }}>
        <MaterialCommunityIcons name={icon} size={34} color={colors.primary} />
      </View>
      <AppText
        role="titleMedium"
        style={{color: colors.onSurface, fontWeight: '700', textAlign: 'center'}}>
        {title}
      </AppText>
      {message ? (
        <AppText
          role="bodyMedium"
          style={{color: colors.onSurfaceVariant, marginTop: 6, textAlign: 'center'}}>
          {message}
        </AppText>
      ) : null}
      {children}
    </View>
  );
};

export default React.memo(EmptyState);
