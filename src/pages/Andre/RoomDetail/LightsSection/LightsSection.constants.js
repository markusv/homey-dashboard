export const COLOR_SWATCHES = [
  { id: "white", label: "Hvit", color: "#f4f1ea", white: true },
  { id: "warm", label: "Varm hvit", color: "#f0c27a", white: true },
  { id: "red", label: "Rød", color: "#e53935" },
  { id: "green", label: "Grønn", color: "#43a047" },
  { id: "blue", label: "Blå", color: "#1e88e5" },
  { id: "purple", label: "Lilla", color: "#8e24aa" },
];

export const WLED_LOOKS = [
  { id: "solid", label: "Fast", capability: "wled_effect", value: "0" },
  { id: "rainbow", label: "Rainbow", capability: "wled_preset", value: "1" },
  {
    id: "colorwaves",
    label: "Colorwaves",
    capability: "wled_preset",
    value: "2",
  },
];
