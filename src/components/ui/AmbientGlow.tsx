import React from 'react';
import {View, type StyleProp, type ViewStyle} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useM3Colors} from '../../theme/M3PaletteContext';
import {withAlpha} from '../../theme/heroTheme';

/**
 * Soft accent wash that fades into the background. Follows the Dynamic Hero
 * Theme because it reads `colors.primary`. One gradient, no blur: cheap.
 */
const AmbientGlow = ({
  height = 220,
  intensity = 0.2,
  style,
}: {
  height?: number;
  intensity?: number;
  style?: StyleProp<ViewStyle>;
}) => {
  const colors = useM3Colors();
  return (
    <View
      pointerEvents="none"
      style={[{height, left: 0, position: 'absolute', right: 0, top: 0}, style]}>
      <LinearGradient
        colors={[withAlpha(colors.primary, intensity), withAlpha(colors.primary, 0)]}
        style={{flex: 1}}
      />
    </View>
  );
};

export default React.memo(AmbientGlow);
