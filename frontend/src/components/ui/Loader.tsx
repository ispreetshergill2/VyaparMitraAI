
import ParticleSphere from "../ParticleSphere";

interface LoaderProps {
  message?: string;
}

export default function Loader({
  message = "Loading VyaparMitra AI...",
}: LoaderProps) {
  return (
    <div className="brand-loader" role="status" aria-live="polite">
      <ParticleSphere mode="loading" className="brand-loader-sphere" />
      <div className="brand-loader-name">
        VyaparMitra<span>AI</span>
      </div>
      <p>{message}</p>
    </div>
  );
}

