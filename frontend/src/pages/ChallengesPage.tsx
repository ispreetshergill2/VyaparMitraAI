import { useState } from "react";
import { useLanguage } from "../context/LanguageContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users, Wallet, HeartHandshake, GitCompareArrows, TrendingUp,
  ArrowUpRight, Store, Coffee, ShoppingBag, BriefcaseBusiness,
  CheckCircle2, Sparkles, Target,
} from "lucide-react";

interface ChallengesPageProps {
  onSelect: (feature: string) => void;
}

const sections: Array<{
  number: string;
  title: string;
  subtitle: string;
  description: string;
  icon: typeof Users;
  color: string;
  details: Array<{ title: string; text: string; icon?: typeof Store }>;
}> = [
  {
    number: "01",
    title: "Target Customers",
    subtitle: "Who are we building MarketMate AI for?",
    description: "MarketMate AI is designed for small businesses that need affordable, accessible and practical digital marketing support.",
    icon: Users,
    color: "from-teal-500 to-emerald-400",
    details: [
      { icon: Store, title: "Local shops & retailers", text: "Small stores looking to promote products, attract nearby customers and increase visibility." },
      { icon: Coffee, title: "Cafes & restaurants", text: "Food businesses that need engaging promotions, seasonal campaigns and customer retention." },
      { icon: ShoppingBag, title: "Home-based businesses", text: "Independent sellers who want to market products online without hiring a marketing team." },
      { icon: BriefcaseBusiness, title: "Small service providers", text: "Local service businesses that need a stronger digital presence and customer engagement." },
    ],
  },
  {
    number: "02",
    title: "Revenue Model",
    subtitle: "How can MarketMate AI generate revenue?",
    description: "A freemium-to-subscription model can make the platform accessible to small businesses while creating sustainable recurring revenue.",
    icon: Wallet,
    color: "from-cyan-500 to-teal-400",
    details: [
      { title: "Free Starter Plan", text: "Basic business profile and limited access to marketing tools to help businesses experience the platform." },
      { title: "Premium Subscription", text: "Monthly or annual plans offering higher AI usage, advanced campaign planning and deeper insights." },
      { title: "Business Growth Plan", text: "Advanced features for growing businesses managing multiple campaigns and larger product catalogues." },
      { title: "Future Add-ons", text: "Optional paid integrations, advanced reporting and additional business tools as the platform expands." },
    ],
  },
  {
    number: "03",
    title: "Benefits for Small Businesses",
    subtitle: "Making digital marketing simpler and more accessible.",
    description: "MarketMate AI aims to reduce the complexity, cost and time involved in planning and managing everyday marketing activities.",
    icon: HeartHandshake,
    color: "from-emerald-500 to-green-400",
    details: [
      { title: "Affordable marketing", text: "Access useful marketing assistance without immediately hiring a professional agency." },
      { title: "Save time", text: "Generate content and organise campaigns from one platform instead of managing multiple disconnected tools." },
      { title: "Better customer understanding", text: "Use customer segmentation and available insights to understand audiences more clearly." },
      { title: "Smarter decisions", text: "Use performance information and improvement suggestions to guide future marketing activities." },
      { title: "Accessible technology", text: "A simple interface and multilingual direction can make digital tools easier to use for more business owners." },
    ],
  },
  {
    number: "04",
    title: "Competitor Comparison",
    subtitle: "Where does MarketMate AI fit?",
    description: "A basic positioning comparison against common alternatives. This is a feature-level comparison, not a verified pricing or market-share study.",
    icon: GitCompareArrows,
    color: "from-teal-500 to-cyan-400",
    details: [],
  },
  {
    number: "05",
    title: "Scalability & Expansion",
    subtitle: "How can MarketMate AI grow to serve more businesses?",
    description: "The platform can expand gradually from local small businesses to a wider range of industries, regions and business sizes.",
    icon: TrendingUp,
    color: "from-green-500 to-teal-400",
    details: [
      { title: "Industry expansion", text: "Adapt workflows for retail, food services, beauty, home-based sellers and other small-business sectors." },
      { title: "Geographical expansion", text: "Support businesses across more cities, towns and regions with localised marketing capabilities." },
      { title: "Language expansion", text: "Extend multilingual support to make the platform accessible to business owners from different language communities." },
      { title: "Technology integrations", text: "Gradually connect social platforms, messaging channels, payment services and business management tools." },
      { title: "Scalable infrastructure", text: "Use cloud-based services and modular features to support increasing users, businesses and data." },
    ],
  },
];

const comparison = [
  { feature: "Business profile", diy: "Manual setup", agency: "Usually assisted", ai: "Varies by tool", market: "Integrated" },
  { feature: "Social content", diy: "Manual creation", agency: "Professional service", ai: "AI writing", market: "AI content studio" },
  { feature: "Campaign planning", diy: "Self-managed", agency: "Agency-managed", ai: "Limited / varies", market: "Integrated planner" },
  { feature: "Customer insights", diy: "Manual tracking", agency: "Depends on service", ai: "Varies by tool", market: "Audience insights" },
  { feature: "Offers & discounts", diy: "Manual planning", agency: "May be included", ai: "Usually separate", market: "Dedicated module" },
  { feature: "Marketing analytics", diy: "Platform-specific", agency: "May be included", ai: "Varies by tool", market: "Analytics module" },
  { feature: "Small-business focus", diy: "Depends on tools", agency: "Can be expensive", ai: "General purpose", market: "Core audience" },
];

const revenuePlans = [
  { name: "Starter", price: "Free", description: "An entry point for new and very small businesses.", items: ["Business profile", "Limited content generation", "Basic marketing tools"] },
  { name: "Growth", price: "Subscription", description: "For businesses that need regular marketing support.", items: ["Higher AI usage", "Campaign planning", "Customer insights", "Offers and analytics"] },
  { name: "Business+", price: "Premium", description: "For growing businesses with more advanced needs.", items: ["Advanced insights", "Expanded usage limits", "Additional integrations", "Enhanced reporting"] },
];

export default function ChallengesPage({ onSelect }: ChallengesPageProps) {
  const { language } = useLanguage();

  const translations: Record<string, Record<string, string>> = {
    hi: {
      "MARKETMATE AI · BUSINESS STRATEGY": "MARKETMATE AI · व्यवसाय रणनीति",
      "Built for small businesses.": "छोटे व्यवसायों के लिए बनाया गया।",
      "Designed for growth.": "विकास के लिए डिज़ाइन किया गया।",
      "Explore the business strategy behind MarketMate AI — our target customers, revenue opportunities, business benefits, competitive positioning and long-term expansion vision.": "MarketMate AI की व्यवसाय रणनीति जानें — लक्षित ग्राहक, आय के अवसर, व्यवसाय के लाभ, प्रतिस्पर्धी स्थिति और दीर्घकालिक विस्तार की योजना।",
      "5 Business Requirements": "5 व्यावसायिक आवश्यकताएँ",
      "Small Business Focus": "छोटे व्यवसायों पर ध्यान",
      "Growth Strategy": "विकास रणनीति",
      "Target Customers": "लक्षित ग्राहक",
      "Who are we building MarketMate AI for?": "हम MarketMate AI किसके लिए बना रहे हैं?",
      "MarketMate AI is designed for small businesses that need affordable, accessible and practical digital marketing support.": "MarketMate AI उन छोटे व्यवसायों के लिए बनाया गया है जिन्हें किफायती और व्यावहारिक डिजिटल मार्केटिंग सहायता चाहिए।",
      "Local shops & retailers": "स्थानीय दुकानें और खुदरा विक्रेता",
      "Small stores looking to promote products, attract nearby customers and increase visibility.": "उत्पादों का प्रचार करने, आसपास के ग्राहकों को आकर्षित करने और पहचान बढ़ाने वाली छोटी दुकानें।",
      "Cafes & restaurants": "कैफे और रेस्टोरेंट",
      "Food businesses that need engaging promotions, seasonal campaigns and customer retention.": "ऐसे खाद्य व्यवसाय जिन्हें आकर्षक प्रचार, मौसमी अभियान और ग्राहक बनाए रखने की जरूरत है।",
      "Home-based businesses": "घर-आधारित व्यवसाय",
      "Independent sellers who want to market products online without hiring a marketing team.": "ऐसे स्वतंत्र विक्रेता जो मार्केटिंग टीम रखे बिना ऑनलाइन उत्पादों का प्रचार करना चाहते हैं।",
      "Small service providers": "छोटे सेवा प्रदाता",
      "Local service businesses that need a stronger digital presence and customer engagement.": "ऐसे स्थानीय सेवा व्यवसाय जिन्हें बेहतर डिजिटल उपस्थिति और ग्राहक जुड़ाव चाहिए।",
      "Revenue Model": "आय मॉडल",
      "How can MarketMate AI generate revenue?": "MarketMate AI आय कैसे अर्जित कर सकता है?",
      "A freemium-to-subscription model can make the platform accessible to small businesses while creating sustainable recurring revenue.": "फ्रीमियम से सब्सक्रिप्शन मॉडल प्लेटफॉर्म को छोटे व्यवसायों के लिए सुलभ बनाते हुए नियमित आय बना सकता है।",
      "Free Starter Plan": "निःशुल्क शुरुआती योजना",
      "Basic business profile and limited access to marketing tools to help businesses experience the platform.": "प्लेटफॉर्म का अनुभव देने के लिए बुनियादी बिजनेस प्रोफाइल और सीमित मार्केटिंग टूल।",
      "Premium Subscription": "प्रीमियम सदस्यता",
      "Monthly or annual plans offering higher AI usage, advanced campaign planning and deeper insights.": "अधिक AI उपयोग, उन्नत अभियान योजना और विस्तृत जानकारी वाली मासिक या वार्षिक योजनाएँ।",
      "Business Growth Plan": "व्यवसाय विकास योजना",
      "Advanced features for growing businesses managing multiple campaigns and larger product catalogues.": "कई अभियानों और बड़े उत्पाद कैटलॉग का प्रबंधन करने वाले व्यवसायों के लिए उन्नत सुविधाएँ।",
      "Future Add-ons": "भविष्य के अतिरिक्त फीचर",
      "Optional paid integrations, advanced reporting and additional business tools as the platform expands.": "प्लेटफॉर्म के विस्तार के साथ वैकल्पिक सशुल्क इंटीग्रेशन, उन्नत रिपोर्टिंग और अतिरिक्त टूल।",
      "Benefits for Small Businesses": "छोटे व्यवसायों के लाभ",
      "Making digital marketing simpler and more accessible.": "डिजिटल मार्केटिंग को सरल और अधिक सुलभ बनाना।",
      "Affordable marketing": "किफायती मार्केटिंग",
      "Save time": "समय बचाएँ",
      "Better customer understanding": "ग्राहकों की बेहतर समझ",
      "Smarter decisions": "बेहतर निर्णय",
      "Accessible technology": "सुलभ तकनीक",
      "Competitor Comparison": "प्रतिस्पर्धी तुलना",
      "Where does MarketMate AI fit?": "MarketMate AI की स्थिति क्या है?",
      "Scalability & Expansion": "विस्तार और विकास क्षमता",
      "How can MarketMate AI grow to serve more businesses?": "MarketMate AI अधिक व्यवसायों की सेवा कैसे कर सकता है?",
      "Industry expansion": "उद्योग विस्तार",
      "Geographical expansion": "भौगोलिक विस्तार",
      "Language expansion": "भाषा विस्तार",
      "Technology integrations": "तकनीकी इंटीग्रेशन",
      "Scalable infrastructure": "विस्तार योग्य इंफ्रास्ट्रक्चर",
      "Explore section": "अनुभाग देखें",
      "BUSINESS REQUIREMENT": "व्यावसायिक आवश्यकता",
      "Proposed model:": "प्रस्तावित मॉडल:",
      "Capability": "क्षमता",
      "DIY tools": "स्वयं उपयोग के टूल",
      "Marketing agencies": "मार्केटिंग एजेंसियाँ",
      "General AI tools": "सामान्य AI टूल",
      "TURN STRATEGY INTO ACTION": "रणनीति को कार्य में बदलें",
      "Explore the MarketMate AI platform": "MarketMate AI प्लेटफॉर्म देखें",
      "Open Business Profile": "बिजनेस प्रोफाइल खोलें"
    },
    kn: {
      "MARKETMATE AI · BUSINESS STRATEGY": "MARKETMATE AI · ವ್ಯಾಪಾರ ತಂತ್ರ",
      "Built for small businesses.": "ಸಣ್ಣ ವ್ಯಾಪಾರಗಳಿಗಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ.",
      "Designed for growth.": "ಬೆಳವಣಿಗೆಗಾಗಿ ವಿನ್ಯಾಸಗೊಳಿಸಲಾಗಿದೆ.",
      "5 Business Requirements": "5 ವ್ಯಾಪಾರ ಅವಶ್ಯಕತೆಗಳು",
      "Small Business Focus": "ಸಣ್ಣ ವ್ಯಾಪಾರಗಳ ಮೇಲೆ ಗಮನ",
      "Growth Strategy": "ಬೆಳವಣಿಗೆ ತಂತ್ರ",
      "Target Customers": "ಗುರಿ ಗ್ರಾಹಕರು",
      "Revenue Model": "ಆದಾಯ ಮಾದರಿ",
      "Benefits for Small Businesses": "ಸಣ್ಣ ವ್ಯಾಪಾರಗಳಿಗೆ ಪ್ರಯೋಜನಗಳು",
      "Competitor Comparison": "ಸ್ಪರ್ಧಿಗಳ ಹೋಲಿಕೆ",
      "Scalability & Expansion": "ವಿಸ್ತರಣೆ ಮತ್ತು ಬೆಳವಣಿಗೆ",
      "Local shops & retailers": "ಸ್ಥಳೀಯ ಅಂಗಡಿಗಳು ಮತ್ತು ಚಿಲ್ಲರೆ ವ್ಯಾಪಾರಿಗಳು",
      "Cafes & restaurants": "ಕೆಫೆಗಳು ಮತ್ತು ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು",
      "Home-based businesses": "ಮನೆಯಿಂದ ನಡೆಯುವ ವ್ಯಾಪಾರಗಳು",
      "Small service providers": "ಸಣ್ಣ ಸೇವಾ ಪೂರೈಕೆದಾರರು",
      "Free Starter Plan": "ಉಚಿತ ಆರಂಭಿಕ ಯೋಜನೆ",
      "Premium Subscription": "ಪ್ರೀಮಿಯಂ ಚಂದಾದಾರಿಕೆ",
      "Business Growth Plan": "ವ್ಯಾಪಾರ ಬೆಳವಣಿಗೆ ಯೋಜನೆ",
      "Future Add-ons": "ಭವಿಷ್ಯದ ಹೆಚ್ಚುವರಿ ವೈಶಿಷ್ಟ್ಯಗಳು",
      "Affordable marketing": "ಕೈಗೆಟುಕುವ ಮಾರ್ಕೆಟಿಂಗ್",
      "Save time": "ಸಮಯ ಉಳಿಸಿ",
      "Better customer understanding": "ಗ್ರಾಹಕರ ಉತ್ತಮ ತಿಳುವಳಿಕೆ",
      "Smarter decisions": "ಉತ್ತಮ ನಿರ್ಧಾರಗಳು",
      "Accessible technology": "ಸುಲಭವಾಗಿ ಬಳಸಬಹುದಾದ ತಂತ್ರಜ್ಞಾನ",
      "Industry expansion": "ಉದ್ಯಮ ವಿಸ್ತರಣೆ",
      "Geographical expansion": "ಭೌಗೋಳಿಕ ವಿಸ್ತರಣೆ",
      "Language expansion": "ಭಾಷಾ ವಿಸ್ತರಣೆ",
      "Technology integrations": "ತಂತ್ರಜ್ಞಾನ ಸಂಯೋಜನೆಗಳು",
      "Scalable infrastructure": "ವಿಸ್ತರಿಸಬಹುದಾದ ಮೂಲಸೌಕರ್ಯ",
      "Explore section": "ವಿಭಾಗವನ್ನು ಅನ್ವೇಷಿಸಿ",
      "TURN STRATEGY INTO ACTION": "ತಂತ್ರವನ್ನು ಕಾರ್ಯರೂಪಕ್ಕೆ ತರುವುದು",
      "Explore the MarketMate AI platform": "MarketMate AI ವೇದಿಕೆಯನ್ನು ಅನ್ವೇಷಿಸಿ",
      "Open Business Profile": "ವ್ಯಾಪಾರ ಪ್ರೊಫೈಲ್ ತೆರೆಯಿರಿ"
    },
    bn: {
      "MARKETMATE AI · BUSINESS STRATEGY": "MARKETMATE AI · ব্যবসায়িক কৌশল",
      "Built for small businesses.": "ছোট ব্যবসার জন্য তৈরি।",
      "Designed for growth.": "বৃদ্ধির জন্য পরিকল্পিত।",
      "5 Business Requirements": "৫টি ব্যবসায়িক প্রয়োজনীয়তা",
      "Small Business Focus": "ছোট ব্যবসায় গুরুত্ব",
      "Growth Strategy": "বৃদ্ধির কৌশল",
      "Target Customers": "লক্ষ্য গ্রাহক",
      "Revenue Model": "আয়ের মডেল",
      "Benefits for Small Businesses": "ছোট ব্যবসার সুবিধা",
      "Competitor Comparison": "প্রতিযোগীদের তুলনা",
      "Scalability & Expansion": "সম্প্রসারণ ও বৃদ্ধি",
      "Local shops & retailers": "স্থানীয় দোকান ও খুচরা বিক্রেতা",
      "Cafes & restaurants": "ক্যাফে ও রেস্তোরাঁ",
      "Home-based businesses": "বাড়িভিত্তিক ব্যবসা",
      "Small service providers": "ছোট পরিষেবা প্রদানকারী",
      "Free Starter Plan": "বিনামূল্যের প্রাথমিক পরিকল্পনা",
      "Premium Subscription": "প্রিমিয়াম সাবস্ক্রিপশন",
      "Business Growth Plan": "ব্যবসা বৃদ্ধির পরিকল্পনা",
      "Future Add-ons": "ভবিষ্যতের অতিরিক্ত সুবিধা",
      "Affordable marketing": "সাশ্রয়ী বিপণন",
      "Save time": "সময় বাঁচান",
      "Better customer understanding": "গ্রাহকদের আরও ভালোভাবে বোঝা",
      "Smarter decisions": "আরও বুদ্ধিমান সিদ্ধান্ত",
      "Accessible technology": "সহজলভ্য প্রযুক্তি",
      "Industry expansion": "শিল্পক্ষেত্রে সম্প্রসারণ",
      "Geographical expansion": "ভৌগোলিক সম্প্রসারণ",
      "Language expansion": "ভাষার সম্প্রসারণ",
      "Technology integrations": "প্রযুক্তির সংযোগ",
      "Scalable infrastructure": "সম্প্রসারণযোগ্য পরিকাঠামো",
      "Explore section": "বিভাগ দেখুন",
      "TURN STRATEGY INTO ACTION": "কৌশলকে কাজে রূপান্তর করুন",
      "Explore the MarketMate AI platform": "MarketMate AI প্ল্যাটফর্ম দেখুন",
      "Open Business Profile": "ব্যবসার প্রোফাইল খুলুন"
    },
    pa: {
      "MARKETMATE AI · BUSINESS STRATEGY": "MARKETMATE AI · ਕਾਰੋਬਾਰੀ ਰਣਨੀਤੀ",
      "Built for small businesses.": "ਛੋਟੇ ਕਾਰੋਬਾਰਾਂ ਲਈ ਬਣਾਇਆ ਗਿਆ।",
      "Designed for growth.": "ਵਿਕਾਸ ਲਈ ਤਿਆਰ ਕੀਤਾ ਗਿਆ।",
      "5 Business Requirements": "5 ਕਾਰੋਬਾਰੀ ਲੋੜਾਂ",
      "Small Business Focus": "ਛੋਟੇ ਕਾਰੋਬਾਰਾਂ 'ਤੇ ਧਿਆਨ",
      "Growth Strategy": "ਵਿਕਾਸ ਰਣਨੀਤੀ",
      "Target Customers": "ਨਿਸ਼ਾਨਾ ਗਾਹਕ",
      "Revenue Model": "ਆਮਦਨ ਮਾਡਲ",
      "Benefits for Small Businesses": "ਛੋਟੇ ਕਾਰੋਬਾਰਾਂ ਲਈ ਫਾਇਦੇ",
      "Competitor Comparison": "ਮੁਕਾਬਲੇਬਾਜ਼ਾਂ ਦੀ ਤੁਲਨਾ",
      "Scalability & Expansion": "ਵਿਸਥਾਰ ਅਤੇ ਵਿਕਾਸ",
      "Local shops & retailers": "ਸਥਾਨਕ ਦੁਕਾਨਾਂ ਅਤੇ ਵਿਕਰੇਤਾ",
      "Cafes & restaurants": "ਕੈਫੇ ਅਤੇ ਰੈਸਟੋਰੈਂਟ",
      "Home-based businesses": "ਘਰ-ਅਧਾਰਿਤ ਕਾਰੋਬਾਰ",
      "Small service providers": "ਛੋਟੇ ਸੇਵਾ ਪ੍ਰਦਾਤਾ",
      "Free Starter Plan": "ਮੁਫ਼ਤ ਸ਼ੁਰੂਆਤੀ ਯੋਜਨਾ",
      "Premium Subscription": "ਪ੍ਰੀਮੀਅਮ ਗਾਹਕੀ",
      "Business Growth Plan": "ਕਾਰੋਬਾਰੀ ਵਿਕਾਸ ਯੋਜਨਾ",
      "Future Add-ons": "ਭਵਿੱਖ ਦੀਆਂ ਵਾਧੂ ਸਹੂਲਤਾਂ",
      "Affordable marketing": "ਕਿਫ਼ਾਇਤੀ ਮਾਰਕੀਟਿੰਗ",
      "Save time": "ਸਮਾਂ ਬਚਾਓ",
      "Better customer understanding": "ਗਾਹਕਾਂ ਦੀ ਬਿਹਤਰ ਸਮਝ",
      "Smarter decisions": "ਬਿਹਤਰ ਫ਼ੈਸਲੇ",
      "Accessible technology": "ਆਸਾਨੀ ਨਾਲ ਵਰਤਣਯੋਗ ਤਕਨਾਲੋਜੀ",
      "Industry expansion": "ਉਦਯੋਗ ਦਾ ਵਿਸਥਾਰ",
      "Geographical expansion": "ਭੂਗੋਲਿਕ ਵਿਸਥਾਰ",
      "Language expansion": "ਭਾਸ਼ਾ ਦਾ ਵਿਸਥਾਰ",
      "Technology integrations": "ਤਕਨਾਲੋਜੀ ਏਕੀਕਰਨ",
      "Scalable infrastructure": "ਵਧਾਇਆ ਜਾ ਸਕਣ ਵਾਲਾ ਬੁਨਿਆਦੀ ਢਾਂਚਾ",
      "Explore section": "ਭਾਗ ਵੇਖੋ",
      "TURN STRATEGY INTO ACTION": "ਰਣਨੀਤੀ ਨੂੰ ਅਮਲ ਵਿੱਚ ਲਿਆਓ",
      "Explore the MarketMate AI platform": "MarketMate AI ਪਲੇਟਫਾਰਮ ਵੇਖੋ",
      "Open Business Profile": "ਕਾਰੋਬਾਰੀ ਪ੍ਰੋਫਾਈਲ ਖੋਲ੍ਹੋ"
    }
  };

  const tx = (value: string) => translations[language]?.[value] ?? value;

  const [expanded, setExpanded] = useState("01");

  return (
    <div className="challenges-page relative min-h-screen space-y-8 overflow-hidden pb-12">
      <div className="pointer-events-none absolute -top-20 right-0 h-72 w-72 rounded-full bg-teal-400/15 blur-[100px]" />
      <div className="pointer-events-none absolute top-[35%] -left-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-[100px]" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="challenge-hero relative overflow-hidden rounded-3xl p-7 md:p-10"
      >
        <div className="challenge-orbit challenge-orbit-one absolute -right-10 -top-10 h-48 w-48 rounded-full" />
        <div className="challenge-orbit challenge-orbit-two absolute -right-2 top-4 h-32 w-32 rounded-full" />
        <div className="relative max-w-3xl">
          <span className="challenge-eyebrow mb-4 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold tracking-wide">
            <Sparkles size={14} /> {tx("MARKETMATE AI · BUSINESS STRATEGY")}
          </span>
          <h1 className="challenge-title text-3xl font-bold tracking-tight md:text-5xl">
            {tx("Built for small businesses.")}
            <span className="dashboard-gradient-text block">
              {tx("Designed for growth.")}
            </span>
          </h1>
          <p className="challenge-description mt-4 max-w-2xl text-sm leading-7 md:text-base">
            Explore the business strategy behind MarketMate AI — our target customers,
            revenue opportunities, business benefits, competitive positioning and
            long-term expansion vision.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <span className="challenge-stat rounded-xl px-4 py-2 text-sm font-medium">{tx("5 Business Requirements")}</span>
            <span className="challenge-stat rounded-xl px-4 py-2 text-sm font-medium">{tx("Small Business Focus")}</span>
            <span className="challenge-stat rounded-xl px-4 py-2 text-sm font-medium">{tx("Growth Strategy")}</span>
          </div>
        </div>
      </motion.div>

      <div className="challenge-tabs relative flex gap-4 overflow-x-auto pb-3">
        {sections.map((section, index) => {
          const Icon = section.icon;
          return (
            <motion.button
              key={section.number}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.07 }}
              onClick={() => setExpanded(expanded === section.number ? "" : section.number)}
              className={`dashboard-feature-card challenge-nav-card group shrink-0 text-left transition-all duration-300 hover:-translate-y-1 ${
                expanded === section.number
                  ? "is-active"
                  : ""
              }`}
            >
              <div className={`challenge-icon mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${section.color} text-white shadow-lg`}>
                <Icon size={21} />
              </div>
              <span className="dashboard-card-number">{section.number}</span>
              <h3 className="mt-2 font-bold">{tx(section.title)}</h3>
              <div className="dashboard-card-link mt-4">
                {tx("Explore section")} <ArrowUpRight size={15} />
              </div>
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {sections.filter((section) => section.number === expanded).map((section) => {
          const Icon = section.icon;
          return (
            <motion.section
              key={section.number}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="challenge-detail-panel relative rounded-3xl p-6 md:p-8"
            >
              <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="challenge-section-label text-xs font-bold tracking-widest">BUSINESS REQUIREMENT {section.number}</span>
                  <h2 className="challenge-panel-title mt-2 text-2xl font-bold md:text-3xl">{tx(section.title)}</h2>
                  <p className="challenge-panel-subtitle mt-2 font-semibold">{tx(section.subtitle)}</p>
                  <p className="challenge-panel-description mt-3 max-w-3xl text-sm leading-7">{tx(section.description)}</p>
                </div>
                <div className="challenge-panel-icon flex h-14 w-14 items-center justify-center rounded-2xl">
                  <Icon size={27} />
                </div>
              </div>

              {section.number === "01" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {section.details.map((item) => {
                    const ItemIcon = item.icon!;
                    return (
                      <div key={tx(item.title)} className="challenge-glass-card rounded-2xl p-5">
                        <ItemIcon className="mb-3 text-teal-600" size={23} />
                        <h3 className="font-semibold text-slate-800">{tx(item.title)}</h3>
                        <p className="mt-2 text-sm leading-6 text-slate-600">{tx(item.text)}</p>
                      </div>
                    );
                  })}
                </div>
              )}

              {section.number === "02" && (
                <>
                  <div className="challenge-callout mb-5 rounded-2xl p-4 text-sm leading-6">
                    <strong>{tx("Proposed model:")}</strong> Start with free access to encourage adoption, then offer paid plans as businesses need more advanced tools. Actual prices and plan limits can be decided after validation.
                  </div>
                  <div className="grid gap-4 md:grid-cols-3">
                    {revenuePlans.map((plan, i) => (
                      <div key={tx(plan.name)} className={`challenge-revenue-card rounded-2xl border p-5 ${i === 1 ? "challenge-revenue-featured" : ""}`}>
                        <span className="text-xs font-bold uppercase tracking-wider text-teal-300">{tx(plan.name)}</span>
                        <h3 className="mt-2 text-2xl font-bold text-slate-100">{plan.price}</h3>
                        <p className="mt-2 min-h-12 text-sm leading-6 text-slate-300">{tx(plan.description)}</p>
                        <div className="mt-4 space-y-3">
                          {plan.items.map((item) => (
                            <div key={tx(item)} className="flex items-start gap-2 text-sm text-slate-200">
                              <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-teal-600" />{tx(item)}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {section.number === "03" && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {section.details.map((item) => (
                    <div key={tx(item.title)} className="challenge-glass-card flex gap-3 rounded-2xl p-4">
                      <CheckCircle2 className="mt-1 shrink-0 text-teal-600" size={20} />
                      <div><h3 className="font-semibold text-slate-800">{tx(item.title)}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{tx(item.text)}</p></div>
                    </div>
                  ))}
                </div>
              )}

              {section.number === "04" && (
                <div className="challenge-table-wrap overflow-x-auto rounded-2xl">
                  <table className="challenge-table w-full min-w-[720px] text-left text-sm">
                    <thead className="challenge-table-head">
                      <tr>
                        <th className="p-4 font-semibold">{tx("Capability")}</th>
                        <th className="p-4 font-semibold">{tx("DIY tools")}</th>
                        <th className="p-4 font-semibold">{tx("Marketing agencies")}</th>
                        <th className="p-4 font-semibold">{tx("General AI tools")}</th>
                        <th className="challenge-table-highlight p-4 font-semibold">{tx("MarketMate AI")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {comparison.map((row, i) => (
                        <tr key={tx(row.feature)} className={i % 2 ? "challenge-table-row-alt" : "challenge-table-row"}>
                          <td className="p-4 font-semibold text-slate-800">{tx(row.feature)}</td>
                          <td className="p-4 text-slate-600">{tx(row.diy)}</td>
                          <td className="p-4 text-slate-600">{tx(row.agency)}</td>
                          <td className="p-4 text-slate-600">{tx(row.ai)}</td>
                          <td className="challenge-table-highlight p-4 font-medium">{tx(row.market)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {section.number === "05" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {section.details.map((item, i) => (
                    <div key={tx(item.title)} className="challenge-glass-card rounded-2xl p-5">
                      <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-teal-100 text-sm font-bold text-teal-800">{i + 1}</div>
                      <h3 className="font-semibold text-slate-800">{tx(item.title)}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{tx(item.text)}</p>
                    </div>
                  ))}
                </div>
              )}
            </motion.section>
          );
        })}
      </AnimatePresence>

      <div className="challenge-cta relative rounded-3xl p-6 md:flex md:items-center md:justify-between md:p-8">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-teal-100"><Target size={17} /> {tx("TURN STRATEGY INTO ACTION")}</div>
          <h2 className="mt-2 text-2xl font-bold">{tx("Explore the MarketMate AI platform")}</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-teal-50/90">Move from business strategy to the tools that help small businesses plan and manage marketing.</p>
        </div>
        <button
          onClick={() => onSelect("Business Profile")}
          className="dashboard-primary-button mt-5 md:mt-0"
        >
          {tx("Open Business Profile")} <ArrowUpRight size={17} />
        </button>
      </div>
    </div>
  );
}
