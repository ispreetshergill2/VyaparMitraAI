import type { User } from "firebase/auth";
import type {
  BusinessProfile,
  BusinessProduct,
} from "./businessService";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export interface AIContext {
  business_profile: Partial<BusinessProfile>;
  products: BusinessProduct[];
}

async function postAIRequest<T>(
  user: User,
  endpoint: string,
  payload: Record<string, unknown>,
): Promise<T> {
  const token = await user.getIdToken(true);

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || `AI request failed (${response.status})`,
    );
  }

  return data as T;
}

export interface CopilotResponse {
  success: boolean;
  reply: string;
  provider: string;
}

export interface ContentResponse {
  success: boolean;
  content: string;
  provider: string;
}

export function askCopilot(
  user: User,
  context: AIContext,
  message: string,
) {
  return postAIRequest<CopilotResponse>(
    user,
    "/api/ai/copilot",
    { ...context, message },
  );
}

export function generateMarketingContent(
  user: User,
  context: AIContext,
  settings: {
    product_id?: string;
    platform: string;
    content_type: string;
    language: string;
    tone: string;
    objective: string;
  },
) {
  return postAIRequest<ContentResponse>(
    user,
    "/api/ai/content",
    { ...context, ...settings },
  );
}


export async function transcribeVoice(
  user: User,
  audio: Blob,
  language: string,
): Promise<string> {
  const token = await user.getIdToken(true);
  const formData = new FormData();

  const extension = audio.type.includes("mp4") ? "mp4" : "webm";
  formData.append("audio", audio, `growthpilot-recording.${extension}`);
  formData.append("language", language);

  const response = await fetch(`${API_BASE_URL}/api/ai/transcribe`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || `Transcription failed (${response.status})`);
  }

  if (!data.transcript?.trim()) {
    throw new Error("No speech was detected. Please try again.");
  }

  return data.transcript.trim();
}

export interface IntelligenceResponse {
  success: boolean;
  reply: string;
  provider: string;
  sources: { title: string; uri: string }[];
}

export async function requestBusinessIntelligence(
  user: User,
  payload: {
    mode: "market" | "action-plan";
    business_profile: Record<string, unknown>;
    products: Record<string, unknown>[];
    customers: Record<string, unknown>[];
    purchases: Record<string, unknown>[];
    question?: string;
    language: "en" | "hi" | "kn" | "bn" | "pa";
  },
): Promise<IntelligenceResponse> {
  return postAIRequest<IntelligenceResponse>(
    user,
    "/api/ai/intelligence",
    payload,
  );
}
