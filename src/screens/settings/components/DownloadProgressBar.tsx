import React from 'react';
import {DimensionValue, View} from 'react-native';
import {useM3Colors} from '../../../theme/M3PaletteContext';
import {withAlpha} from '../../../theme/heroTheme';

const DownloadProgressBar = ({
  progress,
  color,
}: {
  progress: number;
  color?: string;
}) => {
  const colors = useM3Colors();
  const width =
    `${Math.min(Math.max(progress, 0), 1) * 100}%` as DimensionValue;
  return (
    <View
      style={{
        backgroundColor: withAlpha(colors.onSurface, 0.12),
        borderRadius: 2,
        height: 3,
        overflow: 'hidden',
        width: '100%',
      }}>
      <View
        style={{
          backgroundColor: color ?? colors.primary,
          borderRadius: 2,
          height: 3,
          width,
        }}
      />
    </View>
  );
};

export default DownloadProgressBar;
