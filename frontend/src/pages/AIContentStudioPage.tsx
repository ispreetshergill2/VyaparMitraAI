
import { useEffect, useState } from "react";
import { useLanguage } from "../context/LanguageContext";
import {
  Copy,
  Sparkles,
  WandSparkles,
  LoaderCircle,
  History,
  Trash2,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import {
  getBusinessProfile,
  getBusinessProducts,
} from "../services/businessService";
import { generateMarketingContent } from "../services/aiService";
import {
  saveCampaign,
  getCampaigns,
  deleteCampaign,
} from "../services/campaignService";

import type {
  BusinessProfile,
  BusinessProduct,
} from "../services/businessService";
import type { Campaign } from "../services/campaignService";

export default function AIContentStudioPage() {
  const { t } = useLanguage();
  const { user } = useAuth();

  const [products, setProducts] = useState<BusinessProduct[]>([]);
  const [profile, setProfile] = useState<Partial<BusinessProfile>>({});
  const [productId, setProductId] = useState("");
  const [platform, setPlatform] = useState("Instagram");
  const [contentType, setContentType] = useState("Promotional Post");
  const [language, setLanguage] = useState("English");
  const [tone, setTone] = useState("Professional");
  const [objective, setObjective] = useState("");
  const [content, setContent] = useState("");
  const [provider, setProvider] = useState("");
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [error, setError] = useState("");
  const [historyError, setHistoryError] = useState("");
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [saving, setSaving] = useState(false);

  async function loadCampaignHistory() {
    if (!user) return;

    setHistoryLoading(true);
    setHistoryError("");

    try {
      const savedCampaigns = await getCampaigns(user.uid);
      setCampaigns(savedCampaigns);
    } catch (err) {
      setHistoryError(
        err instanceof Error
          ? err.message
          : t("loadCampaignError"),
      );
    } finally {
      setHistoryLoading(false);
    }
  }

  useEffect(() => {
    if (!user) return;

    Promise.all([
      getBusinessProfile(user.uid),
      getBusinessProducts(user.uid),
      getCampaigns(user.uid),
    ])
      .then(([business, items, savedCampaigns]) => {
        setProfile(business ?? {});
        setProducts(items);
        setCampaigns(savedCampaigns);
      })
      .catch(() => {
        setError(t("loadCampaignError"));
      });
  }, [user]);

  async function generateContent(event: React.FormEvent) {
    event.preventDefault();
    if (!user || loading) return;

    setLoading(true);
    setError("");
    setContent("");

    try {
      const result = await generateMarketingContent(
        user,
        { business_profile: profile, products },
        {
          product_id: productId || undefined,
          platform,
          content_type: contentType,
          language,
          tone,
          objective,
        },
      );

      setContent(result.content);
      setProvider(result.provider);

      setSaving(true);

      try {
        await saveCampaign(user.uid, {
          productId: productId || undefined,
          platform,
          contentType,
          language,
          tone,
          objective,
          content: result.content,
          provider: result.provider,
        });

        await loadCampaignHistory();
      } catch (saveError) {
        setError(
          `Content generated, but campaign could not be saved: ${
            saveError instanceof Error
              ? saveError.message
              : "Please try again."
          }`,
        );
      } finally {
        setSaving(false);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t("campaignSaveError"),
      );
    } finally {
      setLoading(false);
    }
  }

  function restoreCampaign(campaign: Campaign) {
    setContent(campaign.content);
    setProvider(campaign.provider);
    setProductId(campaign.productId ?? "");
    setPlatform(campaign.platform);
    setContentType(campaign.contentType);
    setLanguage(campaign.language);
    setTone(campaign.tone);
    setObjective(campaign.objective);
    setError("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function removeCampaign(campaignId: string) {
    if (!user) return;

    const confirmed = window.confirm(
      t("deleteCampaignConfirm"),
    );

    if (!confirmed) return;

    try {
      await deleteCampaign(user.uid, campaignId);
      setCampaigns((previous) =>
        previous.filter((campaign) => campaign.id !== campaignId),
      );
    } catch (err) {
      setHistoryError(
        err instanceof Error
          ? err.message
          : t("campaignSaveError"),
      );
    }
  }

  async function copyContent(text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      setError(t("copyContentError"));
    }
  }

  function formatDate(campaign: Campaign) {
    if (!campaign.createdAt?.seconds) return t("recentlySaved");

    return new Date(campaign.createdAt.seconds * 1000).toLocaleString();
  }

  return (
    <section className="ai-workspace content-studio-glass">
      <div className="ai-workspace-heading">
        <span className="dashboard-eyebrow">{t("createConnectGrow")}</span>
        <h1><WandSparkles size={27} /> {t("contentStudioTitle")}</h1>
        <p>
          Create platform-ready multilingual marketing content for your business.
        </p>
      </div>

      <div className="content-studio-grid">
        <form
          className="content-settings-panel glass-card"
          onSubmit={generateContent}
        >
          <h2><Sparkles size={19} /> {t("campaignSettings")}</h2>

          <label>{t("productOrService")}</label>
          <select value={productId} onChange={(e) => setProductId(e.target.value)}>
            <option value="">{t("allProductsGeneral")}</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>

          <label>{t("platform")}</label>
          <select value={platform} onChange={(e) => setPlatform(e.target.value)}>
            {["Instagram", "Facebook", "WhatsApp", "LinkedIn", "X"].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <label>{t("contentType")}</label>
          <select value={contentType} onChange={(e) => setContentType(e.target.value)}>
            {[
              "Promotional Post",
              "Product Launch",
              "Festival Campaign",
              "Story",
              "Advertisement",
            ].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <label>{t("contentLanguage")}</label>
          <select value={language} onChange={(e) => setLanguage(e.target.value)}>
            {["English", "Hindi", "Kannada", "Bengali", "Punjabi"].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <label>{t("contentTone")}</label>
          <select value={tone} onChange={(e) => setTone(e.target.value)}>
            {["Professional", "Friendly", "Creative", "Persuasive", "Fun"].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <label>{t("campaignObjective")}</label>
          <textarea
            value={objective}
            onChange={(e) => setObjective(e.target.value)}
            placeholder={t("objectivePlaceholder")}
            rows={3}
          />

          <button
            className="ai-generate-button"
            type="submit"
            disabled={loading || saving}
          >
            {loading || saving ? (
              <LoaderCircle className="ai-spinner" size={18} />
            ) : (
              <Sparkles size={18} />
            )}
            {loading
              ? t("creatingContent")
              : saving
                ? t("savingCampaign")
                : t("generateWithAI")}
          </button>
        </form>

        <div className="content-result-panel glass-card">
          <div className="content-result-heading">
            <div>
              <span className="dashboard-eyebrow">{t("yourCreativeSpace")}</span>
              <h2>{t("generatedCampaign")}</h2>
            </div>

            {content && (
              <button
                className="ai-copy-button"
                onClick={() => void copyContent(content)}
                type="button"
              >
                <Copy size={16} /> Copy
              </button>
            )}
          </div>

          {error && <p className="ai-error">{error}</p>}

          {content ? (
            <>
              <div className="generated-content glass-inner-card">
                {content}
              </div>
              <small className="ai-provider-label">
                Generated using {provider}
              </small>
            </>
          ) : (
            <div className="content-empty-state">
              <WandSparkles size={38} />
              <h3>{t("yourNextCampaign")}</h3>
              <p>
                Choose your campaign settings and generate content in your
                preferred language.
              </p>
            </div>
          )}
        </div>
      </div>

      <section className="campaign-history-panel glass-card">
        <div className="content-result-heading">
          <div>
            <span className="dashboard-eyebrow">{t("yourSavedWork")}</span>
            <h2><History size={20} /> {t("campaignHistory")}</h2>
            <p>{t("campaignHistoryDescription")}</p>
          </div>

          <button
            className="ai-copy-button"
            type="button"
            onClick={() => void loadCampaignHistory()}
            disabled={historyLoading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {historyError && <p className="ai-error">{historyError}</p>}

        {historyLoading ? (
          <p>{t("loadingCampaigns")}</p>
        ) : campaigns.length === 0 ? (
          <div className="content-empty-state">
            <History size={32} />
            <h3>{t("noSavedCampaigns")}</h3>
            <p>
              {t("savedCampaignsAppear")}
            </p>
          </div>
        ) : (
          <div className="campaign-history-list">
            {campaigns.map((campaign) => (
              <article className="campaign-history-card glass-inner-card" key={campaign.id}>
                <div className="campaign-history-details">
                  <h3>{campaign.contentType} · {campaign.platform}</h3>
                  <p>
                    {campaign.language} · {campaign.tone} · {campaign.provider}
                  </p>
                  <small>{formatDate(campaign)}</small>
                  <p className="campaign-history-preview">
                    {campaign.content.slice(0, 160)}
                    {campaign.content.length > 160 ? "..." : ""}
                  </p>
                </div>

                <div className="campaign-history-actions">
                  <button
                    type="button"
                    className="ai-copy-button"
                    onClick={() => restoreCampaign(campaign)}
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    className="ai-copy-button"
                    onClick={() => void copyContent(campaign.content)}
                  >
                    <Copy size={15} /> Copy
                  </button>
                  <button
                    type="button"
                    className="ai-copy-button"
                    onClick={() => void removeCampaign(campaign.id)}
                    aria-label={t("deleteCampaign")}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
