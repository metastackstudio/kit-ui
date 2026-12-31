export type { JobState } from "./job-entry.js";
import { type JobState } from "./job-entry.js";
interface Props {
    name: string;
    state: JobState;
    /** Override the visible state label for localization. */
    stateLabel?: string;
    detail?: string;
    progress?: {
        label: string;
        value?: number;
        max?: number;
        valueText?: string;
    };
    action?: {
        label: string;
        run: () => void;
    };
}
declare const JobEntry: import("svelte").Component<Props, {}, "">;
type JobEntry = ReturnType<typeof JobEntry>;
export default JobEntry;
