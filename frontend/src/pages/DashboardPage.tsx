import ParticleSphere from "../components/ParticleSphere";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Bell,
  CheckCheck,
  Trash2,
  Bot,
  BriefcaseBusiness,
  ChevronRight,
  Compass,
  LayoutDashboard,
  Lightbulb,
  Megaphone,
  Package,
  Sparkles,
  Target,
  Users,
  WandSparkles,
  X,
  LogOut,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { logoutUser } from "../services/authService";
import {
  subscribeToNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  clearNotifications,
  deleteNotification,
  type AppNotification,
} from "../services/notificationService";
import BusinessProfilePage from "./BusinessProfilePage";
import ProductsPage from "./ProductsPage";
import AICopilotPage from "./AICopilotPage";
import AIContentStudioPage from "./AIContentStudioPage";
import CustomerGrowthPage from "./CustomerGrowthPage";
import ProfitAIPage from "./ProfitAIPage";
import ChallengesPage from "./ChallengesPage";
const features = [
  { name: "Overview", titleKey: "overview", descriptionKey: "dashboardNavOverviewDescription", icon: LayoutDashboard },
  { name: "Business Profile", titleKey: "businessProfile", descriptionKey: "dashboardNavBusinessProfileDescription", icon: BriefcaseBusiness },
  { name: "Products & Services", titleKey: "products", descriptionKey: "dashboardNavProductsDescription", icon: Package },
  { name: "AI Content Studio", titleKey: "contentStudio", descriptionKey: "dashboardNavContentStudioDescription", icon: WandSparkles },
  { name: "Campaign Planner", titleKey: "campaignPlanner", descriptionKey: "dashboardNavCampaignDescription", icon: Megaphone },
  { name: "Audience Insights", titleKey: "audienceInsights", descriptionKey: "dashboardNavAudienceDescription", icon: Users },
  { name: "Offers & Promotions", titleKey: "offers", descriptionKey: "dashboardNavOffersDescription", icon: Target },
  { name: "Analytics", titleKey: "analytics", descriptionKey: "dashboardNavAnalyticsDescription", icon: BarChart3 },
  { name: "ProfitAI Calculator", titleKey: "profitAI", descriptionKey: "profitAIDescription", icon: BarChart3 },
  { name: "GrowthPilot AI", titleKey: "growthPilot", descriptionKey: "dashboardNavGrowthPilotDescription", icon: Bot },
  { name: "Challenges", titleKey: "settings", descriptionKey: "dashboardNavSettingsDescription", icon: Target },
];

const cardTranslationKeys: Record<string, { title: string; description: string }> = {
  "Business Profile": { title: "businessProfile", description: "profileCardDescription" },
  "AI Content Studio": { title: "contentStudio", description: "contentCardDescription" },
  "Campaign Planner": { title: "campaignPlanner", description: "campaignCardDescription" },
  "Audience Insights": { title: "audienceInsights", description: "audienceCardDescription" },
};

const cards = [
  {
    title: "Business Profile",
    description: "Tell MarketMate about your business so AI can understand your goals.",
    icon: BriefcaseBusiness,
    number: "01",
  },
  {
    title: "AI Content Studio",
    description: "Turn your products and ideas into scroll-stopping marketing content.",
    icon: WandSparkles,
    number: "02",
  },
  {
    title: "Campaign Planner",
    description: "Discover campaign ideas designed around your audience.",
    icon: Megaphone,
    number: "03",
  },
  {
    title: "Audience Insights",
    description: "Learn who your customers are and what they respond to.",
    icon: Users,
    number: "04",
  },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeFeature, setActiveFeature] = useState("Overview");
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const notificationCopy = {
    en: {
      heading: "Notifications", markAll: "Mark all read", clear: "Clear all",
      empty: "You're all caught up.", unread: "unread",
      customer: "New customer added", purchase: "Purchase recorded",
      loyalty: "Loyalty points earned", offer: "Win-back offer created",
      customerMessage: "A new customer was added to your records.",
      purchaseMessage: "A customer purchase was recorded.",
      loyaltyMessage: "Loyalty points were earned from a purchase.",
      offerMessage: "A new win-back offer was created.",
      delete: "Delete notification", close: "Close notifications"
    },
    hi: {
      heading: "सूचनाएँ", markAll: "सभी पढ़ें", clear: "सभी हटाएँ",
      empty: "अभी कोई नई सूचना नहीं है।", unread: "अपठित",
      customer: "नया ग्राहक जोड़ा गया", purchase: "खरीद दर्ज की गई",
      loyalty: "लॉयल्टी पॉइंट मिले", offer: "वापसी ऑफ़र बनाया गया",
      customerMessage: "आपके रिकॉर्ड में नया ग्राहक जोड़ा गया।",
      purchaseMessage: "ग्राहक की खरीद दर्ज की गई।",
      loyaltyMessage: "खरीद पर लॉयल्टी पॉइंट मिले।",
      offerMessage: "नया वापसी ऑफ़र बनाया गया।",
      delete: "सूचना हटाएँ", close: "सूचनाएँ बंद करें"
    },
    kn: {
      heading: "ಅಧಿಸೂಚನೆಗಳು", markAll: "ಎಲ್ಲವನ್ನೂ ಓದಿದಂತೆ ಗುರುತಿಸಿ",
      clear: "ಎಲ್ಲವನ್ನೂ ತೆರವುಗೊಳಿಸಿ", empty: "ಹೊಸ ಅಧಿಸೂಚನೆಗಳಿಲ್ಲ.",
      unread: "ಓದದವು", customer: "ಹೊಸ ಗ್ರಾಹಕರನ್ನು ಸೇರಿಸಲಾಗಿದೆ",
      purchase: "ಖರೀದಿ ದಾಖಲಿಸಲಾಗಿದೆ", loyalty: "ಲಾಯಲ್ಟಿ ಪಾಯಿಂಟ್‌ಗಳು ದೊರೆತಿವೆ",
      offer: "ಮರುಗ್ರಾಹಕ ಆಫರ್ ರಚಿಸಲಾಗಿದೆ",
      customerMessage: "ನಿಮ್ಮ ದಾಖಲೆಗಳಿಗೆ ಹೊಸ ಗ್ರಾಹಕರನ್ನು ಸೇರಿಸಲಾಗಿದೆ.",
      purchaseMessage: "ಗ್ರಾಹಕರ ಖರೀದಿಯನ್ನು ದಾಖಲಿಸಲಾಗಿದೆ.",
      loyaltyMessage: "ಖರೀದಿಯಿಂದ ಲಾಯಲ್ಟಿ ಪಾಯಿಂಟ್‌ಗಳು ದೊರೆತಿವೆ.",
      offerMessage: "ಹೊಸ ಮರುಗ್ರಾಹಕ ಆಫರ್ ರಚಿಸಲಾಗಿದೆ.",
      delete: "ಅಧಿಸೂಚನೆಯನ್ನು ಅಳಿಸಿ", close: "ಅಧಿಸೂಚನೆಗಳನ್ನು ಮುಚ್ಚಿ"
    },
    bn: {
      heading: "বিজ্ঞপ্তি", markAll: "সব পড়া হয়েছে চিহ্নিত করুন",
      clear: "সব মুছুন", empty: "আপনি সব বিজ্ঞপ্তি দেখে ফেলেছেন।",
      unread: "অপঠিত", customer: "নতুন গ্রাহক যোগ হয়েছে",
      purchase: "কেনাকাটা নথিভুক্ত হয়েছে", loyalty: "লয়্যালটি পয়েন্ট অর্জিত",
      offer: "ফিরিয়ে আনার অফার তৈরি হয়েছে",
      customerMessage: "আপনার রেকর্ডে নতুন গ্রাহক যোগ হয়েছে।",
      purchaseMessage: "একটি গ্রাহক কেনাকাটা নথিভুক্ত হয়েছে।",
      loyaltyMessage: "কেনাকাটার জন্য লয়্যালটি পয়েন্ট পাওয়া গেছে।",
      offerMessage: "নতুন ফিরিয়ে আনার অফার তৈরি হয়েছে।",
      delete: "বিজ্ঞপ্তি মুছুন", close: "বিজ্ঞপ্তি বন্ধ করুন"
    },
    pa: {
      heading: "ਸੂਚਨਾਵਾਂ", markAll: "ਸਭ ਨੂੰ ਪੜ੍ਹਿਆ ਮੰਨੋ",
      clear: "ਸਭ ਸਾਫ਼ ਕਰੋ", empty: "ਤੁਸੀਂ ਸਾਰੀਆਂ ਸੂਚਨਾਵਾਂ ਦੇਖ ਲਈਆਂ ਹਨ।",
      unread: "ਨਾ-ਪੜ੍ਹੀਆਂ", customer: "ਨਵਾਂ ਗਾਹਕ ਜੋੜਿਆ ਗਿਆ",
      purchase: "ਖਰੀਦ ਦਰਜ ਕੀਤੀ ਗਈ", loyalty: "ਲਾਇਲਟੀ ਪੁਆਇੰਟ ਮਿਲੇ",
      offer: "ਵਾਪਸੀ ਪੇਸ਼ਕਸ਼ ਬਣਾਈ ਗਈ",
      customerMessage: "ਤੁਹਾਡੇ ਰਿਕਾਰਡ ਵਿੱਚ ਨਵਾਂ ਗਾਹਕ ਜੋੜਿਆ ਗਿਆ।",
      purchaseMessage: "ਗਾਹਕ ਦੀ ਖਰੀਦ ਦਰਜ ਕੀਤੀ ਗਈ।",
      loyaltyMessage: "ਖਰੀਦ ਲਈ ਲਾਇਲਟੀ ਪੁਆਇੰਟ ਮਿਲੇ।",
      offerMessage: "ਨਵੀਂ ਵਾਪਸੀ ਪੇਸ਼ਕਸ਼ ਬਣਾਈ ਗਈ।",
      delete: "ਸੂਚਨਾ ਮਿਟਾਓ", close: "ਸੂਚਨਾਵਾਂ ਬੰਦ ਕਰੋ"
    }
  } as const;

  const notificationText = notificationCopy[language] ?? notificationCopy.en;
  const unreadCount = notifications.filter(item => !item.read).length;

  useEffect(() => {
    if (!user?.uid) {
      setNotifications([]);
      return;
    }

    return subscribeToNotifications(
      user.uid,
      setNotifications,
      error => console.error("Notification listener error:", error)
    );
  }, [user?.uid]);

  async function handleMarkAllRead() {
    if (!user?.uid) return;
    try {
      await markAllNotificationsRead(user.uid);
    } catch (error) {
      console.error("Could not mark notifications as read:", error);
    }
  }

  async function handleClearNotifications() {
    if (!user?.uid) return;
    try {
      await clearNotifications(user.uid);
    } catch (error) {
      console.error("Could not clear notifications:", error);
    }
  }

  async function handleMarkRead(id: string) {
    if (!user?.uid) return;
    try {
      await markNotificationRead(user.uid, id);
    } catch (error) {
      console.error("Could not mark notification as read:", error);
    }
  }

  async function handleDeleteNotification(id: string) {
    if (!user?.uid) return;
    try {
      await deleteNotification(user.uid, id);
    } catch (error) {
      console.error("Could not delete notification:", error);
    }
  }

  function notificationTitle(type: AppNotification["type"]) {
    return notificationText[type];
  }

  function notificationMessage(type: AppNotification["type"]) {
    const messageKeys = {
      customer: "customerMessage",
      purchase: "purchaseMessage",
      loyalty: "loyaltyMessage",
      offer: "offerMessage"
    } as const;
    return notificationText[messageKeys[type]];
  }

  function notificationTime(item: AppNotification) {
    const date = item.createdAtMs
      ? new Date(item.createdAtMs)
      : item.createdAt?.toDate?.();

    if (!date || Number.isNaN(date.getTime())) return "";
    return date.toLocaleString(
      language === "hi" ? "hi-IN" :
      language === "kn" ? "kn-IN" :
      language === "bn" ? "bn-IN" :
      language === "pa" ? "pa-IN" : "en-IN",
      { dateStyle: "medium", timeStyle: "short" }
    );
  }

  async function handleLogout() {
    await logoutUser();
  }

  function selectFeature(name: string) {
    setActiveFeature(name);
    setMenuOpen(false);
  }

  const firstName = user?.displayName?.split(" ")[0] || "there";

  return (
    <main className="dashboard-page">
      <ParticleSphere mode="ambient" className="dashboard-particle-layer" />
      <div className="aurora-orb aurora-orb-one dashboard-orb" />
      <div className="aurora-orb aurora-orb-two dashboard-orb" />

      <header className="dashboard-header">
        <Link to="/dashboard" className="dashboard-logo">
          <span className="brand-icon"><Sparkles size={19} /></span>
          <span>VyaparMitra <span className="logo-ai">AI</span></span>
        </Link>

        <div className="dashboard-header-right">
  <span className="dashboard-user-email">{user?.email}</span>

  <LanguageSwitcher />

  <div className="notification-anchor">
    <button
      className="dashboard-icon-button notification-bell"
      aria-label={notificationText.heading}
      aria-expanded={notificationOpen}
      onClick={() => setNotificationOpen(open => !open)}
    >
      <Bell size={19} />
      {unreadCount > 0 && (
        <span className="notification-count">
          {unreadCount > 99 ? "99+" : unreadCount}
        </span>
      )}
    </button>

    <AnimatePresence>
      {notificationOpen && (
        <motion.section
          className="notification-panel"
          initial={{ opacity: 0, y: 12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.98 }}
          transition={{ duration: 0.2 }}
          aria-label={notificationText.heading}
        >
          <div className="notification-panel-heading">
            <div>
              <h2>{notificationText.heading}</h2>
              <span>
                {unreadCount} {notificationText.unread}
              </span>
            </div>
            <button
              className="notification-close"
              onClick={() => setNotificationOpen(false)}
              aria-label={notificationText.close}
            >
              <X size={17} />
            </button>
          </div>

          <div className="notification-actions">
            <button
              onClick={handleMarkAllRead}
              disabled={unreadCount === 0}
            >
              <CheckCheck size={14} /> {notificationText.markAll}
            </button>
            <button
              onClick={handleClearNotifications}
              disabled={notifications.length === 0}
            >
              <Trash2 size={14} /> {notificationText.clear}
            </button>
          </div>

          <div className="notification-list">
            {notifications.length === 0 ? (
              <div className="notification-empty">
                <Bell size={25} />
                <p>{notificationText.empty}</p>
              </div>
            ) : (
              notifications.map(item => (
                <article
                  key={item.id}
                  className={`notification-item ${item.read ? "is-read" : "is-unread"}`}
                >
                  <button
                    className="notification-item-main"
                    onClick={() => !item.read && handleMarkRead(item.id)}
                    aria-label={notificationTitle(item.type)}
                  >
                    <span className={`notification-type-icon notification-${item.type}`}>
                      {item.type === "customer" ? <Users size={17} /> :
                       item.type === "purchase" ? <Package size={17} /> :
                       item.type === "loyalty" ? <Sparkles size={17} /> :
                       <Target size={17} />}
                    </span>
                    <span className="notification-item-copy">
                      <strong>{notificationTitle(item.type)}</strong>
                      <span>{notificationMessage(item.type)}</span>
                      <small>{notificationTime(item)}</small>
                    </span>
                    {!item.read && <span className="notification-unread-dot" />}
                  </button>
                  <button
                    className="notification-delete"
                    onClick={() => handleDeleteNotification(item.id)}
                    aria-label={notificationText.delete}
                    title={notificationText.delete}
                  >
                    <Trash2 size={14} />
                  </button>
                </article>
              ))
            )}
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  </div>

  <button
    className={`dashboard-menu-button ${menuOpen ? "is-open" : ""}`}
    onClick={() => setMenuOpen(!menuOpen)}
    aria-label={menuOpen ? t("closeNavigationMenu") : t("openNavigationMenu")}
    aria-expanded={menuOpen}
  >
    <span />
    <span />
    <span />
  </button>
</div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              className="dashboard-menu-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
            />
            <motion.aside
              className="dashboard-menu-panel"
              initial={{ opacity: 0, x: 35 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 35 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
            >
              <div className="dashboard-menu-heading">
                <div>
                  <span className="dashboard-eyebrow">{t("workspace")}</span>
                  <h2>{t("explore")}</h2>
                </div>
                <button
                  className="dashboard-icon-button"
                  onClick={() => setMenuOpen(false)}
                  aria-label={t("closeMenu")}
                >
                  <X size={20} />
                </button>
              </div>

              <nav className="dashboard-feature-nav">
                {features.map((feature, index) => {
                  const Icon = feature.icon;
                  return (
                    <motion.button
                      key={feature.name}
                      className={`dashboard-nav-item ${activeFeature === feature.name ? "active" : ""}`}
                      onClick={() => selectFeature(feature.name)}
                      initial={{ opacity: 0, x: 15 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.035 }}
                    >
                      <span className="dashboard-nav-icon"><Icon size={18} /></span>
                      <span className="dashboard-nav-copy">
                        <strong>{feature.name === "ProfitAI Calculator" ? "ProfitAI Calculator" : feature.name === "Challenges" ? "Challenges" : t(feature.titleKey as any)}</strong>
                        <small>{feature.name === "ProfitAI Calculator" ? "Calculate profit, expenses and break-even point" : feature.name === "Challenges" ? "Explore the seven business challenges" : t(feature.descriptionKey as any)}</small>
                      </span>
                      <ChevronRight size={16} className="dashboard-nav-arrow" />
                    </motion.button>
                  );
                })}
              </nav>

              <button className="dashboard-logout" onClick={handleLogout}>
                <LogOut size={17} /> {t("signOut")}
              </button>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="dashboard-content">
        <AnimatePresence mode="wait">
          {activeFeature === "Overview" ? (
            <motion.section
              key="overview"
              className="dashboard-overview"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            >
              <div className="dashboard-welcome">
                <span className="dashboard-eyebrow">
                  <span className="live-dot" /> {t("overviewEyebrow")}
                </span>
                <h1>
                  {t("welcome")}
                  <br />
                  <span className="dashboard-gradient-text">{t("impossible")}</span>
                </h1>
                <p>
                  {t("welcomeBack").replace("{name}", firstName)}
                </p>
                <button
                  className="dashboard-primary-button"
                  onClick={() => selectFeature("Business Profile")}
                >
                  {t("setUp")} <ArrowRight size={17} />
                </button>
              </div>

              <div className="dashboard-section-heading">
                <div>
                  <span className="dashboard-eyebrow">{t("toolkitEyebrow")}</span>
                  <h2>{t("everything")}</h2>
                  <p>{t("smarter")}</p>
                </div>
                <span className="dashboard-section-mark"><Compass size={22} /></span>
              </div>

              <div className="dashboard-feature-grid">
                {cards.map((card, index) => {
                  const Icon = card.icon;
                  return (
                    <motion.button
                      key={card.title}
                      className="dashboard-feature-card"
                      onClick={() => selectFeature(card.title)}
                      initial={{ opacity: 0, y: 22 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.09, duration: 0.45 }}
                      whileHover={{ y: -5, rotateX: 2 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="dashboard-card-top">
                        <span className="dashboard-card-icon"><Icon size={22} /></span>
                        <span className="dashboard-card-number">{card.number}</span>
                      </div>
                      <h3>{t(cardTranslationKeys[card.title].title as any)}</h3>
                      <p>{t(cardTranslationKeys[card.title].description as any)}</p>
                      <span className="dashboard-card-link">{t("exploreAction")} <ArrowRight size={15} /></span>
                    </motion.button>
                  );
                })}
              </div>

              <div className="dashboard-insight-banner">
                <span className="dashboard-insight-icon"><Lightbulb size={22} /></span>
                <div>
                  <strong>{t("smallSteps")}</strong>
                  <p>{t("insightDescription")}</p>
                </div>
                <Sparkles className="dashboard-insight-sparkle" size={24} />
              </div>
            </motion.section>
          ) : activeFeature === "Business Profile" ? (
            <BusinessProfilePage />
                    ) : activeFeature === "Products & Services" ? (
            <ProductsPage />
          ) : activeFeature === "AI Content Studio" ? (
            <AIContentStudioPage />
          ) : activeFeature === "Campaign Planner" ? (
            <AIContentStudioPage />
          ) : activeFeature === "Audience Insights" ? (
            <CustomerGrowthPage initialTab="audience" />
          ) : activeFeature === "Offers & Promotions" ? (
            <CustomerGrowthPage initialTab="offers" />
          ) : activeFeature === "Analytics" ? (
            <CustomerGrowthPage initialTab="analytics" />
          ) : activeFeature === "ProfitAI Calculator" ? (
            <ProfitAIPage />
          ) : activeFeature === "GrowthPilot AI" ? (
            <AICopilotPage />
          ) : activeFeature === "Challenges" ? (
            <ChallengesPage onSelect={selectFeature} />
          ) : (
            <motion.section
              key={activeFeature}
              className="dashboard-placeholder"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <span className="dashboard-eyebrow">{t("placeholderEyebrow")}</span>
              <h1>{t(features.find((feature) => feature.name === activeFeature)?.titleKey as any) || activeFeature}</h1>
              <p>
                {t("placeholderDescription").replace("{feature}", activeFeature)}
              </p>
              <button
                className="dashboard-primary-button"
                onClick={() => selectFeature("Overview")}
              >
                {t("backOverview")} <ArrowRight size={17} />
              </button>
            </motion.section>
          )}
        </AnimatePresence>
      </div>

      <footer className="dashboard-footer">
        <span>MarketMate AI</span>
        <span>{t("footerTagline")}</span>
      </footer>
    </main>
  );
}
