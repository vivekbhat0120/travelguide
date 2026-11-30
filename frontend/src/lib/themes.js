// Available themes. Colours here are only used for the picker swatches and the
// browser theme-color meta tag — the actual palette lives in _base.scss.
export const THEMES = [
  {
    id: "light",
    labelKey: "theme.light",
    icon: "sun",
    swatch: "#f7f8f5",
    accent: "#0f766e",
    meta: "#f7f8f5",
  },
  {
    id: "dark",
    labelKey: "theme.dark",
    icon: "moon",
    swatch: "#0a1215",
    accent: "#3dd6bf",
    meta: "#0a1215",
  },
  {
    id: "sepia",
    labelKey: "theme.sepia",
    icon: "coffee",
    swatch: "#f6f1e8",
    accent: "#a15c17",
    meta: "#f6f1e8",
  },
  {
    id: "ocean",
    labelKey: "theme.ocean",
    icon: "compass",
    swatch: "#f2f7fb",
    accent: "#0e7490",
    meta: "#f2f7fb",
  },
  {
    id: "lavender",
    labelKey: "theme.lavender",
    icon: "sparkles",
    swatch: "#f7f5fb",
    accent: "#6d28d9",
    meta: "#f7f5fb",
  },
];

export const THEME_IDS = THEMES.map((theme) => theme.id);

export const THEME_META_COLORS = THEMES.reduce((colors, theme) => {
  colors[theme.id] = theme.meta;
  return colors;
}, {});
