import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  FileImage,
  FileText,
  Film,
  Layers,
  ShieldAlert,
} from "lucide-react";
import { GlassCard } from "../components/Glasscard";
import type { BackendHealthStatus } from "../types/truthlens";

interface LandingPageProps {
  health: BackendHealthStatus;
}

export const LandingPage: React.FC<LandingPageProps> = ({ health }) => {
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 pt-8 pb-16 sm:px-6 sm:pt-12">
      <GlassCard elevated className="p-7 sm:p-12" revealDelayMs={0}>
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#DCEFE9] bg-white/75 px-3.5 py-1.5 text-xs font-semibold text-[#0F766E]">
            <Layers className="h-3.5 w-3.5 text-[#0D9488]" />
            <span>Media Authenticity & Claim Verification</span>
          </div>

          <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-[#123C35] sm:text-5xl">
            TruthLens
          </h1>
          <p className="mt-2 font-display text-xl font-bold text-[#0D9488] sm:text-2xl">
            Detect. Verify. Understand.
          </p>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#475569]">
            Inspect images and video frames for generation signals, verify
            suspicious claims against evidence, and review explicit limitations
            without synthetic scores or fabricated reports.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-2xl bg-[#0D9488] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0F766E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] focus-visible:ring-offset-2"
            >
              <span>Open Verification Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/results"
              className="inline-flex items-center gap-2 rounded-2xl border border-[#DCEFE9] bg-white/65 px-5 py-3.5 text-sm font-semibold text-[#123C35] transition hover:border-[#0D9488]/40 hover:bg-white/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
            >
              <span>Inspect Results & Limits</span>
            </Link>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
            <span>Backend health ({health.url}):</span>
            <span className="font-semibold text-[#123C35]">
              {health.detail}
            </span>
          </div>
        </div>
      </GlassCard>

      <section aria-labelledby="modules-heading" className="space-y-4">
        <div>
          <h2
            id="modules-heading"
            className="font-display text-2xl font-bold text-[#123C35]"
          >
            Three Distinct Verification Workflows
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            AI media detection and factual claim checking are kept separate so
            you never confuse synthetic visuals with false context.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <GlassCard className="p-6" revealDelayMs={50}>
            <FileImage className="h-6 w-6 text-[#0D9488]" />
            <h3 className="mt-4 font-display text-lg font-bold text-[#123C35]">
              Image Authenticity
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              Upload JPEG, PNG, WebP, or GIF files with instant local preview and
              validation before sending to the backend analysis endpoint.
            </p>
          </GlassCard>

          <GlassCard className="p-6" revealDelayMs={100}>
            <Film className="h-6 w-6 text-[#0D9488]" />
            <h3 className="mt-4 font-display text-lg font-bold text-[#123C35]">
              Video Frame Analysis
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              Upload short MP4, WebM, or MOV clips for frame-based inspection
              when video processing services are enabled on the server.
            </p>
          </GlassCard>

          <GlassCard className="p-6" revealDelayMs={150}>
            <FileText className="h-6 w-6 text-[#0D9488]" />
            <h3 className="mt-4 font-display text-lg font-bold text-[#123C35]">
              Claim Fact-Checking
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              Submit headlines or claims to inspect supporting evidence, source
              links, and confidence boundaries when fact-check APIs are wired.
            </p>
          </GlassCard>
        </div>
      </section>

      <GlassCard className="p-6 sm:p-8" revealDelayMs={180}>
        <div className="flex items-start gap-3.5">
          <ShieldAlert className="mt-1 h-5 w-5 shrink-0 text-[#0F766E]" />
          <div className="space-y-2 text-sm text-[#475569]">
            <h3 className="font-display text-lg font-bold text-[#123C35]">
              Transparent States Over Simulated Scores
            </h3>
            <p className="leading-relaxed">
              When an analysis route is not yet connected to a live model or
              fact-checking provider, TruthLens reports a clear{" "}
              <strong className="font-semibold text-[#123C35]">
                Not Configured
              </strong>{" "}
              status rather than inventing percentages, mock evidence, or fake
              citations.
            </p>
          </div>
        </div>
      </GlassCard>
    </div>
  );
};