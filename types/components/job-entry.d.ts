/** State is owned by the application, not by the entry. */
export type JobState = "queued" | "running" | "succeeded" | "failed" | "cancelled" | "needs-attention" | "uncertain";
export declare const jobStateLabels: Record<JobState, string>;
