import type { SelectDropdownIndicatorTone, SelectDropdownIndicator, SelectDropdownOption } from "./select-dropdown.js";
export type { SelectDropdownIndicatorTone, SelectDropdownIndicator, SelectDropdownOption };
interface Props {
    value: string;
    options: SelectDropdownOption[];
    onchange: (value: string) => void;
    title?: string;
    disabled?: boolean;
    /** Keep the selection and focus while a form save is in flight. */
    busy?: boolean;
    /** Menu edge to align with the trigger. Keep the default `start` —
     * the menu clamps/flips itself when the viewport runs out of room. */
    align?: "start" | "end";
    class?: string;
}
declare const SelectDropdown: import("svelte").Component<Props, {}, "">;
type SelectDropdown = ReturnType<typeof SelectDropdown>;
export default SelectDropdown;
