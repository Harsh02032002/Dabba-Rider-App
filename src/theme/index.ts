/**
 * NearCart Rider design tokens (SnapDoor Ecosystem).
 * Matches NearCart Web and SnapDoor Design System.
 */
import { Platform, TextStyle, ViewStyle } from 'react-native';

export const colors = {
  primary: '#108910',
  primaryPressed: '#0B5E0B',
  primaryDisabled: '#86D286',
  primarySoft: '#E3F2E3',
  primaryBorder: '#A3E3B5',
  brandGreen: '#108910',
  darkGreen: '#003D29',

  canvas: '#F7F5F0',
  surface: '#FFFFFF',
  surfaceMuted: '#EFE9DC',
  overlay: 'rgba(17, 17, 17, 0.5)',
  ink: '#14231C', // dark surfaces (offline state)

  text: '#14231C',
  textSecondary: '#5F6368',
  textTertiary: '#9AA0A6',
  textInverse: '#FFFFFF',

  border: '#E2E4EA',
  divider: '#E8EAF0',

  success: '#108910',
  successStrong: '#0B5E0B',
  successSoft: '#E3F2E3',
  warning: '#F59E0B',
  warningStrong: '#B45309',
  warningSoft: '#FFFBEB',
  danger: '#EF4444',
  dangerSoft: '#FEF2F2',
  info: '#2563EB',
  infoSoft: '#EFF6FF',
  rating: '#F5A623',
} as const;

/** Store / order status as seen by the rider */
export const storeStatus: Record<string, { bg: string; fg: string; label: string }> = {
  pending: { bg: '#FEF3C7', fg: '#92400E', label: 'Pending' },
  confirmed: { bg: '#DBEAFE', fg: '#1E40AF', label: 'Confirmed' },
  preparing: { bg: '#E9D5FF', fg: '#7C3AED', label: 'Packing' },
  ready: { bg: '#E3F2E3', fg: '#003D29', label: 'Ready for Pickup' },
  out_for_delivery: { bg: '#FED7AA', fg: '#EA580C', label: 'Out for Delivery' },
  delivered: { bg: '#D1FAE5', fg: '#065F46', label: 'Delivered' },
  cancelled: { bg: '#FEE2E2', fg: '#DC2626', label: 'Cancelled' },
};

// Aliased for compatibility
export const kitchenStatus = storeStatus;

export const spacing = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32, screen: 16 } as const;
export const radius = { sm: 8, md: 12, lg: 16, xl: 20, pill: 999 } as const;
export const sizes = { buttonHeight: 48, buttonHeightLg: 52, buttonHeightSm: 36, inputHeight: 48, iconButton: 40, headerHeight: 56 } as const;

const font = (size: number, lineHeight: number, weight: TextStyle['fontWeight']): TextStyle => ({
  fontSize: size,
  lineHeight,
  fontWeight: weight,
  color: colors.text,
});

export const type = {
  display: font(26, 32, '700'),
  title: font(20, 26, '700'),
  heading: font(17, 22, '600'),
  subheading: font(15, 20, '600'),
  body: font(15, 21, '400'),
  label: font(13, 18, '600'),
  small: font(13, 18, '400'),
  caption: { ...font(12, 16, '400'), color: colors.textSecondary } as TextStyle,
  overline: { ...font(11, 14, '600'), letterSpacing: 0.6, textTransform: 'uppercase', color: colors.textSecondary } as TextStyle,
  money: { ...font(15, 20, '700'), fontVariant: ['tabular-nums'] } as TextStyle,
};

const shadow = (elevation: number, opacity: number, radiusPx: number, offsetY: number): ViewStyle =>
  Platform.select({
    android: { elevation },
    default: { shadowColor: '#1A1A1A', shadowOpacity: opacity, shadowRadius: radiusPx, shadowOffset: { width: 0, height: offsetY } },
  }) as ViewStyle;

export const elevation = {
  card: shadow(1, 0.05, 6, 2),
  raised: shadow(4, 0.08, 12, 4),
  sticky: shadow(8, 0.1, 16, -4),
};

export const formatMoney = (amount: number | string | undefined | null) => {
  const n = Number(amount);
  if (!Number.isFinite(n)) return '₹0';
  return `₹${n % 1 === 0 ? n.toLocaleString('en-IN') : n.toFixed(2)}`;
};
