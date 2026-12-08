import ParticleSphere from "../components/ParticleSphere";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { useLanguage } from "../context/LanguageContext";
import { registerUser } from "../services/authService";
import {
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  BrainCircuit,
  Code2,
  Zap,
} from "lucide-react";

const headline = ["The", "future", "of", "development", "is"];

export default function RegisterPage() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (password.length < 6) {
      setError(t("passwordMinLength"));
      return;
    }

    setLoading(true);

    try {
      await registerUser(name.trim(), email.trim(), password);
      navigate("/dashboard", { replace: true });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : t("unableToCreateAccount");

      setError(
        message.includes("auth/email-already-in-use")
          ? t("accountExists")
          : message
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page login-page register-page">
      <div className="auth-glow auth-glow-one" />
      <div className="auth-glow auth-glow-two" />

      <div className="flex items-center justify-between gap-4">
      <Link to="/" className="auth-brand">
        <span className="brand-icon">
          <Sparkles size={20} />
        </span>
        VyaparMitra<span>AI</span>
      </Link>
      <LanguageSwitcher />
      </div>

      <div className="login-layout register-layout">
        <section className="login-story">
          <div className="login-kicker">
            <span className="login-kicker-dot" />
            A NEW ERA OF CREATIVITY
          </div>

          <h1
            className="login-hero-title"
            aria-label="The future  of development  is human plus AI"
          >
            {headline.map((word, index) => (
              <span
                className="login-word"
                style={{ animationDelay: `${0.25 + index * 0.16}s` }}
                key={word}
              >
                {word}{"\u00A0"}
              </span>
            ))}
            <span className="login-human-ai">
              <span className="login-human">human</span>
              <span className="login-plus">+</span>
              <span className="login-ai">AI.</span>
            </span>
          </h1>

          <p className="login-story-description">
            Great ideas begin with people. Powerful possibilities emerge when
            human creativity meets artificial intelligence.
          </p>

          <div className="login-visual">
            <ParticleSphere mode="hero" className="auth-particle-sphere" />
            <div className="login-visual-orbit orbit-one" />
            <div className="login-visual-orbit orbit-two" />
            <div className="login-visual-core">
              <BrainCircuit size={38} />
            </div>
            <div className="login-floating-icon floating-code">
              <Code2 size={20} />
            </div>
            <div className="login-floating-icon floating-zap">
              <Zap size={20} />
            </div>
          </div>

          <div className="login-story-footer">
            <span>HUMAN CREATIVITY</span>
            <span className="login-footer-line" />
            <span>AI POSSIBILITY</span>
          </div>
        </section>

        <section className="auth-card login-card register-card">
          <div className="auth-heading">
            <span className="auth-eyebrow">{t("authGetStarted")}</span>
            <h2>{t("registerTitle")}</h2>
            <p>{t("registerDescription")}</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <label htmlFor="name">{t("yourName")}</label>
            <input
              id="name"
              type="text"
              placeholder={t("enterFullName")}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
            />

            <label htmlFor="email">{t("emailAddress")}</label>
            <input
              id="email"
              type="email"
              placeholder="you@business.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />

            <label htmlFor="password">{t("createPassword")}</label>
            <div className="password-wrapper">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder={t("atLeast6Characters")}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete="new-password"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? t("hidePassword") : t("showPassword")}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? t("creatingAccount") : t("createAccount")}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="auth-switch">
            {t("alreadyHaveAccount")} <Link to="/login">{t("signIn")}</Link>
          </p>
        </section>
      </div>

      <p className="auth-footer">
        {t("aiPoweredFooter")}
      </p>
    </main>
  );
}
