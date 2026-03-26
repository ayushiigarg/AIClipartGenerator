const tintColorLight = "#0a7ea4";

export const Colors = {
  light: {
    background: "#f8f9fb",
    foreground: "#1a1d23",
    primary: "#6ee7b7",
    primaryDark: "#34d399",
    secondary: "#f1f5f9",
    muted: "#f3f4f6",
    border: "#e5e7eb",
    card: "#ffffff",
    cardShadow: "rgba(0, 0, 0, 0.06)",
    textPrimary: "#111827",
    textSecondary: "#6b7280",
    textMuted: "#9ca3af",
    success: "#22c55e",
    error: "#ef4444",
    warning: "#f59e0b",
    tint: tintColorLight,
    icon: "#687076",
    tabIconDefault: "#687076",
    tabIconSelected: tintColorLight,
    skeletonBase: "#e5e7eb",
    skeletonHighlight: "#f3f4f6",
    overlay: "rgba(0, 0, 0, 0.4)",
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};

export const FontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 28,
  title: 32,
};

export const FontWeight = {
  regular: "400" as const,
  medium: "500" as const,
  semibold: "600" as const,
  bold: "700" as const,
};
