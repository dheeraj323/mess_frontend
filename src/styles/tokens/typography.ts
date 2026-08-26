/**
 * Global Typography Tokens
 * Defines font families, sizing scale, line heights, font weights, and letter spacing.
 */

export const typography = {
  fontFamily: {
    sans: "'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    mono: "'JetBrains Mono', monospace",
  },
  fontSize: {
    '3xs': ['0.625rem', { lineHeight: '0.875rem' }], // 10px
    '2xs': ['0.6875rem', { lineHeight: '1rem' }],    // 11px
    xs: ['0.75rem', { lineHeight: '1rem' }],         // 12px
    sm: ['0.875rem', { lineHeight: '1.25rem' }],     // 14px
    base: ['1rem', { lineHeight: '1.5rem' }],        // 16px
    lg: ['1.125rem', { lineHeight: '1.75rem' }],     // 18px
    xl: ['1.25rem', { lineHeight: '1.75rem' }],      // 20px
    '2xl': ['1.5rem', { lineHeight: '2rem' }],       // 24px
    '3xl': ['1.875rem', { lineHeight: '2.25rem' }],  // 30px
    '4xl': ['2.25rem', { lineHeight: '2.5rem' }],    // 36px
  },
  fontWeight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
  },
  letterSpacing: {
    tightest: '-0.03em',
    tight: '-0.02em',
    normal: '0em',
    wide: '0.025em',
    wider: '0.05em',
    widest: '0.1em',
  },
  variants: {
    h1: {
      fontSize: 'text-2xl sm:text-3xl lg:text-4xl',
      fontWeight: 'font-extrabold',
      lineHeight: 'leading-tight',
      letterSpacing: 'tracking-tight',
    },
    h2: {
      fontSize: 'text-xl sm:text-2xl',
      fontWeight: 'font-bold',
      lineHeight: 'leading-snug',
      letterSpacing: 'tracking-tight',
    },
    h3: {
      fontSize: 'text-lg sm:text-xl',
      fontWeight: 'font-bold',
      lineHeight: 'leading-snug',
      letterSpacing: 'tracking-tight',
    },
    h4: {
      fontSize: 'text-base sm:text-lg',
      fontWeight: 'font-semibold',
      lineHeight: 'leading-normal',
    },
    h5: {
      fontSize: 'text-sm sm:text-base',
      fontWeight: 'font-semibold',
      lineHeight: 'leading-normal',
    },
    h6: {
      fontSize: 'text-xs sm:text-sm',
      fontWeight: 'font-semibold',
      lineHeight: 'leading-normal',
    },
    body: {
      fontSize: 'text-sm sm:text-base',
      fontWeight: 'font-normal',
      lineHeight: 'leading-relaxed',
    },
    'body-small': {
      fontSize: 'text-xs sm:text-sm',
      fontWeight: 'font-normal',
      lineHeight: 'leading-normal',
    },
    caption: {
      fontSize: 'text-[11px] sm:text-xs',
      fontWeight: 'font-medium',
      lineHeight: 'leading-tight',
    },
    label: {
      fontSize: 'text-xs',
      fontWeight: 'font-bold',
      lineHeight: 'leading-none',
      letterSpacing: 'tracking-wider',
      textTransform: 'uppercase',
    },
    muted: {
      fontSize: 'text-xs sm:text-sm',
      fontWeight: 'font-normal',
      lineHeight: 'leading-normal',
    },
    link: {
      fontSize: 'text-sm',
      fontWeight: 'font-semibold',
      lineHeight: 'leading-normal',
    },
  },
} as const;

export type TypographyVariant = keyof typeof typography.variants;
