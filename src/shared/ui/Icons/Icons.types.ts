import type { SvgProps } from 'react-native-svg';

export interface IconProps extends SvgProps {
  color?: string;
  size?: number;
}

export interface SolidIconProps extends IconProps {
  innerColor?: string;
}
