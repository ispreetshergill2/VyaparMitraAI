import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import * as XLSX from "xlsx";
import {
  addCustomer, getCustomers, getPurchases, recordPurchase,
  createWinbackOffer, getOffers, redeemLoyaltyPoints,
  deleteCustomer, type Customer, type Purchase
} from "../services/customerGrowthService";
import "../styles/customer-growth.css";

type Tab = "customers" | "audience" | "offers" | "analytics";

export default function CustomerGrowthPage({ initialTab = "customers" }: { initialTab?: Tab }) {
  const { user } = useAuth();
  const { language } = useLanguage();
  const [tab, setTab] = useState<Tab>(initialTab);

  const copy = ({
    en: {
      eyebrow: "CUSTOMERS. LOYALTY. GROWTH.",
      title: "Customer Growth Hub",
      intro: "Understand customer activity and build stronger relationships using your real business records.",
      customers: "Customers",
      audience: "Audience Insights",
      offers: "Offers & Loyalty",
      analytics: "Analytics",
      loading: "Loading business records...",
      add: "Add customer",
      customerName: "Customer name",
      email: "Email address",
      phone: "Phone number",
      save: "Save customer",
      import: "Import customers",
      upload: "Upload a CSV or Excel (.xlsx) file. Columns: name, email, phone. Rows without a name and contact detail will be skipped.",
      importing: "Importing records...",
      purchase: "Record a purchase",
      choose: "Choose customer",
      amount: "Purchase amount (₹)",
      record: "Record purchase",
      rule: "Rule: 1 loyalty point for every ₹10 spent. Points are awarded when a purchase is recorded.",
      directory: "Customer directory",
      empty: "No customer records yet. Add a customer or import a file.",
      name: "Name",
      contact: "Contact",
      spent: "Spent",
      points: "Points",
      actions: "Actions",
      redeem: "Redeem 100 points",
      locked: "to unlock points",
      delete: "Delete",
      total: "Total customers",
      active: "Active · purchased within 30 days",
      inactive: "Inactive · no purchase in 30+ days",
      repeat: "Repeat purchasers",
      winback: "Win-back audience",
      winbackInfo: "Customers with no recorded purchase in the last 30 days. New customers with no purchases are included too.",
      createCode: "Create 10% win-back code",
      noInactive: "There are no inactive customers in your records.",
      outstanding: "Points outstanding",
      activeCodes: "Active win-back codes",
      threshold: "Redemption threshold",
      loyalty: "Loyalty programme",
      loyaltyInfo: "Earn 1 point for every ₹10 spent on recorded purchases. Redeem 100 points for a discount on the next purchase; apply the discount manually at checkout.",
      codes: "Win-back codes",
      noOffers: "No offers created yet. Create a win-back code from Audience Insights.",
      revenue: "Recorded revenue",
      purchases: "Recorded purchases",
      average: "Average purchase",
      activity: "Business activity",
      metricsInfo: "Metrics are calculated from customer and purchase records in your account. Campaign reach, clicks and conversions are not shown because verified tracking data is unavailable.",
      customerRecords: "Customer records",
      purchaseRecords: "Purchase records",
      revenueRecorded: "Revenue recorded",
      offersCreated: "Win-back offers created"
    },
    hi: {
      eyebrow:"ग्राहक। वफादारी। विकास।", title:"ग्राहक विकास केंद्र",
      intro:"अपने वास्तविक व्यावसायिक रिकॉर्ड से ग्राहक गतिविधि समझें और मजबूत संबंध बनाएं।",
      customers:"ग्राहक", audience:"ऑडियंस जानकारी", offers:"ऑफ़र और वफादारी", analytics:"विश्लेषण",
      loading:"व्यावसायिक रिकॉर्ड लोड हो रहे हैं...", add:"ग्राहक जोड़ें", customerName:"ग्राहक का नाम",
      email:"ईमेल पता", phone:"फ़ोन नंबर", save:"ग्राहक सेव करें", import:"ग्राहक आयात करें",
      upload:"CSV या Excel (.xlsx) अपलोड करें। कॉलम: name, email, phone। नाम और संपर्क विवरण के बिना पंक्तियां छोड़ दी जाएंगी।",
      importing:"रिकॉर्ड आयात हो रहे हैं...", purchase:"खरीद दर्ज करें", choose:"ग्राहक चुनें",
      amount:"खरीद राशि (₹)", record:"खरीद दर्ज करें",
      rule:"नियम: खर्च किए गए प्रत्येक ₹10 पर 1 लॉयल्टी पॉइंट। खरीद दर्ज होने पर पॉइंट मिलते हैं।",
      directory:"ग्राहक सूची", empty:"अभी कोई ग्राहक रिकॉर्ड नहीं है। ग्राहक जोड़ें या फ़ाइल आयात करें।",
      name:"नाम", contact:"संपर्क", spent:"खर्च", points:"पॉइंट", actions:"कार्रवाई",
      redeem:"100 पॉइंट रिडीम करें", locked:"पॉइंट अनलॉक करने के लिए", delete:"हटाएं",
      total:"कुल ग्राहक", active:"सक्रिय · पिछले 30 दिनों में खरीदारी",
      inactive:"निष्क्रिय · 30+ दिनों से खरीदारी नहीं", repeat:"बार-बार खरीदने वाले",
      winback:"वापसी ग्राहक समूह", winbackInfo:"पिछले 30 दिनों में खरीदारी दर्ज नहीं करने वाले ग्राहक। बिना खरीद वाले नए ग्राहक भी शामिल हैं।",
      createCode:"10% वापसी कोड बनाएं", noInactive:"आपके रिकॉर्ड में कोई निष्क्रिय ग्राहक नहीं है।",
      outstanding:"बाकी लॉयल्टी पॉइंट", activeCodes:"सक्रिय वापसी कोड",
      threshold:"रिडेम्पशन सीमा", loyalty:"लॉयल्टी कार्यक्रम",
      loyaltyInfo:"दर्ज खरीदारी पर प्रत्येक ₹10 के लिए 1 पॉइंट मिलता है। अगली खरीद पर छूट के लिए 100 पॉइंट रिडीम करें; चेकआउट पर छूट मैन्युअल रूप से लागू करें।",
      codes:"वापसी कोड", noOffers:"अभी कोई ऑफ़र नहीं बना है। Audience Insights से वापसी कोड बनाएं।",
      revenue:"दर्ज राजस्व", purchases:"दर्ज खरीदारी", average:"औसत खरीद",
      activity:"व्यावसायिक गतिविधि", metricsInfo:"मेट्रिक्स आपके खाते के ग्राहक और खरीद रिकॉर्ड से निकाले जाते हैं। सत्यापित ट्रैकिंग डेटा उपलब्ध न होने के कारण कैंपेन पहुंच, क्लिक और रूपांतरण नहीं दिखाए जाते।",
      customerRecords:"ग्राहक रिकॉर्ड", purchaseRecords:"खरीद रिकॉर्ड", revenueRecorded:"दर्ज राजस्व", offersCreated:"बनाए गए वापसी ऑफ़र"
    },
    kn: {
      eyebrow:"ಗ್ರಾಹಕರು. ನಿಷ್ಠೆ. ಬೆಳವಣಿಗೆ.", title:"ಗ್ರಾಹಕರ ಬೆಳವಣಿಗೆ ಕೇಂದ್ರ",
      intro:"ನಿಮ್ಮ ನೈಜ ವ್ಯವಹಾರ ದಾಖಲೆಗಳಿಂದ ಗ್ರಾಹಕರ ಚಟುವಟಿಕೆಯನ್ನು ಅರ್ಥಮಾಡಿಕೊಂಡು ಉತ್ತಮ ಸಂಬಂಧಗಳನ್ನು ಬೆಳೆಸಿಕೊಳ್ಳಿ.",
      customers:"ಗ್ರಾಹಕರು", audience:"ಗ್ರಾಹಕರ ಒಳನೋಟಗಳು", offers:"ಆಫರ್‌ಗಳು ಮತ್ತು ನಿಷ್ಠೆ", analytics:"ವಿಶ್ಲೇಷಣೆ",
      loading:"ವ್ಯವಹಾರ ದಾಖಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...", add:"ಗ್ರಾಹಕರನ್ನು ಸೇರಿಸಿ", customerName:"ಗ್ರಾಹಕರ ಹೆಸರು",
      email:"ಇಮೇಲ್ ವಿಳಾಸ", phone:"ಫೋನ್ ಸಂಖ್ಯೆ", save:"ಗ್ರಾಹಕರನ್ನು ಉಳಿಸಿ", import:"ಗ್ರಾಹಕರನ್ನು ಆಮದು ಮಾಡಿ",
      upload:"CSV ಅಥವಾ Excel (.xlsx) ಅಪ್‌ಲೋಡ್ ಮಾಡಿ. ಕಾಲಮ್‌ಗಳು: name, email, phone. ಹೆಸರು ಮತ್ತು ಸಂಪರ್ಕ ವಿವರಗಳಿಲ್ಲದ ಸಾಲುಗಳನ್ನು ಬಿಡಲಾಗುತ್ತದೆ.",
      importing:"ದಾಖಲೆಗಳನ್ನು ಆಮದು ಮಾಡಲಾಗುತ್ತಿದೆ...", purchase:"ಖರೀದಿಯನ್ನು ದಾಖಲಿಸಿ", choose:"ಗ್ರಾಹಕರನ್ನು ಆಯ್ಕೆಮಾಡಿ",
      amount:"ಖರೀದಿ ಮೊತ್ತ (₹)", record:"ಖರೀದಿಯನ್ನು ದಾಖಲಿಸಿ",
      rule:"ನಿಯಮ: ಖರ್ಚು ಮಾಡಿದ ಪ್ರತಿ ₹10ಕ್ಕೆ 1 ಲಾಯಲ್ಟಿ ಪಾಯಿಂಟ್. ಖರೀದಿ ದಾಖಲಿಸಿದಾಗ ಪಾಯಿಂಟ್‌ಗಳು ದೊರೆಯುತ್ತವೆ.",
      directory:"ಗ್ರಾಹಕರ ಪಟ್ಟಿ", empty:"ಇನ್ನೂ ಗ್ರಾಹಕರ ದಾಖಲೆಗಳಿಲ್ಲ. ಗ್ರಾಹಕರನ್ನು ಸೇರಿಸಿ ಅಥವಾ ಫೈಲ್ ಆಮದು ಮಾಡಿ.",
      name:"ಹೆಸರು", contact:"ಸಂಪರ್ಕ", spent:"ಖರ್ಚು", points:"ಪಾಯಿಂಟ್‌ಗಳು", actions:"ಕ್ರಿಯೆಗಳು",
      redeem:"100 ಪಾಯಿಂಟ್ ಬಳಸಿ", locked:"ಪಾಯಿಂಟ್‌ಗಳು ಅನ್‌ಲಾಕ್ ಮಾಡಲು", delete:"ಅಳಿಸಿ",
      total:"ಒಟ್ಟು ಗ್ರಾಹಕರು", active:"ಸಕ್ರಿಯ · ಕಳೆದ 30 ದಿನಗಳಲ್ಲಿ ಖರೀದಿ",
      inactive:"ನಿಷ್ಕ್ರಿಯ · 30+ ದಿನಗಳಿಂದ ಖರೀದಿ ಇಲ್ಲ", repeat:"ಮರುಖರೀದಿ ಗ್ರಾಹಕರು",
      winback:"ಮರುಗ್ರಾಹಕ ಗುಂಪು", winbackInfo:"ಕಳೆದ 30 ದಿನಗಳಲ್ಲಿ ಖರೀದಿ ದಾಖಲಿಸದ ಗ್ರಾಹಕರು. ಖರೀದಿ ಮಾಡದ ಹೊಸ ಗ್ರಾಹಕರೂ ಸೇರಿದ್ದಾರೆ.",
      createCode:"10% ಮರುಗ್ರಾಹಕ ಕೋಡ್ ರಚಿಸಿ", noInactive:"ನಿಮ್ಮ ದಾಖಲೆಗಳಲ್ಲಿ ನಿಷ್ಕ್ರಿಯ ಗ್ರಾಹಕರಿಲ್ಲ.",
      outstanding:"ಬಾಕಿ ಇರುವ ಪಾಯಿಂಟ್‌ಗಳು", activeCodes:"ಸಕ್ರಿಯ ಮರುಗ್ರಾಹಕ ಕೋಡ್‌ಗಳು",
      threshold:"ರಿಡೀಮ್ ಮಿತಿ", loyalty:"ಗ್ರಾಹಕ ನಿಷ್ಠೆ ಕಾರ್ಯಕ್ರಮ",
      loyaltyInfo:"ದಾಖಲಾದ ಖರೀದಿಯಲ್ಲಿ ಪ್ರತಿ ₹10ಕ್ಕೆ 1 ಪಾಯಿಂಟ್ ಸಿಗುತ್ತದೆ. ಮುಂದಿನ ಖರೀದಿಯ ರಿಯಾಯಿತಿಗೆ 100 ಪಾಯಿಂಟ್ ಬಳಸಿ; ಚೆಕ್‌ಔಟ್‌ನಲ್ಲಿ ರಿಯಾಯಿತಿಯನ್ನು ಕೈಯಾರೆ ಅನ್ವಯಿಸಿ.",
      codes:"ಮರುಗ್ರಾಹಕ ಕೋಡ್‌ಗಳು", noOffers:"ಇನ್ನೂ ಯಾವುದೇ ಆಫರ್ ರಚಿಸಿಲ್ಲ. Audience Insights ನಿಂದ ಕೋಡ್ ರಚಿಸಿ.",
      revenue:"ದಾಖಲಾದ ಆದಾಯ", purchases:"ದಾಖಲಾದ ಖರೀದಿಗಳು", average:"ಸರಾಸರಿ ಖರೀದಿ",
      activity:"ವ್ಯವಹಾರ ಚಟುವಟಿಕೆ", metricsInfo:"ನಿಮ್ಮ ಖಾತೆಯ ಖರೀದಿ ಮತ್ತು ಗ್ರಾಹಕರ ದಾಖಲೆಗಳಿಂದ ಅಂಕಿಅಂಶಗಳನ್ನು ಲೆಕ್ಕಹಾಕಲಾಗುತ್ತದೆ. ಪರಿಶೀಲಿತ ಟ್ರ್ಯಾಕಿಂಗ್ ಡೇಟಾ ಇಲ್ಲದ ಕಾರಣ ಪ್ರಚಾರದ ತಲುಪುವಿಕೆ, ಕ್ಲಿಕ್‌ಗಳು ಮತ್ತು ಪರಿವರ್ತನೆ ತೋರಿಸಲಾಗುವುದಿಲ್ಲ.",
      customerRecords:"ಗ್ರಾಹಕರ ದಾಖಲೆಗಳು", purchaseRecords:"ಖರೀದಿ ದಾಖಲೆಗಳು", revenueRecorded:"ದಾಖಲಾದ ಆದಾಯ", offersCreated:"ರಚಿಸಿದ ಮರುಗ್ರಾಹಕ ಆಫರ್‌ಗಳು"
    },
    bn: {
      eyebrow:"গ্রাহক। আনুগত্য। বৃদ্ধি।", title:"গ্রাহক বৃদ্ধির কেন্দ্র",
      intro:"আপনার প্রকৃত ব্যবসায়িক রেকর্ড ব্যবহার করে গ্রাহকদের কার্যকলাপ বুঝুন এবং দীর্ঘস্থায়ী সম্পর্ক গড়ুন।",
      customers:"গ্রাহক", audience:"গ্রাহক অন্তর্দৃষ্টি", offers:"অফার ও আনুগত্য", analytics:"বিশ্লেষণ",
      loading:"ব্যবসার রেকর্ড লোড হচ্ছে...", add:"গ্রাহক যোগ করুন", customerName:"গ্রাহকের নাম",
      email:"ইমেল ঠিকানা", phone:"ফোন নম্বর", save:"গ্রাহক সংরক্ষণ করুন", import:"গ্রাহক আমদানি করুন",
      upload:"CSV বা Excel (.xlsx) আপলোড করুন। কলাম: name, email, phone। নাম ও যোগাযোগের তথ্য না থাকলে সারি বাদ যাবে।",
      importing:"রেকর্ড আমদানি হচ্ছে...", purchase:"কেনাকাটা নথিভুক্ত করুন", choose:"গ্রাহক বেছে নিন",
      amount:"কেনাকাটার পরিমাণ (₹)", record:"কেনাকাটা নথিভুক্ত করুন",
      rule:"নিয়ম: প্রতি ₹10 খরচে 1টি লয়্যালটি পয়েন্ট। কেনাকাটা নথিভুক্ত হলে পয়েন্ট দেওয়া হয়।",
      directory:"গ্রাহক তালিকা", empty:"এখনও কোনো গ্রাহকের রেকর্ড নেই। গ্রাহক যোগ করুন বা ফাইল আমদানি করুন।",
      name:"নাম", contact:"যোগাযোগ", spent:"খরচ", points:"পয়েন্ট", actions:"কাজ",
      redeem:"100 পয়েন্ট ব্যবহার করুন", locked:"পয়েন্ট আনলক করতে বাকি", delete:"মুছুন",
      total:"মোট গ্রাহক", active:"সক্রিয় · গত 30 দিনে কেনাকাটা",
      inactive:"নিষ্ক্রিয় · 30+ দিনে কেনাকাটা নেই", repeat:"পুনরায় কেনাকাটা করেছেন",
      winback:"ফিরিয়ে আনার গ্রাহকগোষ্ঠী", winbackInfo:"গত 30 দিনে কেনাকাটার রেকর্ড নেই এমন গ্রাহক। নতুন গ্রাহকরাও অন্তর্ভুক্ত।",
      createCode:"10% ফিরিয়ে আনার কোড তৈরি করুন", noInactive:"আপনার রেকর্ডে কোনো নিষ্ক্রিয় গ্রাহক নেই।",
      outstanding:"অবশিষ্ট পয়েন্ট", activeCodes:"সক্রিয় ফিরিয়ে আনার কোড",
      threshold:"রিডিম করার সীমা", loyalty:"লয়্যালটি প্রোগ্রাম",
      loyaltyInfo:"নথিভুক্ত কেনাকাটায় প্রতি ₹10-এ 1 পয়েন্ট পান। পরবর্তী কেনাকাটায় ছাড়ের জন্য 100 পয়েন্ট ব্যবহার করুন; চেকআউটে হাতে ছাড় প্রয়োগ করুন।",
      codes:"ফিরিয়ে আনার কোড", noOffers:"এখনও কোনো অফার তৈরি হয়নি। Audience Insights থেকে কোড তৈরি করুন।",
      revenue:"নথিভুক্ত আয়", purchases:"নথিভুক্ত কেনাকাটা", average:"গড় কেনাকাটা",
      activity:"ব্যবসার কার্যকলাপ", metricsInfo:"আপনার অ্যাকাউন্টের গ্রাহক ও কেনাকাটার রেকর্ড থেকে পরিমাপ করা হয়। যাচাইকৃত ট্র্যাকিং ডেটা না থাকায় ক্যাম্পেইনের পৌঁছানো, ক্লিক ও রূপান্তর দেখানো হয় না।",
      customerRecords:"গ্রাহকের রেকর্ড", purchaseRecords:"কেনাকাটার রেকর্ড", revenueRecorded:"নথিভুক্ত আয়", offersCreated:"তৈরি করা ফিরিয়ে আনার অফার"
    },
    pa: {
      eyebrow:"ਗਾਹਕ। ਵਫ਼ਾਦਾਰੀ। ਤਰੱਕੀ।", title:"ਗਾਹਕ ਵਿਕਾਸ ਕੇਂਦਰ",
      intro:"ਆਪਣੇ ਅਸਲ ਕਾਰੋਬਾਰੀ ਰਿਕਾਰਡਾਂ ਨਾਲ ਗਾਹਕਾਂ ਦੀ ਗਤੀਵਿਧੀ ਸਮਝੋ ਅਤੇ ਲੰਬੇ ਸਮੇਂ ਦੇ ਰਿਸ਼ਤੇ ਬਣਾਓ।",
      customers:"ਗਾਹਕ", audience:"ਗਾਹਕ ਜਾਣਕਾਰੀ", offers:"ਪੇਸ਼ਕਸ਼ਾਂ ਅਤੇ ਵਫ਼ਾਦਾਰੀ", analytics:"ਵਿਸ਼ਲੇਸ਼ਣ",
      loading:"ਕਾਰੋਬਾਰੀ ਰਿਕਾਰਡ ਲੋਡ ਹੋ ਰਹੇ ਹਨ...", add:"ਗਾਹਕ ਜੋੜੋ", customerName:"ਗਾਹਕ ਦਾ ਨਾਮ",
      email:"ਈਮੇਲ ਪਤਾ", phone:"ਫ਼ੋਨ ਨੰਬਰ", save:"ਗਾਹਕ ਸੰਭਾਲੋ", import:"ਗਾਹਕ ਇੰਪੋਰਟ ਕਰੋ",
      upload:"CSV ਜਾਂ Excel (.xlsx) ਅਪਲੋਡ ਕਰੋ। ਕਾਲਮ: name, email, phone। ਨਾਮ ਅਤੇ ਸੰਪਰਕ ਵੇਰਵੇ ਤੋਂ ਬਿਨਾਂ ਕਤਾਰਾਂ ਛੱਡੀਆਂ ਜਾਣਗੀਆਂ।",
      importing:"ਰਿਕਾਰਡ ਇੰਪੋਰਟ ਹੋ ਰਹੇ ਹਨ...", purchase:"ਖਰੀਦ ਦਰਜ ਕਰੋ", choose:"ਗਾਹਕ ਚੁਣੋ",
      amount:"ਖਰੀਦ ਦੀ ਰਕਮ (₹)", record:"ਖਰੀਦ ਦਰਜ ਕਰੋ",
      rule:"ਨਿਯਮ: ਖਰਚੇ ਗਏ ਹਰ ₹10 ਲਈ 1 ਲਾਇਲਟੀ ਪੁਆਇੰਟ। ਖਰੀਦ ਦਰਜ ਹੋਣ 'ਤੇ ਪੁਆਇੰਟ ਮਿਲਦੇ ਹਨ।",
      directory:"ਗਾਹਕ ਸੂਚੀ", empty:"ਹਾਲੇ ਕੋਈ ਗਾਹਕ ਰਿਕਾਰਡ ਨਹੀਂ। ਗਾਹਕ ਜੋੜੋ ਜਾਂ ਫ਼ਾਈਲ ਇੰਪੋਰਟ ਕਰੋ।",
      name:"ਨਾਮ", contact:"ਸੰਪਰਕ", spent:"ਖਰਚ", points:"ਪੁਆਇੰਟ", actions:"ਕਾਰਵਾਈਆਂ",
      redeem:"100 ਪੁਆਇੰਟ ਵਰਤੋ", locked:"ਪੁਆਇੰਟ ਖੋਲ੍ਹਣ ਲਈ ਬਾਕੀ", delete:"ਮਿਟਾਓ",
      total:"ਕੁੱਲ ਗਾਹਕ", active:"ਸਰਗਰਮ · ਪਿਛਲੇ 30 ਦਿਨਾਂ ਵਿੱਚ ਖਰੀਦ",
      inactive:"ਗੈਰ-ਸਰਗਰਮ · 30+ ਦਿਨਾਂ ਤੋਂ ਖਰੀਦ ਨਹੀਂ", repeat:"ਦੁਬਾਰਾ ਖਰੀਦਣ ਵਾਲੇ",
      winback:"ਵਾਪਸ ਲਿਆਉਣ ਵਾਲੇ ਗਾਹਕ", winbackInfo:"ਪਿਛਲੇ 30 ਦਿਨਾਂ ਵਿੱਚ ਖਰੀਦ ਦਰਜ ਨਾ ਕਰਵਾਉਣ ਵਾਲੇ ਗਾਹਕ। ਨਵੇਂ ਗਾਹਕ ਵੀ ਸ਼ਾਮਲ ਹਨ।",
      createCode:"10% ਵਾਪਸੀ ਕੋਡ ਬਣਾਓ", noInactive:"ਤੁਹਾਡੇ ਰਿਕਾਰਡਾਂ ਵਿੱਚ ਕੋਈ ਗੈਰ-ਸਰਗਰਮ ਗਾਹਕ ਨਹੀਂ।",
      outstanding:"ਬਾਕੀ ਲਾਇਲਟੀ ਪੁਆਇੰਟ", activeCodes:"ਸਰਗਰਮ ਵਾਪਸੀ ਕੋਡ",
      threshold:"ਰਿਡੀਮ ਕਰਨ ਦੀ ਹੱਦ", loyalty:"ਲਾਇਲਟੀ ਪ੍ਰੋਗਰਾਮ",
      loyaltyInfo:"ਦਰਜ ਕੀਤੀ ਖਰੀਦ ਦੇ ਹਰ ₹10 ਲਈ 1 ਪੁਆਇੰਟ ਮਿਲਦਾ ਹੈ। ਅਗਲੀ ਖਰੀਦ 'ਤੇ ਛੋਟ ਲਈ 100 ਪੁਆਇੰਟ ਵਰਤੋ; ਚੈੱਕਆਉਟ ਵੇਲੇ ਛੋਟ ਹੱਥੀਂ ਲਾਗੂ ਕਰੋ।",
      codes:"ਵਾਪਸੀ ਕੋਡ", noOffers:"ਹਾਲੇ ਕੋਈ ਪੇਸ਼ਕਸ਼ ਨਹੀਂ ਬਣਾਈ ਗਈ। Audience Insights ਤੋਂ ਕੋਡ ਬਣਾਓ।",
      revenue:"ਦਰਜ ਆਮਦਨ", purchases:"ਦਰਜ ਖਰੀਦਾਂ", average:"ਔਸਤ ਖਰੀਦ",
      activity:"ਕਾਰੋਬਾਰੀ ਗਤੀਵਿਧੀ", metricsInfo:"ਅੰਕੜੇ ਤੁਹਾਡੇ ਖਾਤੇ ਦੇ ਗਾਹਕ ਅਤੇ ਖਰੀਦ ਰਿਕਾਰਡਾਂ ਤੋਂ ਗਿਣੇ ਜਾਂਦੇ ਹਨ। ਪ੍ਰਮਾਣਿਤ ਟ੍ਰੈਕਿੰਗ ਡੇਟਾ ਨਾ ਹੋਣ ਕਰਕੇ ਮੁਹਿੰਮ ਦੀ ਪਹੁੰਚ, ਕਲਿੱਕ ਅਤੇ ਬਦਲਾਅ ਨਹੀਂ ਦਿਖਾਏ ਜਾਂਦੇ।",
      customerRecords:"ਗਾਹਕ ਰਿਕਾਰਡ", purchaseRecords:"ਖਰੀਦ ਰਿਕਾਰਡ", revenueRecorded:"ਦਰਜ ਆਮਦਨ", offersCreated:"ਬਣਾਈਆਂ ਵਾਪਸੀ ਪੇਸ਼ਕਸ਼ਾਂ"
    }
  } as const)[language];

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [selected, setSelected] = useState("");
  const [amount, setAmount] = useState("");
  const [importing, setImporting] = useState(false);

  async function refresh() {
    if (!user) return;
    setLoading(true);
    try {
      const [c, p, o] = await Promise.all([
        getCustomers(user.uid), getPurchases(user.uid), getOffers(user.uid)
      ]);
      setCustomers(c); setPurchases(p); setOffers(o);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load business data.");
    } finally { setLoading(false); }
  }

  useEffect(() => { void refresh(); }, [user]);

  async function submitCustomer(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !name.trim() || (!email.trim() && !phone.trim())) {
      setError("Enter a name and at least an email or phone number."); return;
    }
    try {
      await addCustomer(user.uid, { name: name.trim(), email: email.trim(), phone: phone.trim() });
      setName(""); setEmail(""); setPhone("");
      setMessage("Customer saved."); setError(""); await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save customer."); }
  }

  async function submitPurchase() {
    if (!user || !selected || !amount) return;
    try {
      await recordPurchase(user.uid, selected, Number(amount));
      setAmount(""); setMessage("Purchase recorded and loyalty points awarded."); setError("");
      await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Purchase could not be recorded."); }
  }

  
async function importFile(file?: File) {
  if (!file || !user) return;

  setImporting(true);
  setError("");
  setMessage("");

  let customerCount = 0;
  let purchaseCount = 0;
  let skippedCount = 0;

  try {
    const data = await file.arrayBuffer();
    const workbook = XLSX.read(data, { type: "array" });

    const sheetName = workbook.SheetNames[0];
    if (!sheetName) throw new Error("No worksheet found.");

    const worksheet = workbook.Sheets[sheetName];

    // Read every row without assuming the first row contains headers.
    const matrix: unknown[][] = XLSX.utils.sheet_to_json(
      worksheet,
      { header: 1, defval: "", raw: false }
    );

    const clean = (v: unknown) =>
      String(v ?? "").replace(/^\uFEFF/, "").trim().toLowerCase();

    // Find the row containing actual customer column names.
    const headerIndex = matrix.findIndex(row => {
      const headers = row.map(clean);
      const hasName = headers.some(h =>
        ["name", "customer", "customer_name"].includes(h)
      );
      const hasContact = headers.includes("email") ||
        headers.includes("phone") ||
        headers.includes("mobile");

      return hasName && hasContact;
    });

    if (headerIndex < 0) {
      console.error("CSV rows preview:", matrix.slice(0, 8));
      throw new Error(
        "Could not find a header row. Required columns: customer_name (or name) and email or phone."
      );
    }

    const headers = matrix[headerIndex].map(clean);
    const rows = matrix.slice(headerIndex + 1);

    console.log("Detected import headers:", headers);
    console.log("Detected data rows:", rows.length);

    const emailKey = (v: unknown) =>
      String(v ?? "").trim().toLowerCase();

    const phoneKey = (v: unknown) =>
      String(v ?? "").replace(/\D/g, "").replace(/^0+/, "");

    const knownCustomers = [...customers];

    for (const cells of rows) {
      const row: Record<string, unknown> = {};
      headers.forEach((header, i) => {
        if (header) row[header] = cells[i] ?? "";
      });

      const customerName = String(
        row.customer_name || row.name || row.customer || ""
      ).trim();

      const email = emailKey(row.email);
      const phone = phoneKey(row.phone || row.mobile);

      if (!customerName || (!email && !phone)) {
        skippedCount++;
        continue;
      }

      let customer = knownCustomers.find(c =>
        Boolean(
          (email && emailKey(c.email) === email) ||
          (phone && phoneKey(c.phone) === phone)
        )
      );

      if (!customer) {
        const ref = await addCustomer(user.uid, {
          name: customerName,
          email,
          phone
        });

        customer = {
          id: ref.id,
          name: customerName,
          email,
          phone,
          totalSpent: 0,
          loyaltyPoints: 0
        };

        knownCustomers.push(customer);
        customerCount++;
      }

      const rawAmount = row.amount;
      if (String(rawAmount ?? "").trim() !== "") {
        const purchaseAmount = Number(
          String(rawAmount).replace(/[₹,\s]/g, "")
        );

        if (!Number.isFinite(purchaseAmount) || purchaseAmount <= 0) {
          skippedCount++;
          continue;
        }

        await recordPurchase(user.uid, customer.id, purchaseAmount);
        purchaseCount++;
      }
    }

    await refresh();

    setMessage(
      `Import complete: ${customerCount} new customers, ${purchaseCount} purchases imported, ${skippedCount} rows skipped.`
    );

    console.log("Customer import completed", {
      customerCount,
      purchaseCount,
      skippedCount,
      totalRows: rows.length,
      headers
    });

  } catch (e) {
    console.error("Import error:", e);
    setError(e instanceof Error ? e.message : "Import failed.");
  } finally {
    setImporting(false);
  }
}


  const totalRevenue = purchases.reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const inactive = customers.filter(c =>
    !c.lastPurchaseAt || Date.now() - c.lastPurchaseAt > 30 * 86400000
  );
  const repeat = customers.filter(c => c.totalSpent > 0 && purchases.filter(p => p.customerId === c.id).length > 1);

  async function makeOffer(customerId: string) {
    if (!user) return;
    try {
      const code = await createWinbackOffer(user.uid, customerId);
      setMessage(`Win-back code created: ${code}`);
      await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not create offer."); }
  }

  async function redeem(customerId: string) {
    if (!user) return;
    try {
      await redeemLoyaltyPoints(user.uid, customerId);
      setMessage("100 loyalty points redeemed for the next purchase discount.");
      await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Redemption failed."); }
  }

  const money = (n: number) => new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0
  }).format(n);

  return (
    <section className="growth-page">
      <div className="growth-heading">
        <span className="dashboard-eyebrow">{copy.eyebrow}</span>
        <h1>{copy.title}</h1>
        <p>{copy.intro}</p>
      </div>

      <nav className="growth-tabs">
        {([
          ["customers", copy.customers],
          ["audience", copy.audience],
          ["offers", copy.offers],
          ["analytics", copy.analytics]
        ] as const).map(([key, label]) =>
          <button key={key} className={tab === key ? "active" : ""} onClick={() => setTab(key)}>{label}</button>
        )}
      </nav>

      {message && <p className="growth-success">{message}</p>}
      {error && <p className="growth-error">{error}</p>}
      {loading ? <p>{copy.loading}</p> : <>
        {tab === "customers" && <>
          <div className="growth-grid">
            <form className="growth-panel" onSubmit={submitCustomer}>
              <h2>{copy.add}</h2>
              <input placeholder={copy.customerName} value={name} onChange={e => setName(e.target.value)} required />
              <input placeholder={copy.email} type="email" value={email} onChange={e => setEmail(e.target.value)} />
              <input placeholder={copy.phone} value={phone} onChange={e => setPhone(e.target.value)} />
              <button type="submit">{copy.save}</button>
            </form>
            <div className="growth-panel">
              <h2>{copy.import}</h2>
              <p>{copy.upload}</p>
              <input type="file" accept=".csv,.xlsx,.xls" onChange={e => void importFile(e.target.files?.[0])} />
              {importing && <p>{copy.importing}</p>}
            </div>
          </div>
          <div className="growth-panel">
            <h2>{copy.purchase}</h2>
            <div className="growth-inline">
              <select value={selected} onChange={e => setSelected(e.target.value)}>
                <option value="">{copy.choose}</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <input type="number" min="0.01" step="0.01" placeholder={copy.amount} value={amount} onChange={e => setAmount(e.target.value)} />
              <button onClick={() => void submitPurchase()} disabled={!selected || !amount}>{copy.record}</button>
            </div>
            <small>{copy.rule}</small>
          </div>
          <div className="growth-panel">
            <h2>{copy.directory} · {customers.length}</h2>
            {customers.length === 0 ? <p>{copy.empty}</p> :
              <div className="growth-table-wrap"><table><thead><tr><th>{copy.name}</th><th>{copy.contact}</th><th>{copy.spent}</th><th>{copy.points}</th><th>{copy.actions}</th></tr></thead>
                <tbody>{customers.map(c => <tr key={c.id}>
                  <td>{c.name}</td><td>{c.email || c.phone || "—"}</td>
                  <td>{money(c.totalSpent || 0)}</td><td>{c.loyaltyPoints || 0}</td>
                  <td>
                    {(c.loyaltyPoints || 0) >= 100 ? (
                      <button onClick={() => void redeem(c.id)}>{copy.redeem}</button>
                    ) : (
                      <span className="loyalty-locked" title="Earn at least 100 points to redeem">
                        🔒 {100 - (c.loyaltyPoints || 0)} {copy.locked}
                      </span>
                    )}
                    <button className="growth-danger" onClick={async () => { if (user && confirm("Delete this customer record?")) { await deleteCustomer(user.uid, c.id); await refresh(); } }}>{copy.delete}</button>
                  </td>
                </tr>)}</tbody></table></div>}
          </div>
        </>}

        {tab === "audience" && <>
          <div className="growth-metrics">
            <article><small>{copy.total}</small><strong>{customers.length}</strong></article>
            <article><small>{copy.active}</small><strong>{customers.length - inactive.length}</strong></article>
            <article><small>{copy.inactive}</small><strong>{inactive.length}</strong></article>
            <article><small>{copy.repeat}</small><strong>{repeat.length}</strong></article>
          </div>
          <div className="growth-panel"><h2>{copy.winback}</h2>
            <p>{copy.winbackInfo}</p>
            {inactive.length ? inactive.map(c => <div className="growth-list-row" key={c.id}>
              <span><b>{c.name}</b><small>{c.email || c.phone} · Lifetime spend {money(c.totalSpent || 0)}</small></span>
              <button onClick={() => void makeOffer(c.id)}>{copy.createCode}</button>
            </div>) : <p>{copy.noInactive}</p>}
          </div>
        </>}

        {tab === "offers" && <>
          <div className="growth-metrics">
            <article><small>{copy.outstanding}</small><strong>{customers.reduce((s,c) => s + (c.loyaltyPoints || 0), 0)}</strong></article>
            <article><small>{copy.activeCodes}</small><strong>{offers.filter(o => o.status === "active").length}</strong></article>
            <article><small>{copy.threshold}</small><strong>100 pts</strong></article>
          </div>
          <div className="growth-panel"><h2>{copy.loyalty}</h2>
            <p>{copy.loyaltyInfo}</p>
            <h2>{copy.codes}</h2>
            {offers.length ? offers.map(o => <div className="growth-list-row" key={o.id}>
              <span><b>{o.code}</b><small>{o.discountPercent}% discount · {o.status}</small></span>
            </div>) : <p>{copy.noOffers}</p>}
          </div>
        </>}

        {tab === "analytics" && <>
          <div className="growth-metrics">
            <article><small>{copy.revenue}</small><strong>{money(totalRevenue)}</strong></article>
            <article><small>{copy.purchases}</small><strong>{purchases.length}</strong></article>
            <article><small>{copy.average}</small><strong>{money(purchases.length ? totalRevenue / purchases.length : 0)}</strong></article>
            <article><small>Customers</small><strong>{customers.length}</strong></article>
          </div>
          <div className="growth-panel"><h2>{copy.activity}</h2>
            <p>{copy.metricsInfo}</p>
            <div className="growth-list-row"><span>{copy.customerRecords}</span><b>{customers.length}</b></div>
            <div className="growth-list-row"><span>{copy.purchaseRecords}</span><b>{purchases.length}</b></div>
            <div className="growth-list-row"><span>{copy.revenueRecorded}</span><b>{money(totalRevenue)}</b></div>
            <div className="growth-list-row"><span>{copy.offersCreated}</span><b>{offers.length}</b></div>
          </div>
        </>}
      </>}
    </section>
  );
}
