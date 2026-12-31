interface Props {
    /** Accessible name; also visible unless showLabel is false. */
    label: string;
    /** Omit for indeterminate work. */
    value?: number;
    min?: number;
    max?: number;
    /** Human-readable value, shared by the visible text and accessibility tree. */
    valueText?: string;
    showLabel?: boolean;
    showValue?: boolean;
    status?: string;
}
declare const Progress: import("svelte").Component<Props, {}, "">;
type Progress = ReturnType<typeof Progress>;
export default Progress;
