import React from 'react';
import { cn } from '@/lib/utils';
import { typography, TypographyVariant } from '@/styles/tokens/typography';

export interface TypographyProps extends React.HTMLAttributes<HTMLElement> {
  variant?: TypographyVariant;
  as?: React.ElementType;
  htmlFor?: string;
  color?:
    | 'primary'
    | 'secondary'
    | 'muted'
    | 'subtle'
    | 'inverse'
    | 'error'
    | 'success'
    | 'warning'
    | 'info';
  weight?: 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold';
  align?: 'left' | 'center' | 'right';
  truncate?: boolean;
}

const colorMap = {
  primary: 'text-slate-900',
  secondary: 'text-slate-700',
  muted: 'text-slate-500',
  subtle: 'text-slate-400',
  inverse: 'text-white',
  error: 'text-red-600',
  success: 'text-emerald-600',
  warning: 'text-amber-600',
  info: 'text-blue-600',
};

const weightMap = {
  normal: 'font-normal',
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold',
  extrabold: 'font-extrabold',
};

const alignMap = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

const defaultElementMap: Record<TypographyVariant, React.ElementType> = {
  h1: 'h1',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  h5: 'h5',
  h6: 'h6',
  body: 'p',
  'body-small': 'p',
  caption: 'span',
  label: 'label',
  muted: 'p',
  link: 'span',
};

export const Typography: React.FC<TypographyProps> = ({
  variant = 'body',
  as,
  color,
  weight,
  align,
  truncate = false,
  className,
  children,
  ...props
}) => {
  const Component = as || defaultElementMap[variant] || 'p';
  const variantStyles = typography.variants[variant];

  return (
    <Component
      className={cn(
        variantStyles.fontSize,
        weight ? weightMap[weight] : variantStyles.fontWeight,
        variantStyles.lineHeight,
        'letterSpacing' in variantStyles && variantStyles.letterSpacing,
        'textTransform' in variantStyles && variantStyles.textTransform,
        color ? colorMap[color] : variant === 'muted' ? 'text-slate-500' : 'text-slate-900',
        align && alignMap[align],
        truncate && 'truncate',
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
};
