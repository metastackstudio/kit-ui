import type { PreviewComponentMeta } from "../../types";

export default {
  title: "NumberInput",
  description:
    "A numeric field built on TextInput, so it has the same sizes, border, sunken fill, focus ring, and invalid and disabled states. The bound value is a number, or null while the field is empty; it is never a string.",
  docs: "components/number-input.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for NumberInput.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
