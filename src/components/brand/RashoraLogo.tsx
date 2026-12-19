import React from 'react';
import {type StyleProp, type ViewStyle} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import {
  LOGO_VIEWBOX,
  MARK_BOX,
  O_PLAY,
  R_BODY,
  R_PLAY,
  WORD_BODY,
} from './rashoraPaths';

export const BRAND_RED = '#E50914';

interface RashoraLogoProps {
  /** `mark` is the R with its play button; `wordmark` is the full "Rashora". */
  variant?: 'mark' | 'wordmark';
  /** Rendered height in dp. Width follows the artwork's aspect ratio. */
  height: number;
  /** Letterform color. */
  color?: string;
  /** Color of the play-button cut-outs. */
  accent?: string;
  style?: StyleProp<ViewStyle>;
}

// The source artwork is a traced outline; a hairline round stroke softens its
// stair-stepped edges at large sizes without visibly thickening the letters.
const SOFTEN = 2.4;

/** Vector Rashora logo. Crisp at any size, tintable for light and dark UI. */
const RashoraLogo = ({
  variant = 'wordmark',
  height,
  color = '#FFFFFF',
  accent = BRAND_RED,
  style,
}: RashoraLogoProps) => {
  const box = variant === 'mark' ? MARK_BOX : LOGO_VIEWBOX;
  const width = (height * box.width) / box.height;
  return (
    <Svg
      width={width}
      height={height}
      viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`}
      style={style}
      accessibilityRole="image"
      accessibilityLabel="Rashora">
      <Path
        d={R_BODY}
        fill={color}
        stroke={color}
        strokeWidth={SOFTEN}
        strokeLinejoin="round"
        fillRule="evenodd"
      />
      {variant === 'wordmark' ? (
        <Path
          d={WORD_BODY}
          fill={color}
          stroke={color}
          strokeWidth={SOFTEN}
          strokeLinejoin="round"
          fillRule="evenodd"
        />
      ) : null}
      <Path d={R_PLAY} fill={accent} />
      {variant === 'wordmark' ? <Path d={O_PLAY} fill={accent} /> : null}
    </Svg>
  );
};

export default React.memo(RashoraLogo);
