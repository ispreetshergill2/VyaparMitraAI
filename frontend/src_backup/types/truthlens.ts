export type VerificationModality = "image" | "video" | "claim";

export type AnalysisStatus =
  | "idle"
  | "validating"
  | "submitting"
  | "not-configured"
  | "error"
  | "completed";

export interface SourceReference {
  title: string;
  url: string;
  publisher?: string;
}

export interface AnalysisFinding {
  label: string;
  detail: string;
}

/**
 * Honest verification report contract.
 * Never populates fabricated scores or synthetic findings when backend pipelines are unconfigured.
 */
export interface VerificationResult {
  id: string;
  modality: VerificationModality;
  submittedAt: string;
  subjectSummary: string;
  status: Exclude<AnalysisStatus, "idle" | "validating" | "submitting">;
  statusMessage: string;
  httpStatus?: number;
  endpointUsed: string;
  distinctionNote: string;
  findings: AnalysisFinding[];
  evidenceSummary: string;
  sources: SourceReference[];
  limitations: string[];
}

export interface BackendHealthStatus {
  state: "checking" | "online" | "offline";
  url: string;
  httpStatus?: number;
  detail: string;
  checkedAt?: string;
}

export interface ToastMessage {
  id: string;
  tone: "info" | "success" | "warning" | "error";
  title: string;
  description?: string;
}
