import { Link } from "react-router-dom";
import {
  ArrowRight,
  Sparkles,
  Globe2,
  MessageCircle,
  TrendingUp,
  Target,
  BarChart3,
  Zap,
  CheckCircle2,
} from "lucide-react";
import { GlassCard } from "../components/Glasscard";
import { useLanguage } from "../context/LanguageContext";

export default function LandingPage() {
  const { t } = useLanguage();

  const features = [
    {
      icon: Sparkles,
      title: t("landingFeatureContentTitle"),
      description: t("featureContentDescription"),
      tag: t("featureCreateSmarter"),
    },
    {
      icon: Globe2,
      title: t("landingFeatureLocalReachTitle"),
      description: t("featureLocalReachDescription"),
      tag: t("featureSpeakLocally"),
    },
    {
      icon: Target,
      title: t("landingFeatureAudienceTitle"),
      description: t("featureAudienceDescription"),
      tag: t("featureReachRightPeople"),
    },
    {
      icon: MessageCircle,
      title: t("landingFeatureCampaignTitle"),
      description: t("featureCampaignDescription"),
      tag: t("featureLaunchInstantly"),
    },
    {
      icon: TrendingUp,
      title: t("landingFeatureGrowthTitle"),
      description: t("featureGrowthDescription"),
      tag: t("featureGrowContinuously"),
    },
    {
      icon: BarChart3,
      title: t("landingFeaturePerformanceTitle"),
      description: t("featurePerformanceDescription"),
      tag: t("featureMeasureGrowth"),
    },
  ];

  return (
    <main className="relative overflow-hidden">
      <section className="relative mx-auto flex min-h-[82vh] max-w-7xl items-center px-5 py-20 sm:px-8">
        <div className="relative z-10 max-w-4xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-teal-300/20 bg-teal-300/10 px-4 py-2 text-xs font-semibold tracking-wide text-teal-200">
            <Sparkles size={15} />
            {t("landingEyebrow")}
          </div>

          <h1 className="max-w-4xl text-5xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-7xl">
            {t("landingTitle")}
            <span className="block bg-gradient-to-r from-teal-200 via-teal-400 to-cyan-300 bg-clip-text text-transparent">
              {t("landingTitleAccent")}
            </span>
          </h1>

          <p className="mt-7 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
            {t("landingDescription")}
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link to="/register" className="btn btn-primary">
              {t("startGrowingFree")} <ArrowRight size={17} />
            </Link>
            <a href="#features" className="btn btn-secondary">
              {t("exploreFeatures")}
            </a>
          </div>

          <div className="mt-12 flex flex-wrap gap-x-7 gap-y-3 text-sm text-slate-400">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-teal-300" />
              {t("builtForSmallBusinesses")}
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-teal-300" />
              {t("multilingualCampaigns")}
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-teal-300" />
              {t("aiPoweredInsights")}
            </span>
          </div>
        </div>

        <div className="pointer-events-none absolute right-[-8%] top-[12%] hidden h-[520px] w-[520px] rounded-full border border-teal-300/10 lg:block">
          <div className="absolute inset-10 rounded-full border border-cyan-300/10" />
          <div className="absolute inset-20 rounded-full border border-teal-300/10" />
          <div className="absolute inset-0 animate-[spin_35s_linear_infinite] rounded-full border-t border-teal-300/40" />
          <div className="absolute left-1/2 top-1/2 flex h-36 w-36 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-teal-200/30 bg-teal-300/10 shadow-[0_0_100px_rgba(20,184,166,0.2)] backdrop-blur-xl">
            <Sparkles size={54} className="text-teal-200" />
          </div>
          <div className="absolute right-14 top-20 rounded-2xl border border-white/10 bg-slate-900/60 p-4 shadow-xl backdrop-blur-xl">
            <TrendingUp size={25} className="text-teal-300" />
            <p className="mt-2 text-xs text-slate-300">{t("growthStartsHere")}</p>
          </div>
          <div className="absolute bottom-20 left-5 rounded-2xl border border-white/10 bg-slate-900/60 p-4 shadow-xl backdrop-blur-xl">
            <Globe2 size={25} className="text-cyan-300" />
            <p className="mt-2 text-xs text-slate-300">{t("reachLocalAudiences")}</p>
          </div>
        </div>
      </section>

      <section id="features" className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-teal-300">
            {t("everythingInOnePlace")}
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-5xl">
            {t("marketingMade")}
            <span className="text-teal-300"> {t("effortless")}</span>
          </h2>
          <p className="mt-5 leading-7 text-slate-400">
            {t("landingFeaturesDescription")}
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <GlassCard
                key={feature.title}
                className="group h-full p-7 transition duration-300 hover:-translate-y-2"
                revealDelayMs={index * 70}
              >
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-teal-300/20 bg-teal-300/10 text-teal-200 transition group-hover:bg-teal-300/20">
                  <Icon size={23} />
                </div>
                <span className="text-xs font-semibold uppercase tracking-wider text-teal-300">
                  {feature.tag}
                </span>
                <h3 className="mt-3 text-xl font-bold text-white">
                  {feature.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-400">
                  {feature.description}
                </p>
              </GlassCard>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <GlassCard className="relative overflow-hidden p-8 text-center sm:p-14">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-teal-400/10 via-transparent to-cyan-400/10" />
          <div className="relative">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-teal-300/20 bg-teal-300/10 text-teal-200">
              <Zap size={27} />
            </div>
            <h2 className="mt-6 text-3xl font-bold text-white sm:text-4xl">
              {t("readyToGrowSmarter")}
            </h2>
            <p className="mx-auto mt-4 max-w-xl leading-7 text-slate-300">
              {t("readyToGrowDescription")}
            </p>
            <Link to="/register" className="btn btn-primary mt-8">
              {t("createFreeAccount")} <ArrowRight size={17} />
            </Link>
          </div>
        </GlassCard>
      </section>
    </main>
  );
}
