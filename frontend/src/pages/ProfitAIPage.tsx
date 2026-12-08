import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  CalendarDays,
  Calculator,
  ChevronRight,
  CircleDollarSign,
  Compass,
  LoaderCircle,
  RefreshCw,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { loadAIReports, saveAIReport } from "../services/aiHistoryService";
import type { AIReport, AIReportMode } from "../services/aiHistoryService";
import { loadCalculatorDraft, saveCalculatorDraft } from "../services/calculatorPersistenceService";
import {
  getBusinessProfile,
  getBusinessProducts,
} from "../services/businessService";
import {
  getCustomers,
  getPurchases,
} from "../services/customerGrowthService";
import { requestBusinessIntelligence } from "../services/aiService";
import type { BusinessProfile, BusinessProduct } from "../services/businessService";
import type { Customer, Purchase } from "../services/customerGrowthService";
import "./profit-ai.css";

type Tab =
  | "calculator"
  | "products"
  | "customers"
  | "seasonal"
  | "market"
  | "action";

const tabs: { id: Tab; label: string; icon: typeof Calculator }[] = [
  { id: "calculator", label: "Calculator", icon: Calculator },
  { id: "products", label: "Product Intelligence", icon: BarChart3 },
  { id: "customers", label: "Customer Intelligence", icon: Users },
  { id: "seasonal", label: "Seasonal Intelligence", icon: CalendarDays },
  { id: "market", label: "Market Radar", icon: Compass },
  { id: "action", label: "AI Action Plan", icon: Sparkles },
];

const money = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0);

function dateFrom(value: unknown): Date | null {
  if (!value) return null;
  if (typeof value === "object" && value !== null && "toDate" in value) {
    const result = (value as { toDate: () => Date }).toDate();
    return Number.isNaN(result.getTime()) ? null : result;
  }
  if (typeof value === "number") {
    const result = new Date(value);
    return Number.isNaN(result.getTime()) ? null : result;
  }
  if (typeof value === "string") {
    const result = new Date(value);
    return Number.isNaN(result.getTime()) ? null : result;
  }
  return null;
}

function Metric({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail?: string;
}) {
  return (
    <article className="pi-metric">
      <span>{label}</span>
      <strong>{value}</strong>
      {detail && <small>{detail}</small>}
    </article>
  );
}

export default function ProfitAIPage() {
  const { user } = useAuth();
  const { language } = useLanguage();

  const uiTranslations: Record<string, Record<string, string>> = {
    hi: {
      "Calculator": "कैलकुलेटर",
      "Product Intelligence": "उत्पाद जानकारी",
      "Customer Intelligence": "ग्राहक जानकारी",
      "Seasonal Intelligence": "मौसमी जानकारी",
      "Market Radar": "बाज़ार विश्लेषण",
      "AI Action Plan": "AI कार्य योजना",
      "Profit & expense calculator": "लाभ और खर्च कैलकुलेटर",
      "Enter your actual figures. Results update automatically.": "अपने वास्तविक आंकड़े दर्ज करें। परिणाम अपने आप अपडेट होंगे।",
      "Clear all figures": "सभी आंकड़े हटाएं",
      "Estimated net profit": "अनुमानित शुद्ध लाभ",
      "Net revenue": "शुद्ध राजस्व",
      "Total costs": "कुल लागत",
      "Product cost": "उत्पाद लागत",
      "Additional expenses": "अतिरिक्त खर्च",
      "Profit per unit": "प्रति यूनिट लाभ",
      "Net selling price": "शुद्ध बिक्री मूल्य",
      "Break-even quantity": "ब्रेक-ईवन मात्रा",
      "Your financial snapshot": "आपकी वित्तीय स्थिति",
    },
    kn: {
      "Calculator": "ಕ್ಯಾಲ್ಕುಲೇಟರ್",
      "Product Intelligence": "ಉತ್ಪನ್ನ ಮಾಹಿತಿ",
      "Customer Intelligence": "ಗ್ರಾಹಕರ ಮಾಹಿತಿ",
      "Seasonal Intelligence": "ಋತುಮಾನದ ಮಾಹಿತಿ",
      "Market Radar": "ಮಾರುಕಟ್ಟೆ ವಿಶ್ಲೇಷಣೆ",
      "AI Action Plan": "AI ಕಾರ್ಯಯೋಜನೆ",
      "Profit & expense calculator": "ಲಾಭ ಮತ್ತು ವೆಚ್ಚ ಕ್ಯಾಲ್ಕುಲೇಟರ್",
      "Enter your actual figures. Results update automatically.": "ನಿಮ್ಮ ನಿಜವಾದ ಅಂಕಿಅಂಶಗಳನ್ನು ನಮೂದಿಸಿ. ಫಲಿತಾಂಶಗಳು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ನವೀಕರಿಸುತ್ತವೆ.",
      "Clear all figures": "ಎಲ್ಲಾ ಅಂಕಿಅಂಶಗಳನ್ನು ತೆರವುಗೊಳಿಸಿ",
      "Estimated net profit": "ಅಂದಾಜು ನಿವ್ವಳ ಲಾಭ",
      "Net revenue": "ನಿವ್ವಳ ಆದಾಯ",
      "Total costs": "ಒಟ್ಟು ವೆಚ್ಚ",
      "Product cost": "ಉತ್ಪನ್ನ ವೆಚ್ಚ",
      "Additional expenses": "ಹೆಚ್ಚುವರಿ ವೆಚ್ಚಗಳು",
      "Profit per unit": "ಪ್ರತಿ ಘಟಕದ ಲಾಭ",
      "Net selling price": "ನಿವ್ವಳ ಮಾರಾಟ ಬೆಲೆ",
      "Break-even quantity": "ಬ್ರೇಕ್-ಈವನ್ ಪ್ರಮಾಣ",
      "Your financial snapshot": "ನಿಮ್ಮ ಹಣಕಾಸಿನ ಸ್ಥಿತಿ"
    },
    bn: {
      "Calculator": "ক্যালকুলেটর",
      "Product Intelligence": "পণ্যের তথ্য",
      "Customer Intelligence": "গ্রাহকের তথ্য",
      "Seasonal Intelligence": "মৌসুমি তথ্য",
      "Market Radar": "বাজার বিশ্লেষণ",
      "AI Action Plan": "AI কর্মপরিকল্পনা",
      "Profit & expense calculator": "লাভ ও খরচের ক্যালকুলেটর",
      "Enter your actual figures. Results update automatically.": "আপনার প্রকৃত পরিসংখ্যান লিখুন। ফলাফল স্বয়ংক্রিয়ভাবে আপডেট হবে।",
      "Clear all figures": "সব পরিসংখ্যান মুছুন",
      "Estimated net profit": "আনুমানিক নিট লাভ",
      "Net revenue": "নিট আয়",
      "Total costs": "মোট খরচ",
      "Product cost": "পণ্যের খরচ",
      "Additional expenses": "অতিরিক্ত খরচ",
      "Profit per unit": "প্রতি ইউনিটে লাভ",
      "Net selling price": "নিট বিক্রয়মূল্য",
      "Break-even quantity": "ব্রেক-ইভেন পরিমাণ",
      "Your financial snapshot": "আপনার আর্থিক চিত্র"
    },
    pa: {
      "Calculator": "ਕੈਲਕੁਲੇਟਰ",
      "Product Intelligence": "ਉਤਪਾਦ ਜਾਣਕਾਰੀ",
      "Customer Intelligence": "ਗਾਹਕ ਜਾਣਕਾਰੀ",
      "Seasonal Intelligence": "ਮੌਸਮੀ ਜਾਣਕਾਰੀ",
      "Market Radar": "ਮਾਰਕੀਟ ਵਿਸ਼ਲੇਸ਼ਣ",
      "AI Action Plan": "AI ਕਾਰਜ ਯੋਜਨਾ",
      "Profit & expense calculator": "ਮੁਨਾਫ਼ਾ ਅਤੇ ਖਰਚਾ ਕੈਲਕੁਲੇਟਰ",
      "Enter your actual figures. Results update automatically.": "ਆਪਣੇ ਅਸਲ ਅੰਕ ਦਰਜ ਕਰੋ। ਨਤੀਜੇ ਆਪਣੇ ਆਪ ਅੱਪਡੇਟ ਹੋਣਗੇ।",
      "Clear all figures": "ਸਾਰੇ ਅੰਕ ਸਾਫ਼ ਕਰੋ",
      "Estimated net profit": "ਅੰਦਾਜ਼ਨ ਸ਼ੁੱਧ ਮੁਨਾਫ਼ਾ",
      "Net revenue": "ਸ਼ੁੱਧ ਆਮਦਨ",
      "Total costs": "ਕੁੱਲ ਲਾਗਤ",
      "Product cost": "ਉਤਪਾਦ ਦੀ ਲਾਗਤ",
      "Additional expenses": "ਵਾਧੂ ਖਰਚੇ",
      "Profit per unit": "ਪ੍ਰਤੀ ਇਕਾਈ ਮੁਨਾਫ਼ਾ",
      "Net selling price": "ਸ਼ੁੱਧ ਵਿਕਰੀ ਕੀਮਤ",
      "Break-even quantity": "ਬਰਾਬਰੀ ਦੀ ਮਾਤਰਾ",
      "Your financial snapshot": "ਤੁਹਾਡੀ ਵਿੱਤੀ ਸਥਿਤੀ"
    }
  };

  
const tx = (value: string) =>
    uiTranslations[language]?.[value] ?? value;


  const [activeTab, setActiveTab] = useState<Tab>("calculator");
  const [loading, setLoading] = useState(true);
  const [dataError, setDataError] = useState("");
  const [profile, setProfile] = useState<BusinessProfile | null>(null);
  const [products, setProducts] = useState<BusinessProduct[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);

  const [sellingPrice, setSellingPrice] = useState("");
  const [unitCost, setUnitCost] = useState("");
  const [quantity, setQuantity] = useState("");
  const [discount, setDiscount] = useState("");
  const [marketing, setMarketing] = useState("");
  const [packaging, setPackaging] = useState("");
  const [delivery, setDelivery] = useState("");
  const [otherExpenses, setOtherExpenses] = useState("");
  const [calculatorHydratedUid, setCalculatorHydratedUid] = useState<string | null>(null);

  const [question, setQuestion] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [reports, setReports] = useState<Partial<Record<AIReportMode, AIReport>>>({});
  const [historyLoading, setHistoryLoading] = useState(false);

  async function loadBusinessData() {
    if (!user) {
      setLoading(false);
      setDataError("Sign in to view your business intelligence.");
      return;
    }

    setLoading(true);
    setDataError("");

    try {
      const [business, productData, customerData, purchaseData] =
        await Promise.all([
          getBusinessProfile(user.uid),
          getBusinessProducts(user.uid),
          getCustomers(user.uid),
          getPurchases(user.uid),
        ]);

      setProfile(business);
      setProducts(productData);
      setCustomers(customerData);
      setPurchases(purchaseData);
    } catch (error) {
      console.error("ProfitAI Firestore loading failed:", error);
      setDataError(
        error instanceof Error
          ? error.message
          : "Unable to load your Firestore business data. Check your database permissions.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadBusinessData();
    // Load again when the authenticated account changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid]);

  useEffect(() => {
    if (!user) {
      setReports({});
      return;
    }

    let cancelled = false;
    setHistoryLoading(true);

    loadAIReports(user.uid)
      .then((savedReports) => {
        if (cancelled) return;

        const latest: Partial<Record<AIReportMode, AIReport>> = {};
        for (const report of savedReports) {
          if (!latest[report.mode]) {
            latest[report.mode] = report;
          }
        }
        setReports(latest);
      })
      .catch((error) => {
        console.error("AI report history loading failed:", error);
      })
      .finally(() => {
        if (!cancelled) setHistoryLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user?.uid]);


  // Restore this account's calculator draft before enabling automatic saves.
  useEffect(() => {
    if (!user?.uid) {
      setCalculatorHydratedUid(null);
      return;
    }

    let cancelled = false;
    const uid = user.uid;
    setCalculatorHydratedUid(null);

    loadCalculatorDraft(uid)
      .then((draft) => {
        if (cancelled || !draft) return;

        setSellingPrice(draft.sellingPrice ?? "");
        setUnitCost(draft.unitCost ?? "");
        setQuantity(draft.quantity ?? "");
        setDiscount(draft.discount ?? "");
        setMarketing(draft.marketing ?? "");
        setPackaging(draft.packaging ?? "");
        setDelivery(draft.delivery ?? "");
        setOtherExpenses(draft.otherExpenses ?? "");
      })
      .catch((error) => {
        console.error("Calculator draft loading failed:", error);
      })
      .finally(() => {
        if (!cancelled) setCalculatorHydratedUid(uid);
      });

    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  // Save calculator draft and expose the result in the browser console.
  useEffect(() => {
    if (!user?.uid || calculatorHydratedUid !== user.uid) return;

    const uid = user.uid;
    const draft = {
      sellingPrice,
      unitCost,
      quantity,
      discount,
      marketing,
      packaging,
      delivery,
      otherExpenses,
    };

    const timeoutId = window.setTimeout(async () => {
      try {
        console.log("Calculator save started:", { uid, draft });
        await saveCalculatorDraft(uid, draft);
        console.log("Calculator draft saved successfully.");
      } catch (error) {
        console.error("Calculator draft saving failed:", error);
      }
    }, 1000);

    return () => window.clearTimeout(timeoutId);
  }, [
    user?.uid,
    calculatorHydratedUid,
    sellingPrice,
    unitCost,
    quantity,
    discount,
    marketing,
    packaging,
    delivery,
    otherExpenses,
  ]);

  const hasRequiredInputs =
    sellingPrice.trim() !== "" &&
    unitCost.trim() !== "" &&
    quantity.trim() !== "" &&
    Number(sellingPrice) > 0 &&
    Number(unitCost) >= 0 &&
    Number(quantity) > 0;

  const result = useMemo(() => {
    const price = Math.max(0, Number(sellingPrice) || 0);
    const cost = Math.max(0, Number(unitCost) || 0);
    const units = Math.max(0, Math.floor(Number(quantity) || 0));
    const discountPercent = Math.min(100, Math.max(0, Number(discount) || 0));
    const fixedExpenses =
      Math.max(0, Number(marketing) || 0) +
      Math.max(0, Number(packaging) || 0) +
      Math.max(0, Number(delivery) || 0) +
      Math.max(0, Number(otherExpenses) || 0);

    const netUnitPrice = price * (1 - discountPercent / 100);
    const revenue = netUnitPrice * units;
    const productCost = cost * units;
    const totalCost = productCost + fixedExpenses;
    const profit = revenue - totalCost;
    const contribution = netUnitPrice - cost;

    return {
      revenue,
      productCost,
      fixedExpenses,
      totalCost,
      profit,
      margin: revenue > 0 ? (profit / revenue) * 100 : 0,
      profitPerUnit: units > 0 ? profit / units : 0,
      breakEvenUnits:
        contribution > 0 ? Math.ceil(fixedExpenses / contribution) : null,
      netUnitPrice,
      contribution,
    };
  }, [
    sellingPrice,
    unitCost,
    quantity,
    discount,
    marketing,
    packaging,
    delivery,
    otherExpenses,
  ]);

  const customerPurchaseCounts = useMemo(() => {
    const counts = new Map<string, number>();
    purchases.forEach((purchase) => {
      counts.set(
        purchase.customerId,
        (counts.get(purchase.customerId) || 0) + 1,
      );
    });
    return counts;
  }, [purchases]);

  const repeatCustomers = customers.filter(
    (customer) => (customerPurchaseCounts.get(customer.id) || 0) > 1,
  );

  const totalCustomerSpend = customers.reduce(
    (sum, customer) => sum + Number(customer.totalSpent || 0),
    0,
  );

  const averageCustomerSpend =
    customers.length > 0 ? totalCustomerSpend / customers.length : 0;

  const monthlyDemand = useMemo(() => {
    const months = Array.from({ length: 12 }, (_, index) => ({
      month: new Date(2000, index, 1).toLocaleString("en-IN", {
        month: "short",
      }),
      amount: 0,
      orders: 0,
    }));

    purchases.forEach((purchase) => {
      const raw = purchase as Purchase & {
        createdAtMs?: number;
        createdAt?: unknown;
      };
      const date =
        dateFrom(raw.createdAtMs) || dateFrom(raw.createdAt);

      if (!date) return;
      const month = months[date.getMonth()];
      month.amount += Number(purchase.amount || 0);
      month.orders += 1;
    });

    return months;
  }, [purchases]);

  const datedPurchaseCount = monthlyDemand.reduce(
    (sum, month) => sum + month.orders,
    0,
  );
  const maxMonthlyAmount = Math.max(
    1,
    ...monthlyDemand.map((month) => month.amount),
  );

  const productCosts = products.map((product) => {
    const data = product as BusinessProduct & {
      cost?: number;
      unitCost?: number;
      costPrice?: number;
    };
    const cost = Number(data.cost ?? data.unitCost ?? data.costPrice);
    const hasCost =
      (data.cost !== undefined ||
        data.unitCost !== undefined ||
        data.costPrice !== undefined) &&
      Number.isFinite(cost) &&
      cost >= 0;
    const margin = hasCost && product.price > 0
      ? ((product.price - cost) / product.price) * 100
      : null;

    return { product, cost, margin };
  });

  const rankedProducts = [...productCosts].sort(
    (a, b) => (b.margin ?? -Infinity) - (a.margin ?? -Infinity),
  );

  async function runAI(mode: "market" | "action-plan") {
    if (!user) {
      setAiError("Please sign in again to use AI Intelligence.");
      return;
    }

    setAiLoading(true);
    setAiError("");

    try {
      const response = await requestBusinessIntelligence(user, {
        mode,
        business_profile: (profile || {}) as unknown as Record<string, unknown>,
        products: products as unknown as Record<string, unknown>[],
        customers: customers as unknown as Record<string, unknown>[],
        purchases: purchases as unknown as Record<string, unknown>[],
        question,
        language,
      });

      const report: Omit<AIReport, "id" | "createdAtMs"> = {
        mode,
        reply: response.reply,
        provider: response.provider,
        sources: response.sources || [],
        language,
        question,
      };

      // Show the result immediately, then persist it for this account.
      const temporaryReport: AIReport = {
        ...report,
        id: `temporary-${Date.now()}`,
        createdAtMs: Date.now(),
      };

      setReports((previous) => ({
        ...previous,
        [mode]: temporaryReport,
      }));

      await saveAIReport(user.uid, report);

      // Reload to obtain the Firestore document ID and confirmed saved record.
      const savedReports = await loadAIReports(user.uid);
      const latest = savedReports.find((item) => item.mode === mode);

      if (latest) {
        setReports((previous) => ({
          ...previous,
          [mode]: latest,
        }));
      }
    } catch (error) {
      setAiError(
        error instanceof Error ? error.message : "AI request or report saving failed.",
      );
    } finally {
      setAiLoading(false);
    }
  }

  const clearCalculator = () => {
    setSellingPrice("");
    setUnitCost("");
    setQuantity("");
    setDiscount("");
    setMarketing("");
    setPackaging("");
    setDelivery("");
    setOtherExpenses("");
  };

  const currentReport = activeTab === "market"
    ? reports.market
    : activeTab === "action"
      ? reports["action-plan"]
      : undefined;

  const calculatorFields = [
    { label: "Selling price per unit (₹)", value: sellingPrice, set: setSellingPrice },
    { label: "Product cost per unit (₹)", value: unitCost, set: setUnitCost },
    { label: "Quantity sold", value: quantity, set: setQuantity },
    { label: "Discount (%)", value: discount, set: setDiscount },
    { label: "Marketing expenses (₹)", value: marketing, set: setMarketing },
    { label: "Packaging expenses (₹)", value: packaging, set: setPackaging },
    { label: "Delivery expenses (₹)", value: delivery, set: setDelivery },
    { label: "Other expenses (₹)", value: otherExpenses, set: setOtherExpenses },
  ];

  return (
    <section className="profit-page">
      <header className="profit-heading">
        <span className="dashboard-eyebrow">SMART BUSINESS INTELLIGENCE</span>
        <h1>ProfitAI <span>Intelligence</span></h1>
        <p>
          Understand profitability, products, customers and market
          opportunities with insights grounded in your business data.
        </p>
      </header>

      <nav className="pi-tabs" aria-label="ProfitAI sections">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            type="button"
            key={id}
            className={activeTab === id ? "active" : ""}
            onClick={() => {
              setActiveTab(id);
              setAiError("");
            }}
          >
            <Icon size={17} />
            <span>{tx(label)}</span>
            <ChevronRight className="pi-tab-arrow" size={14} />
          </button>
        ))}
      </nav>

      <div className="pi-data-status">
        <span className={`pi-status-dot ${loading ? "loading" : dataError ? "error" : ""}`} />
        {loading
          ? "Loading your Firestore business data..."
          : dataError
            ? dataError
            : `${products.length} products · ${customers.length} customers · ${purchases.length} purchases loaded`}
        <button
          type="button"
          onClick={() => void loadBusinessData()}
          disabled={loading}
          aria-label="Refresh business data"
        >
          <RefreshCw size={15} />
        </button>
      </div>

      {activeTab === "calculator" && (
        <div className="profit-layout">
          <section className="profit-panel">
            <h2>{tx("Profit & expense calculator")}</h2>
            <p>{tx("Enter your actual figures. Results update automatically.")}</p>
            <div className="profit-fields">
              {calculatorFields.map((field) => (
                <label key={field.label}>
                  <span>{field.label}</span>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={field.value}
                    onChange={(event) => field.set(event.target.value)}
                  />
                </label>
              ))}
            </div>
            <button
              type="button"
              onClick={clearCalculator}
              className="profit-clear-button"
            >
              {tx("Clear all figures")}
            </button>
          </section>

          {hasRequiredInputs ? (
            <section className="profit-results">
              <div className="profit-result-main">
                <span>{tx("Estimated net profit")}</span>
                <strong className={result.profit < 0 ? "negative" : ""}>
                  {money(result.profit)}
                </strong>
                <small>{result.margin.toFixed(1)}% profit margin</small>
              </div>
              <div className="profit-result-grid">
                <Metric label={tx("Net revenue")} value={money(result.revenue)} />
                <Metric label={tx("Total costs")} value={money(result.totalCost)} />
                <Metric label={tx("Product cost")} value={money(result.productCost)} />
                <Metric label={tx("Additional expenses")} value={money(result.fixedExpenses)} />
                <Metric label={tx("Profit per unit")} value={money(result.profitPerUnit)} />
                <Metric label={tx("Net selling price")} value={money(result.netUnitPrice)} />
              </div>
              <article className="profit-break-even">
                <span>{tx("Break-even quantity")}</span>
                <strong>
                  {result.breakEvenUnits === null
                    ? "Not achievable at this price"
                    : `${result.breakEvenUnits} units`}
                </strong>
                <small>Units required to cover additional expenses after product cost.</small>
              </article>
              <article className="profit-advice">
                <span>ProfitAI insight</span>
                <p>
                  {result.contribution <= 0
                    ? "Your discounted selling price does not cover the product cost. Review your pricing, discount and sourcing cost."
                    : result.profit < 0
                      ? "This batch is loss-making. Review expenses and sales volume before scaling."
                      : result.margin < 10
                        ? "Your margin is below 10%. Review sourcing costs and pricing."
                        : result.margin < 25
                          ? "Your product is profitable. Look for measured improvements in operating costs."
                          : "Your projected margin is healthy. Compare it with actual results before increasing inventory."}
                </p>
                <small>Calculated from figures you entered, not a verified forecast.</small>
              </article>
            </section>
          ) : (
            <section className="profit-results profit-empty-state">
              <CircleDollarSign size={36} />
              <h2>{tx("Your financial snapshot")}</h2>
              <p>Enter selling price, unit cost and quantity to reveal your profit, margin and break-even point.</p>
            </section>
          )}
        </div>
      )}

      {activeTab === "products" && (
        <section className="pi-section">
          <div className="pi-section-heading">
            <div><span>PRODUCT PERFORMANCE</span><h2>Product Intelligence</h2></div>
            <BarChart3 size={25} />
          </div>
          <p className="pi-description">
            Product catalogue and available cost-based margin analysis from your saved product records.
          </p>
          {loading ? <p className="pi-muted">Loading products...</p> : products.length === 0 ? (
            <div className="pi-empty"><Search size={25} /><h3>No products found</h3><p>Add products in your Products section to analyse them here.</p></div>
          ) : (
            <>
              <div className="pi-metrics-grid">
                <Metric label="Products listed" value={String(products.length)} />
                <Metric label="Products with cost data" value={String(productCosts.filter((item) => item.margin !== null).length)} />
                <Metric label="Average listed price" value={money(products.reduce((sum, item) => sum + Number(item.price || 0), 0) / products.length)} />
              </div>
              <div className="pi-table-wrap">
                <table className="pi-table">
                  <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Unit cost</th><th>Gross margin</th></tr></thead>
                  <tbody>
                    {rankedProducts.map(({ product, cost, margin }) => (
                      <tr key={product.id}>
                        <td><strong>{product.name}</strong><small>{product.type}</small></td>
                        <td>{product.category || "—"}</td>
                        <td>{money(Number(product.price || 0))}</td>
                        <td>{margin === null ? "Not recorded" : money(cost)}</td>
                        <td>{margin === null ? <span className="pi-unavailable">Needs cost data</span> : <strong className={margin < 0 ? "pi-negative" : "pi-positive"}>{margin.toFixed(1)}%</strong>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="pi-note">Sales by product cannot be ranked yet because purchase records do not currently contain a product ID. Add product-linked sales to enable best-seller analysis.</p>
            </>
          )}
        </section>
      )}

      {activeTab === "customers" && (
        <section className="pi-section">
          <div className="pi-section-heading">
            <div><span>BUYING BEHAVIOUR</span><h2>Customer Intelligence</h2></div>
            <Users size={25} />
          </div>
          <div className="pi-metrics-grid">
            <Metric label="Total customers" value={String(customers.length)} />
            <Metric label="Repeat purchasers" value={String(repeatCustomers.length)} detail="More than one recorded purchase" />
            <Metric label="Average spend per customer" value={money(averageCustomerSpend)} />
            <Metric label="Recorded purchases" value={String(purchases.length)} />
          </div>
          {customers.length === 0 ? (
            <div className="pi-empty"><Users size={25} /><h3>No customer records yet</h3><p>Import or add customers in Customer Growth to unlock buying behaviour.</p></div>
          ) : (
            <div className="pi-table-wrap">
              <table className="pi-table">
                <thead><tr><th>Customer</th><th>Purchases</th><th>Total spend</th><th>Loyalty points</th><th>Segment</th></tr></thead>
                <tbody>
                  {[...customers].sort((a, b) => Number(b.totalSpent || 0) - Number(a.totalSpent || 0)).map((customer) => {
                    const count = customerPurchaseCounts.get(customer.id) || 0;
                    return (
                      <tr key={customer.id}>
                        <td><strong>{customer.name || "Unnamed customer"}</strong><small>{customer.email || customer.phone || "No contact details"}</small></td>
                        <td>{count}</td>
                        <td>{money(Number(customer.totalSpent || 0))}</td>
                        <td>{Number(customer.loyaltyPoints || 0)}</td>
                        <td><span className="pi-segment">{count > 1 ? "Repeat" : count === 1 ? "One-time" : "No purchase recorded"}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <p className="pi-note">Repeat behaviour is calculated from recorded purchase documents, not inferred from customer profiles.</p>
        </section>
      )}

      {activeTab === "seasonal" && (
        <section className="pi-section">
          <div className="pi-section-heading">
            <div><span>MONTHLY DEMAND</span><h2>Seasonal Intelligence</h2></div>
            <CalendarDays size={25} />
          </div>
          <p className="pi-description">Monthly purchase totals based on dates stored with your actual purchase records.</p>
          {datedPurchaseCount === 0 ? (
            <div className="pi-empty"><CalendarDays size={25} /><h3>Not enough dated purchase data</h3><p>Monthly patterns will appear when purchases have valid timestamps.</p></div>
          ) : (
            <>
              <div className="pi-metrics-grid">
                <Metric label="Dated purchases" value={String(datedPurchaseCount)} />
                <Metric label="Recorded purchase value" value={money(monthlyDemand.reduce((sum, month) => sum + month.amount, 0))} />
                <Metric label="Months with demand" value={String(monthlyDemand.filter((month) => month.orders > 0).length)} />
              </div>
              <div className="pi-season-chart">
                {monthlyDemand.map((month) => (
                  <div className="pi-season-column" key={month.month}>
                    <span className="pi-season-value">{month.amount > 0 ? money(month.amount) : "—"}</span>
                    <div className="pi-season-track">
                      <div style={{ height: `${month.amount > 0 ? Math.max(5, (month.amount / maxMonthlyAmount) * 100) : 0}%` }} />
                    </div>
                    <strong>{month.month}</strong>
                    <small>{month.orders} orders</small>
                  </div>
                ))}
              </div>
              <p className="pi-note">This view groups all available dated purchases by calendar month across the records currently stored. It does not predict future demand.</p>
            </>
          )}
        </section>
      )}

      {(activeTab === "market" || activeTab === "action") && (
        <section className="pi-section">
          <div className="pi-section-heading">
            <div>
              <span>{activeTab === "market" ? "EXTERNAL MARKET RESEARCH" : "BUSINESS RECOMMENDATIONS"}</span>
              <h2>{activeTab === "market" ? "Market Radar" : "AI Action Plan"}</h2>
            </div>
            {activeTab === "market" ? <Compass size={25} /> : <Sparkles size={25} />}
          </div>
          <p className="pi-description">
            {activeTab === "market"
              ? "Research relevant market trends using Gemini and Google Search. External findings are kept separate from your Firestore metrics."
              : "Get prioritized, practical next steps based on your saved business profile, products, customers and purchases."}
          </p>
          {activeTab === "market" && (
            <div className="pi-market-context">
              <strong>Research context</strong>
              <span>{profile?.businessName || "Business name not provided"}</span>
              <span>{profile?.industry || "Industry not provided"} · {profile?.location || "Location not provided"}</span>
            </div>
          )}
          <label className="pi-question">
            <span>{activeTab === "market" ? "What would you like to research? (optional)" : "What business challenge should the plan focus on? (optional)"}</span>
            <textarea
              rows={3}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder={activeTab === "market"
                ? "e.g. Current trends and competitor positioning for my industry in my city..."
                : "e.g. Improve repeat purchases, review product pricing, reduce operating costs..."}
            />
          </label>
          <button
            type="button"
            className="pi-primary-button"
            disabled={aiLoading || loading || Boolean(dataError)}
            onClick={() => void runAI(activeTab === "market" ? "market" : "action-plan")}
          >
            {aiLoading ? <LoaderCircle className="pi-spin" size={18} /> : <Sparkles size={18} />}
            {aiLoading ? "Analysing..." : activeTab === "market" ? "Run live market research" : "Generate my action plan"}
          </button>
          {aiError && <div className="pi-error">{aiError}</div>}
          {historyLoading && <p className="pi-note">Loading saved reports...</p>}
          {currentReport && (
            <article className="pi-ai-result">
              <div className="pi-ai-result-heading">
                <Activity size={18} />
                <strong>Intelligence report</strong>
                <span>{currentReport.provider}</span>
              </div>
              <div className="pi-ai-text">{currentReport.reply}</div>
              {currentReport.sources.length > 0 && (
                <div className="pi-sources">
                  <strong>Grounding sources</strong>
                  {currentReport.sources.map((source) => (
                    <a key={source.uri} href={source.uri} target="_blank" rel="noreferrer">
                      {source.title} <ChevronRight size={14} />
                    </a>
                  ))}
                </div>
              )}
              {activeTab === "market" && currentReport.sources.length === 0 && (
                <p className="pi-note">
                  No source links were returned with this response. Verify market claims independently before making decisions.
                </p>
              )}
            </article>
          )}
        </section>
      )}
    </section>
  );
}
