import { Link } from "react-router-dom";
import { Sparkles, ArrowRight } from "lucide-react";
import LanguageSwitcher from "./LanguageSwitcher";
import { useLanguage } from "../context/LanguageContext";

export default function Navbar() {
  const { t } = useLanguage();

  return (
    <header className="sticky top-0 z-50 px-4 pt-4 sm:px-6">
      <nav className="glass-panel-strong mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-5 py-3">
        <Link to="/" className="flex items-center gap-2.5 font-bold text-lg">
          <span className="brand-icon">
            <Sparkles size={19} />
          </span>
          VyaparMitra<span style={{ color: "#5eead4" }}> AI</span>
        </Link>

        <div className="hidden items-center gap-7 text-sm text-slate-300 md:flex">
          <a href="#features">{t("navFeatures")}</a>
          <a href="#how-it-works">{t("navHowItWorks")}</a>
          <a href="#benefits">{t("navBenefits")}</a>
        </div>

        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <Link to="/login" className="hidden text-sm font-semibold sm:block">
            {t("signIn")}
          </Link>
          <Link to="/register" className="btn btn-primary">
            {t("getStarted")} <ArrowRight size={16} />
          </Link>
        </div>
      </nav>
    </header>
  );
}
