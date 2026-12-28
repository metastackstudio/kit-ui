import type { PreviewComponentMeta } from "../../types";

export default {
  title: "ColorInput",
  description:
    'Color field with three ways in: a well that opens the platform color picker, a hex text field, and optional quick-pick swatches. Use it wherever users choose a color, instead of a bare <input type="color">, which\u2026',
  docs: "components/color-input.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for ColorInput.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
