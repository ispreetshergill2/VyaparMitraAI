import ParticleSphere from "./ParticleSphere";

export default function AuroraBackground() {
  return (
    <div className="aurora-background" aria-hidden="true">
      <ParticleSphere mode="ambient" className="aurora-particle-layer" />
      <div className="aurora-orb aurora-orb-one" />
      <div className="aurora-orb aurora-orb-two" />
      <div className="aurora-orb aurora-orb-three" />

      <svg
        className="aurora-lines"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="marketAuroraOne" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#14B8A6" stopOpacity="0" />
            <stop offset="50%" stopColor="#14B8A6" stopOpacity=".28" />
            <stop offset="100%" stopColor="#5EEAD4" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="marketAuroraTwo" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0" />
            <stop offset="50%" stopColor="#14B8A6" stopOpacity=".20" />
            <stop offset="100%" stopColor="#5EEAD4" stopOpacity="0" />
          </linearGradient>

          <filter id="marketAuroraBlur">
            <feGaussianBlur stdDeviation="24" />
          </filter>
        </defs>

        <g filter="url(#marketAuroraBlur)" className="aurora-ribbon-a">
          <path
            d="M-100 280 C250 80 480 480 850 250 S1300 150 1550 260"
            fill="none"
            stroke="url(#marketAuroraOne)"
            strokeWidth="100"
          />
        </g>

        <g filter="url(#marketAuroraBlur)" className="aurora-ribbon-b">
          <path
            d="M-100 650 C280 400 600 850 950 590 S1300 480 1550 650"
            fill="none"
            stroke="url(#marketAuroraTwo)"
            strokeWidth="110"
          />
        </g>
      </svg>

      <div className="aurora-noise" />
    </div>
  );
}
