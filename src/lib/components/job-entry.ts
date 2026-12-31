/** State is owned by the application, not by the entry. */
export type JobState =
  | "queued"
  | "running"
  | "succeeded"
  | "failed"
  | "cancelled"
  | "needs-attention"
  | "uncertain";

export const jobStateLabels: Record<JobState, string> = {
  queued: "Queued",
  running: "Running",
  succeeded: "Succeeded",
  failed: "Failed",
  cancelled: "Cancelled",
  "needs-attention": "Needs attention",
  uncertain: "Outcome uncertain",
};
