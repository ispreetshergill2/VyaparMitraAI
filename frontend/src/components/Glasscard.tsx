import React from "react";
import { useScrollReveal } from "../hooks/useScrollReveal";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  elevated?: boolean;
  interactive?: boolean;
  revealDelayMs?: number;
}

/**
 * Reusable frosted glass surface with optional scroll-triggered entrance reveal.
 */
export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = "",
  elevated = false,
  interactive = true,
  revealDelayMs = 0,
}) => {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${revealDelayMs}ms` }}
      className={[
        "reveal-item rounded-3xl",
        isVisible ? "is-visible" : "",
        elevated ? "glass-panel-strong" : "glass-panel",
        interactive ? "glass-hover" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </div>
  );
};