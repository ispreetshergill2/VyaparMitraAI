import React from "react";
import { Server } from "lucide-react";
import { ImageAnalyzerCard } from "../components/ImageAnalyzerCard";
import { VideoAnalyzerCard } from "../components/VideoAnalyzerCard";
import { ClaimCheckerCard } from "../components/ClaimCheckerCard";
import { ResultsPanel } from "../components/ResultsPanel";
import type {
  BackendHealthStatus,
  VerificationResult,
} from "../types/truthlens";

interface DashboardPageProps {
  health: BackendHealthStatus;
  onRefreshHealth: () => void;
  results: VerificationResult[];
  onAddResult: (result: VerificationResult) => void;
  onClearResults: () => void;
  onNotify: (
    tone: "info" | "success" | "warning" | "error",
    title: string,
    description?: string
  ) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  health,
  onRefreshHealth,
  results,
  onAddResult,
  onClearResults,
  onNotify,
}) => {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 pt-7 pb-16 sm:px-6 sm:pt-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#123C35]">
            Verification Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Submit an image, video, or text claim. Every submission hits the
            FastAPI backend directly.
          </p>
        </div>

        <div className="glass-panel flex items-center gap-3 rounded-2xl px-4 py-2.5 text-xs">
          <Server className="h-4 w-4 text-[#0D9488]" />
          <div>
            <span className="font-semibold text-[#123C35]">{health.url}</span>
            <span className="mx-1.5 text-[#64748B]">·</span>
            <span className="text-[#475569]">{health.detail}</span>
          </div>
          <button
            type="button"
            onClick={onRefreshHealth}
            className="ml-1 rounded-lg bg-[#CCFBF1]/80 px-2.5 py-1 font-semibold text-[#0F766E] transition hover:bg-[#99F6E4]/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
          >
            Check
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <ImageAnalyzerCard onResult={onAddResult} onNotify={onNotify} />
        <VideoAnalyzerCard onResult={onAddResult} onNotify={onNotify} />
        <ClaimCheckerCard onResult={onAddResult} onNotify={onNotify} />
      </div>

      <ResultsPanel results={results} onClearResults={onClearResults} />
    </div>
  );
};