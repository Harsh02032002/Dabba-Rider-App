// NearCart Rider Brand Design System
// Matches NearCart Web (globals.css & constants/colors.ts)

export const Colors = {
  // Brand Accents
  primary: '#108910',              // Bright Emerald Green (Main CTA / Active status)
  primaryHover: '#0B5E0B',         // Deep green for pressed/hover states
  primaryForeground: '#FFFFFF',    // White text on primary buttons
  accent: '#108910',
  accentForeground: '#FFFFFF',
  
  // Surfaces & Backgrounds
  background: '#F7F5F0',           // Signature Warm Cream background
  creamDeep: '#EFE9DC',            // Deeper cream for borders/secondary tiles
  card: '#FFFFFF',                 // Clean white card surfaces
  cardForeground: '#14231C',       // NearCart dark ink text
  
  // Ink & Headers
  darkGreen: '#003D29',            // Deep Forest Green (Top bar, section titles)
  foreground: '#14231C',           // Charcoal/dark green body text
  
  // Supporting Tints
  secondary: '#E3F2E3',            // Very soft light green tint (chips, badge backgrounds)
  secondaryForeground: '#003D29',  // Forest green text on light badges
  
  // Neutrals & Borders
  muted: '#E8EAF0',                // Divider & inactive input lines
  mutedForeground: '#6B7280',      // Subtitle / helper text
  border: '#E2E4EA',               // Clean hairline borders
  
  // Status Colors
  online: '#108910',               // Online indicator
  offline: '#9CA3AF',              // Offline / gray indicator
  success: '#108910',              // Task complete / success
  successForeground: '#FFFFFF',
  warning: '#F59E0B',              // Alerts / KYC Pending
  warningForeground: '#FFFFFF',
  destructive: '#EF4444',          // Cancelled / rejection / errors
  destructiveForeground: '#FFFFFF',
  
  // Map Elements
  pickupMarker: '#003D29',         // Forest green marker for store pickup
  dropMarker: '#108910',           // Emerald marker for customer drop
};

export const DarkColors = {
  background: '#0D1410',
  foreground: '#F0F5F2',
  card: '#16221B',
  cardForeground: '#F0F5F2',
  primary: '#108910',
  primaryForeground: '#FFFFFF',
  accent: '#108910',
  accentForeground: '#FFFFFF',
  darkGreen: '#075E3A',
  secondary: '#1A2E23',
  secondaryForeground: '#A3E3B5',
  muted: '#233328',
  mutedForeground: '#8E9C93',
  border: '#233328',
  online: '#108910',
  offline: '#6B7280',
  success: '#108910',
  warning: '#F59E0B',
  destructive: '#DC2626',
  destructiveForeground: '#FFFFFF',
  creamDeep: '#1E2C22',
  pickupMarker: '#075E3A',
  dropMarker: '#108910',
};

export const theme = Colors;
