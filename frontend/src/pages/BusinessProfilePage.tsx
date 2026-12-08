import { useEffect, useState, type FormEvent } from "react";
import { useLanguage } from "../context/LanguageContext";
import { motion } from "framer-motion";
import { Save, BriefcaseBusiness, MapPin, Users, Mail, Phone } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  getBusinessProfile,
  saveBusinessProfile,
  type BusinessProfile,
} from "../services/businessService";

const emptyProfile: BusinessProfile = {
  businessName: "",
  industry: "",
  description: "",
  location: "",
  targetAudience: "",
  contactEmail: "",
  phone: "",
};

export default function BusinessProfilePage() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [profile, setProfile] = useState<BusinessProfile>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      if (!user) return;

      try {
        const data = await getBusinessProfile(user.uid);
        if (data) setProfile({ ...emptyProfile, ...data });
      } catch {
        setError(t("profileLoadError"));
      } finally {
        setLoading(false);
      }
    }

    void loadProfile();
  }, [user]);

  function updateField(field: keyof BusinessProfile, value: string) {
    setProfile((current) => ({ ...current, [field]: value }));
    setMessage("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      await saveBusinessProfile(user.uid, profile);
      setMessage(t("profileSaved"));
    } catch (err) {
      console.error("Business profile save failed:", err);
      setError(
        err instanceof Error
          ? `Save failed: ${err.message}`
          : t("profileSaveFailed")
      );
    } finally {
      setSaving(false);
    }
  }

  const fields: {
    key: keyof BusinessProfile;
    label: string;
    placeholder: string;
    icon: typeof BriefcaseBusiness;
  }[] = [
    { key: "businessName", label: t("businessName"), placeholder: t("businessNamePlaceholder"), icon: BriefcaseBusiness },
    { key: "industry", label: t("industry"), placeholder: t("industryPlaceholder"), icon: BriefcaseBusiness },
    { key: "location", label: t("businessLocation"), placeholder: t("businessLocationPlaceholder"), icon: MapPin },
    { key: "targetAudience", label: t("targetAudience"), placeholder: t("targetAudiencePlaceholder"), icon: Users },
    { key: "contactEmail", label: t("businessEmail"), placeholder: t("businessEmailPlaceholder"), icon: Mail },
    { key: "phone", label: t("contactNumber"), placeholder: t("contactNumberPlaceholder"), icon: Phone },
  ];

  if (loading) {
    return <div className="business-loading">Loading your business profile...</div>;
  }

  return (
    <motion.section
      className="business-page"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="business-page-heading">
        <span className="dashboard-eyebrow">{t("businessIdentityEyebrow")}</span>
        <h1>{t("businessTitle")}</h1>
        <p>{t("businessPageDescription")}</p>
      </div>

      <form className="business-form glass-panel" onSubmit={handleSubmit}>
        <div className="business-form-section">
          <div>
            <h2>{t("businessInformation")}</h2>
            <p>{t("businessInformationDescription")}</p>
          </div>

          <div className="business-fields-grid">
            {fields.map((field) => {
              const Icon = field.icon;
              return (
                <label className="business-field" key={field.key}>
                  <span>{field.label}</span>
                  <div className="business-input-wrap">
                    <Icon size={17} />
                    <input
                      value={profile[field.key]}
                      onChange={(event) => updateField(field.key, event.target.value)}
                      placeholder={field.placeholder}
                      required={["businessName", "industry", "contactEmail"].includes(field.key)}
                      type={field.key === "contactEmail" ? "email" : "text"}
                    />
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        <div className="business-form-section">
          <h2>{t("tellStory")}</h2>
          <p>{t("storyDifferent")}</p>
          <label className="business-field">
            <span>{t("businessDescriptionLabel")}</span>
            <textarea
              value={profile.description}
              onChange={(event) => updateField("description", event.target.value)}
              placeholder={t("businessDescriptionPlaceholder")}
              rows={5}
            />
          </label>
        </div>

        {message && <p className="business-success" role="status">{message}</p>}
        {error && <p className="business-error" role="alert">{error}</p>}

        <div className="business-form-actions">
          <span>{t("savedToAccount")}</span>
          <button className="dashboard-primary-button" type="submit" disabled={saving}>
            <Save size={17} />
            {saving ? t("saving") : t("saveBusinessProfile")}
          </button>
        </div>
      </form>
    </motion.section>
  );
}
