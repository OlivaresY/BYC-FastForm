import React from 'react';
import Svg, { Path } from 'react-native-svg';
import {
  SHARED_ICON_COLORS,
  SHARED_ICON_DEFAULTS,
  SHARED_ICON_PATHS,
} from './Icons.constants';
import type { IconProps } from './Icons.types';

export const RetryIcon = ({
  accessible = false,
  color = SHARED_ICON_COLORS.CORPORATE_RED,
  height,
  importantForAccessibility = 'no',
  size = SHARED_ICON_DEFAULTS.DEFAULT_SIZE,
  strokeWidth = SHARED_ICON_DEFAULTS.STROKE_WIDTH,
  width,
  ...rest
}: IconProps): React.JSX.Element => (
  <Svg
    accessible={accessible}
    fill='none'
    height={height ?? size}
    importantForAccessibility={importantForAccessibility}
    stroke={color}
    strokeLinecap='round'
    strokeLinejoin='round'
    strokeWidth={strokeWidth}
    viewBox={SHARED_ICON_DEFAULTS.VIEW_BOX}
    width={width ?? size}
    {...rest}
  >
    <Path d={SHARED_ICON_PATHS.RETRY_ARC_TOP} />
    <Path d={SHARED_ICON_PATHS.RETRY_ARROW_TOP} />
    <Path d={SHARED_ICON_PATHS.RETRY_ARC_BOTTOM} />
    <Path d={SHARED_ICON_PATHS.RETRY_ARROW_BOTTOM} />
  </Svg>
);
