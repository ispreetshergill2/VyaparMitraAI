import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { RefreshCw, ShieldCheck } from "lucide-react";
import type { BackendHealthStatus } from "../types/truthlens";

interface NavbarProps {
  health: BackendHealthStatus;
  onRefreshHealth: () => void;
}

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Dashboard", to: "/dashboard" },
  { label: "Results & Limits", to: "/results" },
];

/**
 * Responsive navigation with live /api/health status badge and
 * three-horizontal-lines to X mobile drawer animation.
 */
export const Navbar: React.FC<NavbarProps> = ({ health, onRefreshHealth }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // Close drawer automatically on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Support Escape key to close mobile navigation
  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  const statusDotClass =
    health.state === "online"
      ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.75)]"
      : health.state === "checking"
      ? "bg-amber-400 animate-pulse"
      : "bg-rose-500";

  const statusLabel =
    health.state === "online"
      ? "API Online"
      : health.state === "checking"
      ? "Checking API"
      : "API Offline";

  return (
    <header className="sticky top-0 z-40 w-full px-4 pt-4 sm:px-6">
      <nav
        aria-label="Primary navigation"
        className="glass-panel-strong mx-auto flex max-w-6xl items-center justify-between rounded-2xl px-4 py-3 sm:px-6"
      >
        {/* Brand Logo */}
        <Link
          to="/"
          className="group flex items-center gap-2.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0D9488] to-[#0F766E] text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight text-[#123C35]">
            TruthLens
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={[
                  "rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-150",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]",
                  active
                    ? "bg-[#CCFBF1]/80 font-semibold text-[#0F766E]"
                    : "text-[#475569] hover:bg-[#F0FAF7]/80 hover:text-[#123C35]",
                ].join(" ")}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Live /api/health Pill + Mobile Hamburger Button */}
        <div className="flex items-center gap-2.5">
          <div
            title={`${health.detail}${health.checkedAt ? ` (${health.checkedAt})` : ""}`}
            className="flex items-center gap-2 rounded-full border border-[#DCEFE9] bg-white/70 px-3 py-1.5 text-xs font-medium text-[#123C35]"
          >
            <span className={`h-2 w-2 rounded-full ${statusDotClass}`} />
            <span>{statusLabel}</span>
            <button
              type="button"
              onClick={onRefreshHealth}
              aria-label="Recheck backend health"
              className="ml-0.5 rounded-full p-0.5 text-[#64748B] transition hover:bg-[#CCFBF1] hover:text-[#0F766E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  health.state === "checking" ? "animate-spin" : ""
                }`}
              />
            </button>
          </div>

          {/* Hamburger-to-X toggle for mobile */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="flex h-10 w-10 flex-col items-center justify-center rounded-xl border border-[#DCEFE9] bg-white/70 text-[#123C35] transition hover:border-[#0D9488]/40 hover:bg-[#CCFBF1]/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] md:hidden"
          >
            <span
              className={`block h-0.5 w-5 rounded-full bg-current transition-all duration-300 ${
                menuOpen ? "translate-y-[6px] rotate-45" : ""
              }`}
            />
            <span
              className={`my-1 block h-0.5 w-5 rounded-full bg-current transition-all duration-200 ${
                menuOpen ? "opacity-0 scale-x-0" : "opacity-100"
              }`}
            />
            <span
              className={`block h-0.5 w-5 rounded-full bg-current transition-all duration-300 ${
                menuOpen ? "-translate-y-[6px] -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </nav>

      {/* Mobile Drawer with backdrop click-away and staggered link reveal */}
      {menuOpen && (
        <div className="fixed inset-0 z-30 md:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#123C35]/20 backdrop-blur-[2px] transition-opacity"
            onClick={() => setMenuOpen(false)}
          />
          <div
            id="mobile-nav-drawer"
            className="glass-panel-strong relative mx-4 mt-20 rounded-2xl p-4 shadow-xl"
          >
            <ul className="flex flex-col gap-1.5">
              {NAV_LINKS.map((item, idx) => {
                const active = location.pathname === item.to;
                return (
                  <li
                    key={item.to}
                    style={{ transitionDelay: `${idx * 45}ms` }}
                    className="transition-all duration-200"
                  >
                    <Link
                      to={item.to}
                      onClick={() => setMenuOpen(false)}
                      className={[
                        "flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition",
                        active
                          ? "bg-[#CCFBF1] font-semibold text-[#0F766E]"
                          : "text-[#123C35] hover:bg-[#F0FAF7]",
                      ].join(" ")}
                    >
                      <span>{item.label}</span>
                      <span className="text-xs text-[#64748B]">→</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </header>
  );
};