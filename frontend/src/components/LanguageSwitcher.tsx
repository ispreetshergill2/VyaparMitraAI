import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../context/LanguageContext";

export default function LanguageSwitcher() {
  const { language, setLanguage, languageOptions, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <span className="language-switcher" ref={wrapperRef}>
      <button
        type="button"
        className="language-switcher-trigger"
        title={t("language")}
        aria-label={t("language")}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((previous) => !previous)}
      >
        <span aria-hidden="true">🌐</span>
      </button>

      {open && (
        <div
          className="language-switcher-menu"
          role="listbox"
          aria-label={t("language")}
        >
          {languageOptions.map((item) => (
            <button
              type="button"
              role="option"
              aria-selected={language === item.code}
              className={`language-switcher-option ${
                language === item.code ? "active" : ""
              }`}
              key={item.code}
              onClick={() => {
                setLanguage(item.code as typeof language);
                setOpen(false);
              }}
            >
              <span>{item.native}</span>
              {language === item.code && <span aria-hidden="true">✓</span>}
            </button>
          ))}
        </div>
      )}
    </span>
  );
}
