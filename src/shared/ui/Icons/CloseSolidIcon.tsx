import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import {
  SHARED_ICON_COLORS,
  SHARED_ICON_DEFAULTS,
  SHARED_ICON_PATHS,
} from './Icons.constants';
import type { SolidIconProps } from './Icons.types';

export const CloseSolidIcon = ({
  accessible = false,
  color = SHARED_ICON_COLORS.CORPORATE_RED,
  height,
  importantForAccessibility = 'no',
  innerColor = SHARED_ICON_COLORS.INNER_WHITE,
  size = SHARED_ICON_DEFAULTS.DEFAULT_SIZE,
  strokeWidth = SHARED_ICON_DEFAULTS.INNER_STROKE_WIDTH,
  width,
  ...rest
}: SolidIconProps): React.JSX.Element => (
  <Svg
    accessible={accessible}
    fill='none'
    height={height ?? size}
    importantForAccessibility={importantForAccessibility}
    viewBox={SHARED_ICON_DEFAULTS.VIEW_BOX}
    width={width ?? size}
    {...rest}
  >
    <Circle
      cx={SHARED_ICON_DEFAULTS.CIRCLE_CENTER}
      cy={SHARED_ICON_DEFAULTS.CIRCLE_CENTER}
      fill={color}
      r={SHARED_ICON_DEFAULTS.CIRCLE_RADIUS}
    />
    <Path
      d={SHARED_ICON_PATHS.CLOSE_SOLID_FIRST}
      fill='none'
      stroke={innerColor}
      strokeLinecap='round'
      strokeLinejoin='round'
      strokeWidth={strokeWidth}
    />
    <Path
      d={SHARED_ICON_PATHS.CLOSE_SOLID_SECOND}
      fill='none'
      stroke={innerColor}
      strokeLinecap='round'
      strokeLinejoin='round'
      strokeWidth={strokeWidth}
    />
  </Svg>
);
