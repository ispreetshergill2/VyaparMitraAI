import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Info,
  Scale,
  Trash2,
} from "lucide-react";
import { GlassCard } from "./Glasscard";
import type { VerificationResult } from "../types/truthlens";

interface ResultsPanelProps {
  results: VerificationResult[];
  onClearResults: () => void;
}

export const ResultsPanel: React.FC<ResultsPanelProps> = ({
  results,
  onClearResults,
}) => {
  return (
    <GlassCard elevated className="p-6 sm:p-8" interactive={false}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFBF1]/80 px-3 py-1 text-xs font-semibold text-[#0F766E]">
            <Scale className="h-3.5 w-3.5" />
            <span>Verification & Limitation Log</span>
          </span>
          <h2 className="mt-2 font-display text-2xl font-bold text-[#123C35]">
            Analysis Status & Evidence
          </h2>
        </div>

        {results.length > 0 && (
          <button
            type="button"
            onClick={onClearResults}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCEFE9] bg-white/65 px-3 py-2 text-xs font-medium text-[#475569] transition hover:border-rose-200 hover:bg-rose-50/70 hover:text-rose-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear session log</span>
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DCEFE9] bg-white/40 p-8 text-center">
          <Info className="mx-auto mb-2.5 h-6 w-6 text-[#0D9488]" />
          <p className="font-display text-base font-semibold text-[#123C35]">
            No submissions recorded in this session yet
          </p>
          <p className="mx-auto mt-1 max-w-lg text-sm text-[#475569]">
            Upload an image or video, or enter a claim above. TruthLens displays
            actual backend responses and explicit not-configured states rather
            than synthetic scores or sample reports.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {results.map((item) => {
            const isCompleted = item.status === "completed";
            const badgeStyle = isCompleted
              ? "bg-emerald-100/90 text-emerald-900 border-emerald-200"
              : item.status === "not-configured"
              ? "bg-amber-100/90 text-amber-900 border-amber-200"
              : "bg-rose-100/90 text-rose-900 border-rose-200";

            const StatusIcon = isCompleted ? CheckCircle2 : AlertTriangle;

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-[#DCEFE9] bg-white/55 p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#DCEFE9]/80 pb-3.5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-[#CCFBF1] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-[#0F766E]">
                        {item.modality}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeStyle}`}
                      >
                        <StatusIcon className="h-3.5 w-3.5" />
                        <span>
                          {item.status === "not-configured"
                            ? "Not Configured"
                            : item.status === "completed"
                            ? "Backend Responded"
                            : "Request Error"}
                        </span>
                      </span>
                      {typeof item.httpStatus === "number" && (
                        <span className="text-xs text-[#64748B]">
                          HTTP {item.httpStatus} · {item.endpointUsed}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 font-display text-base font-bold text-[#123C35]">
                      {item.subjectSummary}
                    </h3>
                  </div>

                  <time
                    dateTime={item.submittedAt}
                    className="text-xs text-[#64748B]"
                  >
                    {new Date(item.submittedAt).toLocaleTimeString()}
                  </time>
                </div>

                <div className="mt-4 space-y-3 text-sm">
                  <p className="font-medium text-[#123C35]">
                    {item.statusMessage}
                  </p>
                  <p className="leading-relaxed text-[#475569]">
                    {item.evidenceSummary}
                  </p>

                  <div className="rounded-xl border border-[#DCEFE9] bg-[#F0FAF7]/75 p-3 text-xs leading-relaxed text-[#123C35]">
                    <span className="font-semibold text-[#0F766E]">
                      Scope boundary:{" "}
                    </span>
                    {item.distinctionNote}
                  </div>

                  {item.findings.length > 0 && (
                    <div>
                      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
                        Reported Findings
                      </h4>
                      <ul className="space-y-1.5">
                        {item.findings.map((f, idx) => (
                          <li
                            key={`${item.id}-f-${idx}`}
                            className="rounded-xl bg-white/65 px-3.5 py-2 text-xs text-[#123C35]"
                          >
                            <span className="font-semibold">{f.label}: </span>
                            <span className="text-[#475569]">{f.detail}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {item.sources.length > 0 && (
                    <div>
                      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
                        Sources
                      </h4>
                      <ul className="flex flex-col gap-1.5">
                        {item.sources.map((src, idx) => (
                          <li key={`${item.id}-s-${idx}`}>
                            <a
                              href={src.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D9488] underline-offset-2 hover:text-[#0F766E] hover:underline"
                            >
                              <span>{src.title}</span>
                              {src.publisher && (
                                <span className="text-[#64748B]">
                                  ({src.publisher})
                                </span>
                              )}
                              <ExternalLink className="h-3 w-3 shrink-0" />
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div>
                    <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                      Limitations & Confidence Boundaries
                    </h4>
                    <ul className="list-disc space-y-1 pl-5 text-xs text-[#475569]">
                      {item.limitations.map((lim, idx) => (
                        <li key={`${item.id}-l-${idx}`}>{lim}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </GlassCard>
  );
};