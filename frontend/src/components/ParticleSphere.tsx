import { useEffect, useRef } from "react";

interface ParticleSphereProps {
  mode?: "ambient" | "hero" | "loading";
  className?: string;
}

export default function ParticleSphere({
  mode = "ambient",
  className = "",
}: ParticleSphereProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const count = mode === "loading" ? 420 : mode === "hero" ? 300 : 190;
    const particles = Array.from({ length: count }, (_, i) => {
      const y = 1 - (i / (count - 1)) * 2;
      const radius = Math.sqrt(1 - y * y);
      const angle = Math.PI * (3 - Math.sqrt(5)) * i;

      return {
        x: Math.cos(angle) * radius,
        y,
        z: Math.sin(angle) * radius,
        size: 0.65 + Math.random() * 1.45,
        phase: Math.random() * Math.PI * 2,
      };
    });

    let frame = 0;
    let width = 0;
    let height = 0;
    let animation = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const draw = () => {
      if (!ctx) return;

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.39;
      const rotation = reducedMotion ? 0 : frame * 0.0025;

      // Soft spherical glow
      const glow = ctx.createRadialGradient(
        cx - radius * 0.22,
        cy - radius * 0.28,
        radius * 0.04,
        cx,
        cy,
        radius * 1.2
      );

      glow.addColorStop(0, "rgba(45,212,191,0.16)");
      glow.addColorStop(0.55, "rgba(20,184,166,0.07)");
      glow.addColorStop(1, "rgba(7,17,31,0)");

      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.2, 0, Math.PI * 2);
      ctx.fill();

      const cos = Math.cos(rotation);
      const sin = Math.sin(rotation);

      const projected = particles.map((p) => {
        const x = p.x * cos - p.z * sin;
        const z = p.x * sin + p.z * cos;
        const perspective = 2.5 / (2.5 - z * 0.55);

        return {
          x: cx + x * radius * perspective,
          y: cy + p.y * radius * perspective,
          depth: z,
          size: p.size * perspective,
          phase: p.phase,
        };
      }).sort((a, b) => a.depth - b.depth);

      projected.forEach((p) => {
        const opacity = 0.2 + ((p.depth + 1) / 2) * 0.72;
        const pulse = 0.8 + Math.sin(frame * 0.035 + p.phase) * 0.2;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * pulse, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(94,234,212,${opacity})`;
        ctx.fill();
      });

      // Fine orbit rings
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.32 + rotation * 0.3);
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.13, radius * 0.31, 0, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(94,234,212,0.17)";
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.restore();

      frame += reducedMotion ? 0 : 1;
      if (!reducedMotion) animation = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animation);
      observer.disconnect();
    };
  }, [mode]);

  return (
    <canvas
      ref={canvasRef}
      className={`particle-sphere particle-sphere-${mode} ${className}`}
      aria-hidden="true"
    />
  );
}
