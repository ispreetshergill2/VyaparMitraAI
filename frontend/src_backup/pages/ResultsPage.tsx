import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { ResultsPanel } from "../components/ResultsPanel";
import type { VerificationResult } from "../types/truthlens";

interface ResultsPageProps {
  results: VerificationResult[];
  onClearResults: () => void;
}

export const ResultsPage: React.FC<ResultsPageProps> = ({
  results,
  onClearResults,
}) => {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pt-7 pb-16 sm:px-6 sm:pt-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#123C35]">
            Results & Limitations
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Full session log of backend responses, explicit unconfigured
            statuses, and verification boundaries.
          </p>
        </div>

        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 rounded-xl border border-[#DCEFE9] bg-white/70 px-4 py-2.5 text-sm font-semibold text-[#123C35] transition hover:border-[#0D9488]/40 hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
        >
          <ArrowLeft className="h-4 w-4 text-[#0D9488]" />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      <ResultsPanel results={results} onClearResults={onClearResults} />
    </div>
  );
};