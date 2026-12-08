import type {
  BackendHealthStatus,
  VerificationModality,
  VerificationResult,
} from "../types/truthlens";


const RAW_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || "http://localhost:8000";

export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

const ENDPOINTS: Record<VerificationModality, string> = {
  image: "/api/analyze/image",
  video: "/api/analyze/video",
  claim: "/api/check-claim",
};

const DISTINCTION_NOTES: Record<VerificationModality, string> = {
  image:
    "Media authenticity checks inspect visual/generation signals only and do not verify whether an image's real-world context or caption is true.",
  video:
    "Frame-based video checks examine visual signals across sampled frames; frame analysis alone does not establish factual truthfulness or full-clip integrity.",
  claim:
    "Claim verification evaluates factual assertions against external sources and does not detect AI-generated media or deepfakes.",
};

/**
 * Checks real liveness against GET /api/health without faking status.
 */
export async function checkBackendHealth(
  signal?: AbortSignal
): Promise<BackendHealthStatus> {
  const healthUrl = `${API_BASE_URL}/api/health`;
  const checkedAt = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  try {
    const response = await fetch(healthUrl, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal,
    });

    if (!response.ok) {
      return {
        state: "offline",
        url: healthUrl,
        httpStatus: response.status,
        detail: `Backend responded with HTTP ${response.status}`,
        checkedAt,
      };
    }

    let payloadDetail = "Connected to FastAPI health endpoint";
    try {
      const data = await response.json();
      if (data && typeof data === "object") {
        const statusText =
          typeof data.status === "string" ? data.status : "healthy";
        payloadDetail = `Health status: ${statusText}`;
      }
    } catch {
      // Non-JSON 200 body still confirms HTTP reachability
    }

    return {
      state: "online",
      url: healthUrl,
      httpStatus: response.status,
      detail: payloadDetail,
      checkedAt,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return {
        state: "offline",
        url: healthUrl,
        detail: "Health check cancelled",
        checkedAt,
      };
    }

    return {
      state: "offline",
      url: healthUrl,
      detail:
        err instanceof Error
          ? `Unable to reach backend (${err.message})`
          : "Unable to reach backend service",
      checkedAt,
    };
  }
}

function normalizeSources(
  raw: unknown
): { title: string; url: string; publisher?: string }[] {
  if (!Array.isArray(raw)) return [];

  return raw.flatMap((item) => {
    if (!item || typeof item !== "object") return [];

    const record = item as Record<string, unknown>;
    let validUrl: string | null = null;

    if (typeof record.url === "string") {
      const trimmed = record.url.trim();
      if (trimmed.length > 0) {
        validUrl = trimmed;
      }
    } else if (record.url instanceof URL) {
      const href = record.url.href.trim();
      if (href.length > 0) {
        validUrl = href;
      }
    }

    if (!validUrl) return [];

    const title =
      typeof record.title === "string" && record.title.trim().length > 0
        ? record.title.trim()
        : record.url instanceof URL
        ? record.url.toString().trim()
        : validUrl;

    const publisher =
      typeof record.publisher === "string" && record.publisher.trim().length > 0
        ? record.publisher.trim()
        : undefined;

    return [
      publisher !== undefined
        ? { title, url: validUrl, publisher }
        : { title, url: validUrl },
    ];
  });
}

function normalizeFindings(raw: unknown): { label: string; detail: string }[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === "object"
    )
    .map((item, idx) => ({
      label:
        typeof item.label === "string" && item.label.trim()
          ? item.label.trim()
          : `Signal ${idx + 1}`,
      detail:
        typeof item.detail === "string" && item.detail.trim()
          ? item.detail.trim()
          : "",
    }))
    .filter((f) => f.detail.length > 0);
}

function normalizeLimitations(raw: unknown, fallback: string[]): string[] {
  if (Array.isArray(raw)) {
    const cleaned = raw
      .map((entry) => (typeof entry === "string" ? entry.trim() : ""))
      .filter(Boolean);
    if (cleaned.length > 0) return cleaned;
  }
  return fallback;
}

/**
 * Sends genuine user input to the backend endpoint and reports real outcomes.
 * Never fabricates scores, evidence, or links when an endpoint is unimplemented (501/404) or offline.
 */
export async function submitVerificationRequest(params: {
  modality: VerificationModality;
  subjectSummary: string;
  file?: File;
  claimText?: string;
}): Promise<VerificationResult> {
  const { modality, subjectSummary, file, claimText } = params;
  const endpoint = ENDPOINTS[modality];
  const url = `${API_BASE_URL}${endpoint}`;
  const submittedAt = new Date().toISOString();
  const id = `${modality}-${Date.now()}`;

  const defaultLimitations = [
    "No model probability is treated as absolute proof of authenticity or fabrication.",
    "Backend analysis pipelines require real model/fact-check integration before returning findings.",
  ];

  try {
    const fetchOptions: RequestInit =
      modality === "claim"
        ? {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({ claim: claimText ?? "" }),
          }
        : (() => {
            const formData = new FormData();
            if (file) {
              formData.append("file", file);
            }
            return {
              method: "POST",
              headers: { Accept: "application/json" },
              body: formData,
            };
          })();

    const response = await fetch(url, fetchOptions);
    let data: Record<string, unknown> | null = null;

    try {
      const parsed = await response.json();
      if (parsed && typeof parsed === "object") {
        data = parsed as Record<string, unknown>;
      }
    } catch {
      data = null;
    }

    if (response.status === 501 || response.status === 404) {
      const backendDetail =
        (data && typeof data.detail === "string" && data.detail) ||
        (data && typeof data.message === "string" && data.message) ||
        `Endpoint ${endpoint} is not yet configured on the backend (HTTP ${response.status}).`;

      return {
        id,
        modality,
        submittedAt,
        subjectSummary,
        status: "not-configured",
        statusMessage: backendDetail,
        httpStatus: response.status,
        endpointUsed: endpoint,
        distinctionNote: DISTINCTION_NOTES[modality],
        findings: [],
        evidenceSummary:
          "No analysis executed: this verification backend route has not been connected to a live model or fact-checking service yet.",
        sources: [],
        limitations: [
          ...defaultLimitations,
          "Not-configured state prevents returning placeholder or synthetic scores.",
        ],
      };
    }

    if (!response.ok) {
      const errDetail =
        (data && typeof data.detail === "string" && data.detail) ||
        (data && typeof data.message === "string" && data.message) ||
        `Backend request failed with HTTP ${response.status}.`;

      return {
        id,
        modality,
        submittedAt,
        subjectSummary,
        status: "error",
        statusMessage: errDetail,
        httpStatus: response.status,
        endpointUsed: endpoint,
        distinctionNote: DISTINCTION_NOTES[modality],
        findings: [],
        evidenceSummary:
          "Request did not complete successfully; no verification findings were generated.",
        sources: [],
        limitations: defaultLimitations,
      };
    }

    // Parse genuine backend response fields if implemented
    const backendStatus =
      data && typeof data.status === "string" ? data.status.toLowerCase() : "";

    if (backendStatus === "not_configured" || backendStatus === "not-configured") {
      return {
        id,
        modality,
        submittedAt,
        subjectSummary,
        status: "not-configured",
        statusMessage:
          (data && typeof data.message === "string" && data.message) ||
          "Backend reported this feature is not configured.",
        httpStatus: response.status,
        endpointUsed: endpoint,
        distinctionNote: DISTINCTION_NOTES[modality],
        findings: [],
        evidenceSummary:
          "Backend confirmed the analysis pipeline is not configured yet.",
        sources: [],
        limitations: defaultLimitations,
      };
    }

    return {
      id,
      modality,
      submittedAt,
      subjectSummary,
      status: "completed",
      statusMessage:
        (data && typeof data.message === "string" && data.message) ||
        "Response received from backend.",
      httpStatus: response.status,
      endpointUsed: endpoint,
      distinctionNote: DISTINCTION_NOTES[modality],
      findings: normalizeFindings(data?.findings),
      evidenceSummary:
        (data && typeof data.summary === "string" && data.summary) ||
        (data && typeof data.evidence === "string" && data.evidence) ||
        "Backend returned a response without a formatted summary field.",
      sources: normalizeSources(data?.sources),
      limitations: normalizeLimitations(data?.limitations, defaultLimitations),
    };
  } catch (err) {
    return {
      id,
      modality,
      submittedAt,
      subjectSummary,
      status: "error",
      statusMessage:
        err instanceof Error
          ? `Network error reaching ${url}: ${err.message}`
          : `Network error reaching ${url}.`,
      endpointUsed: endpoint,
      distinctionNote: DISTINCTION_NOTES[modality],
      findings: [],
      evidenceSummary:
        "Could not reach the FastAPI backend. Confirm the server is running and CORS allows this origin.",
      sources: [],
      limitations: defaultLimitations,
    };
  }
}