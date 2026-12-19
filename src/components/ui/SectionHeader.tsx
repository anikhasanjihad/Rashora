import React from 'react';
import {View} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import AppText from './Text';
import PressableScale from './PressableScale';
import {useM3Colors} from '../../theme/M3PaletteContext';
import {isTV} from '../../lib/tv';

/** Row title with an optional accent "See All" action. */
const SectionHeader = ({
  title,
  actionLabel = 'See All',
  onAction,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}) => {
  const colors = useM3Colors();
  return (
    <View
      style={{
        alignItems: 'baseline',
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
        paddingHorizontal: isTV ? 32 : 20,
      }}>
      <AppText
        role="titleLarge"
        style={{color: colors.onSurface, fontWeight: '700', letterSpacing: -0.4}}>
        {title}
      </AppText>
      {onAction ? (
        <PressableScale
          onPress={onAction}
          accessibilityRole="button"
          accessibilityLabel={`${actionLabel}: ${title}`}
          pressedScale={0.94}
          style={{alignItems: 'center', flexDirection: 'row'}}>
          <AppText
            role="labelLarge"
            style={{color: colors.primary, fontWeight: '600'}}>
            {actionLabel}
          </AppText>
          <MaterialCommunityIcons
            name="chevron-right"
            size={18}
            color={colors.primary}
          />
        </PressableScale>
      ) : null}
    </View>
  );
};

export default React.memo(SectionHeader);
