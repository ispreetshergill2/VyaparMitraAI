import { useEffect, useRef, useState } from "react";
import {
  Bot, Send, Sparkles, LoaderCircle, Mic, MicOff, Volume2,
  VolumeX, Languages, RotateCcw, MessageCircle, AudioLines,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import {
  getBusinessProfile,
  getBusinessProducts,
} from "../services/businessService";
import { askCopilot, transcribeVoice } from "../services/aiService";
import type {
  BusinessProfile,
  BusinessProduct,
} from "../services/businessService";

interface Message {
  role: "user" | "assistant";
  content: string;
  provider?: string;
}

type VoiceState = "idle" | "listening" | "processing" | "speaking";



const speechLanguages: Record<string, { name: string; locale: string }> = {
  en: { name: "English", locale: "en-IN" },
  hi: { name: "Hindi", locale: "hi-IN" },
  kn: { name: "Kannada", locale: "kn-IN" },
  bn: { name: "Bengali", locale: "bn-IN" },
  pa: { name: "Punjabi", locale: "pa-IN" },
};

const voiceCopy: Record<string, Record<string, string>> = {
  en: {
    welcome: "Hello! I'm GrowthPilot, your AI business growth partner. Speak or type a question about your business.",
    start: "Start speaking",
    listening: "I'm listening...",
    processing: "Thinking about your question...",
    speaking: "Speaking response...",
    stop: "Stop listening",
    language: "Speaking language",
    textMode: "Or type your question",
    placeholder: "Ask GrowthPilot anything...",
    replay: "Replay last response",
    stopAudio: "Stop speaking",
    voiceUnavailable: "Speech recognition isn't supported in this browser. You can still chat using text.",
    micError: "Microphone access was blocked or unavailable. Please allow microphone access or use text chat.",
    suggestions: "TRY ASKING",
    suggestion1: "Create a 7-day marketing strategy for my business.",
    suggestion2: "How can I attract more local customers?",
    suggestion3: "Suggest a campaign for my best-selling product.",
    suggestion4: "How can I improve my social media engagement?",
    online: "AI PARTNER ONLINE",
  },
  hi: {
    welcome: "नमस्ते! मैं GrowthPilot हूँ, आपका AI बिज़नेस ग्रोथ पार्टनर। अपने व्यवसाय के बारे में बोलें या सवाल लिखें।",
    start: "बोलना शुरू करें",
    listening: "मैं सुन रहा हूँ...",
    processing: "आपके सवाल पर विचार कर रहा हूँ...",
    speaking: "जवाब बोल रहा हूँ...",
    stop: "सुनना बंद करें",
    language: "बोलने की भाषा",
    textMode: "या अपना सवाल लिखें",
    placeholder: "GrowthPilot से कुछ भी पूछें...",
    replay: "पिछला जवाब फिर सुनें",
    stopAudio: "बोलना बंद करें",
    voiceUnavailable: "इस ब्राउज़र में स्पीच रिकग्निशन उपलब्ध नहीं है। आप टेक्स्ट चैट कर सकते हैं।",
    micError: "माइक्रोफ़ोन उपलब्ध नहीं है। अनुमति दें या टेक्स्ट चैट का उपयोग करें।",
    suggestions: "यह पूछकर देखें",
    suggestion1: "मेरे व्यवसाय के लिए 7 दिन की मार्केटिंग रणनीति बनाएँ।",
    suggestion2: "मैं स्थानीय ग्राहकों को कैसे आकर्षित करूँ?",
    suggestion3: "मेरे सबसे अधिक बिकने वाले उत्पाद के लिए अभियान सुझाएँ।",
    suggestion4: "सोशल मीडिया एंगेजमेंट कैसे बढ़ाऊँ?",
    online: "AI पार्टनर ऑनलाइन",
  },
  kn: {
    welcome: "ನಮಸ್ಕಾರ! ನಾನು GrowthPilot, ನಿಮ್ಮ AI ವ್ಯಾಪಾರ ಬೆಳವಣಿಗೆಯ ಸಹಾಯಕ. ನಿಮ್ಮ ವ್ಯಾಪಾರದ ಬಗ್ಗೆ ಮಾತನಾಡಿ ಅಥವಾ ಪ್ರಶ್ನೆ ಟೈಪ್ ಮಾಡಿ.",
    start: "ಮಾತನಾಡಲು ಪ್ರಾರಂಭಿಸಿ",
    listening: "ನಾನು ಕೇಳುತ್ತಿದ್ದೇನೆ...",
    processing: "ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಪರಿಶೀಲಿಸುತ್ತಿದ್ದೇನೆ...",
    speaking: "ಉತ್ತರವನ್ನು ಹೇಳುತ್ತಿದ್ದೇನೆ...",
    stop: "ಕೇಳುವುದನ್ನು ನಿಲ್ಲಿಸಿ",
    language: "ಮಾತನಾಡುವ ಭಾಷೆ",
    textMode: "ಅಥವಾ ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಟೈಪ್ ಮಾಡಿ",
    placeholder: "GrowthPilot ಅನ್ನು ಏನಾದರೂ ಕೇಳಿ...",
    replay: "ಹಿಂದಿನ ಉತ್ತರವನ್ನು ಮತ್ತೆ ಕೇಳಿ",
    stopAudio: "ಮಾತನಾಡುವುದನ್ನು ನಿಲ್ಲಿಸಿ",
    voiceUnavailable: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಲಭ್ಯವಿಲ್ಲ. ಪಠ್ಯ ಚಾಟ್ ಬಳಸಿ.",
    micError: "ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ಲಭ್ಯವಿಲ್ಲ. ಅನುಮತಿ ನೀಡಿ ಅಥವಾ ಪಠ್ಯ ಚಾಟ್ ಬಳಸಿ.",
    suggestions: "ಇದನ್ನು ಕೇಳಿ",
    suggestion1: "ನನ್ನ ವ್ಯಾಪಾರಕ್ಕಾಗಿ 7 ದಿನಗಳ ಮಾರ್ಕೆಟಿಂಗ್ ಯೋಜನೆ ರಚಿಸಿ.",
    suggestion2: "ಸ್ಥಳೀಯ ಗ್ರಾಹಕರನ್ನು ಹೇಗೆ ಆಕರ್ಷಿಸಬಹುದು?",
    suggestion3: "ನನ್ನ ಹೆಚ್ಚು ಮಾರಾಟವಾಗುವ ಉತ್ಪನ್ನಕ್ಕೆ ಅಭಿಯಾನ ಸೂಚಿಸಿ.",
    suggestion4: "ಸಾಮಾಜಿಕ ಮಾಧ್ಯಮ ತೊಡಗಿಸಿಕೊಳ್ಳುವಿಕೆಯನ್ನು ಹೇಗೆ ಹೆಚ್ಚಿಸಬಹುದು?",
    online: "AI ಸಹಾಯಕ ಆನ್‌ಲೈನ್",
  },
  bn: {
    welcome: "নমস্কার! আমি GrowthPilot, আপনার AI ব্যবসায়িক উন্নয়ন সহযোগী। আপনার ব্যবসা সম্পর্কে বলুন বা প্রশ্ন লিখুন।",
    start: "কথা বলা শুরু করুন",
    listening: "আমি শুনছি...",
    processing: "আপনার প্রশ্নটি ভাবছি...",
    speaking: "উত্তর বলছি...",
    stop: "শোনা বন্ধ করুন",
    language: "কথা বলার ভাষা",
    textMode: "অথবা আপনার প্রশ্ন লিখুন",
    placeholder: "GrowthPilot-কে যেকোনো প্রশ্ন করুন...",
    replay: "শেষ উত্তরটি আবার শুনুন",
    stopAudio: "কথা বলা বন্ধ করুন",
    voiceUnavailable: "এই ব্রাউজারে স্পিচ রিকগনিশন নেই। আপনি টেক্সট চ্যাট ব্যবহার করতে পারেন।",
    micError: "মাইক্রোফোনের অনুমতি পাওয়া যায়নি। অনুমতি দিন অথবা টেক্সট চ্যাট ব্যবহার করুন।",
    suggestions: "এগুলো জিজ্ঞাসা করে দেখুন",
    suggestion1: "আমার ব্যবসার জন্য ৭ দিনের মার্কেটিং পরিকল্পনা তৈরি করুন।",
    suggestion2: "আমি কীভাবে আরও স্থানীয় গ্রাহক আকর্ষণ করব?",
    suggestion3: "আমার সবচেয়ে বেশি বিক্রি হওয়া পণ্যের জন্য একটি প্রচারাভিযান দিন।",
    suggestion4: "সোশ্যাল মিডিয়ায় সম্পৃক্ততা কীভাবে বাড়াব?",
    online: "AI সহযোগী অনলাইন",
  },
  pa: {
    welcome: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ GrowthPilot ਹਾਂ, ਤੁਹਾਡਾ AI ਕਾਰੋਬਾਰੀ ਵਿਕਾਸ ਸਾਥੀ। ਆਪਣੇ ਕਾਰੋਬਾਰ ਬਾਰੇ ਬੋਲੋ ਜਾਂ ਸਵਾਲ ਲਿਖੋ।",
    start: "ਬੋਲਣਾ ਸ਼ੁਰੂ ਕਰੋ",
    listening: "ਮੈਂ ਸੁਣ ਰਿਹਾ ਹਾਂ...",
    processing: "ਤੁਹਾਡੇ ਸਵਾਲ ਬਾਰੇ ਸੋਚ ਰਿਹਾ ਹਾਂ...",
    speaking: "ਜਵਾਬ ਬੋਲ ਰਿਹਾ ਹਾਂ...",
    stop: "ਸੁਣਨਾ ਬੰਦ ਕਰੋ",
    language: "ਬੋਲਣ ਦੀ ਭਾਸ਼ਾ",
    textMode: "ਜਾਂ ਆਪਣਾ ਸਵਾਲ ਲਿਖੋ",
    placeholder: "GrowthPilot ਨੂੰ ਕੁਝ ਵੀ ਪੁੱਛੋ...",
    replay: "ਪਿਛਲਾ ਜਵਾਬ ਦੁਬਾਰਾ ਸੁਣੋ",
    stopAudio: "ਬੋਲਣਾ ਬੰਦ ਕਰੋ",
    voiceUnavailable: "ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਬੋਲੀ ਪਛਾਣ ਉਪਲਬਧ ਨਹੀਂ ਹੈ। ਤੁਸੀਂ ਟੈਕਸਟ ਚੈਟ ਵਰਤ ਸਕਦੇ ਹੋ।",
    micError: "ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਦੀ ਇਜਾਜ਼ਤ ਨਹੀਂ ਮਿਲੀ। ਇਜਾਜ਼ਤ ਦਿਓ ਜਾਂ ਟੈਕਸਟ ਚੈਟ ਵਰਤੋ।",
    suggestions: "ਇਹ ਪੁੱਛ ਕੇ ਦੇਖੋ",
    suggestion1: "ਮੇਰੇ ਕਾਰੋਬਾਰ ਲਈ 7 ਦਿਨਾਂ ਦੀ ਮਾਰਕੀਟਿੰਗ ਯੋਜਨਾ ਬਣਾਓ।",
    suggestion2: "ਮੈਂ ਹੋਰ ਸਥਾਨਕ ਗਾਹਕਾਂ ਨੂੰ ਕਿਵੇਂ ਆਕਰਸ਼ਿਤ ਕਰਾਂ?",
    suggestion3: "ਮੇਰੇ ਸਭ ਤੋਂ ਵੱਧ ਵਿਕਣ ਵਾਲੇ ਉਤਪਾਦ ਲਈ ਮੁਹਿੰਮ ਸੁਝਾਓ।",
    suggestion4: "ਸੋਸ਼ਲ ਮੀਡੀਆ ਦੀ ਭਾਗੀਦਾਰੀ ਕਿਵੇਂ ਵਧਾਵਾਂ?",
    online: "AI ਸਾਥੀ ਆਨਲਾਈਨ",
  },
};

export default function AICopilotPage() {
  const { user } = useAuth();
  const { language, languageOptions, t } = useLanguage();

  const [voiceLanguage, setVoiceLanguage] = useState(language);
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [messages, setMessages] = useState<Message[]>([]);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [businessProfile, setBusinessProfile] = useState<Partial<BusinessProfile>>({});
  const [products, setProducts] = useState<BusinessProduct[]>([]);
  const [error, setError] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [lastSpokenReply, setLastSpokenReply] = useState("");
  const [voiceSupported, setVoiceSupported] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordingStreamRef = useRef<MediaStream | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const voiceLanguageCopy = voiceCopy[voiceLanguage] ?? voiceCopy.en;

  useEffect(() => {
    setVoiceLanguage(language);
  }, [language]);

  useEffect(() => {
    setVoiceSupported(
      typeof MediaRecorder !== "undefined" &&
      Boolean(navigator.mediaDevices?.getUserMedia)
    );

    return () => {
      const recorder = mediaRecorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null;
        recorder.stop();
      }

      recordingStreamRef.current?.getTracks().forEach((track) => track.stop());
      window.speechSynthesis?.cancel();
    };
  }, []);

  useEffect(() => {
    if (!messages.length) {
      setMessages([{ role: "assistant", content: voiceLanguageCopy.welcome }]);
    } else {
      setMessages((previous) => {
        if (previous.length === 1 && previous[0].role === "assistant") {
          return [{ ...previous[0], content: voiceLanguageCopy.welcome }];
        }
        return previous;
      });
    }
  }, [voiceLanguage]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading, interimTranscript]);

  useEffect(() => {
    if (!user) return;

    Promise.all([
      getBusinessProfile(user.uid),
      getBusinessProducts(user.uid),
    ])
      .then(([profile, items]) => {
        setBusinessProfile(profile ?? {});
        setProducts(items);
      })
      .catch(() => setError(t("copilotLoadError")));
  }, [user, t]);

  function stopSpeaking() {
    window.speechSynthesis?.cancel();
    setVoiceState("idle");
  }

  function speakReply(text: string) {
    if (!("speechSynthesis" in window)) {
      setVoiceState("idle");
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = speechLanguages[voiceLanguage]?.locale ?? "en-IN";
    utterance.rate = 0.95;
    utterance.pitch = 1;

    utterance.onstart = () => setVoiceState("speaking");
    utterance.onend = () => setVoiceState("idle");
    utterance.onerror = () => setVoiceState("idle");

    setLastSpokenReply(text);
    window.speechSynthesis.speak(utterance);
  }

  async function sendMessage(text = prompt, fromVoice = false) {
    if (!user || !text.trim() || loading) return;

    const message = text.trim();
    const languageName = speechLanguages[voiceLanguage]?.name ?? "English";
    const languageInstruction =
      `Reply in ${languageName} (${speechLanguages[voiceLanguage]?.locale ?? "en-IN"}). ` +
      `Keep your answer natural, clear, useful and in the same language as the user's message. ` +
      `Do not switch to English unless the user asks. User's question: `;

    setPrompt("");
    setInterimTranscript("");
    setError("");
    setMessages((previous) => [...previous, { role: "user", content: message }]);
    setLoading(true);
    if (fromVoice) setVoiceState("processing");

    try {
      const result = await askCopilot(
        user,
        { business_profile: businessProfile, products },
        languageInstruction + message,
      );

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: result.reply,
          provider: result.provider,
        },
      ]);

      if (fromVoice) speakReply(result.reply);
      else setVoiceState("idle");
    } catch (err) {
      setError(err instanceof Error ? err.message : t("aiRequestError"));
      setVoiceState("idle");
    } finally {
      setLoading(false);
    }
  }

  async function startListening() {
    if (loading || voiceState === "listening") return;

    if (!voiceSupported) {
      setError("Audio recording is not supported in this browser. Please use the latest Chrome.");
      return;
    }

    try {
      window.speechSynthesis?.cancel();
      setError("");
      setInterimTranscript("");

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recordingStreamRef.current = stream;

      const mimeType = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
      ].find((type) => MediaRecorder.isTypeSupported(type));

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      const audioChunks: BlobPart[] = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunks.push(event.data);
      };

      recorder.onerror = () => {
        setError("Audio recording failed. Please try again.");
        setVoiceState("idle");
        stream.getTracks().forEach((track) => track.stop());
        recordingStreamRef.current = null;
        mediaRecorderRef.current = null;
      };

      recorder.onstop = async () => {
        mediaRecorderRef.current = null;
        stream.getTracks().forEach((track) => track.stop());
        recordingStreamRef.current = null;

        const audioBlob = new Blob(audioChunks, {
          type: recorder.mimeType || "audio/webm",
        });

        if (!audioBlob.size) {
          setError("No audio was recorded. Please try again.");
          setVoiceState("idle");
          return;
        }

        setVoiceState("processing");
        setInterimTranscript("Transcribing your voice...");

        try {
          if (!user) throw new Error("Please sign in again to use voice assistance.");

          const result = await transcribeVoice(user, audioBlob, voiceLanguage);
const transcript = result.trim();

          setInterimTranscript("");

          if (!transcript) {
            setError("I couldn't detect any speech. Please speak clearly and try again.");
            setVoiceState("idle");
            return;
          }

          await sendMessage(transcript, true);
        } catch (err) {
          setInterimTranscript("");
          setError(err instanceof Error ? err.message : "Voice transcription failed. Please try again.");
          setVoiceState("idle");
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setVoiceState("listening");
    } catch (err) {
      recordingStreamRef.current?.getTracks().forEach((track) => track.stop());
      recordingStreamRef.current = null;
      mediaRecorderRef.current = null;
      setVoiceState("idle");

      if (err instanceof DOMException && err.name === "NotAllowedError") {
        setError("Microphone permission denied. Allow microphone access in Chrome site settings.");
      } else {
        setError(err instanceof Error ? err.message : voiceLanguageCopy.micError);
      }
    }
  }

  function stopListening() {
    const recorder = mediaRecorderRef.current;

    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
      setVoiceState("processing");
    }
  }

  function handleVoiceButton() {
    if (voiceState === "listening") stopListening();
    else if (voiceState === "speaking") stopSpeaking();
    else startListening();
  }

  const suggestions = [
    voiceLanguageCopy.suggestion1,
    voiceLanguageCopy.suggestion2,
    voiceLanguageCopy.suggestion3,
    voiceLanguageCopy.suggestion4,
  ];

  const stateLabel =
    voiceState === "listening" ? voiceLanguageCopy.listening :
    voiceState === "processing" || loading ? voiceLanguageCopy.processing :
    voiceState === "speaking" ? voiceLanguageCopy.speaking :
    voiceLanguageCopy.start;

  return (
    <section className="ai-workspace growthpilot-workspace">
      <div className="ai-workspace-heading">
        <span className="dashboard-eyebrow">{t("yourAIGrowthPartner")}</span>
        <h1><Sparkles size={27} /> GrowthPilot AI</h1>
        <p>{t("copilotDescription")}</p>
      </div>

      <div className="growthpilot-layout">
        <section className="growthpilot-voice-panel">
          <div className="growthpilot-panel-top">
            <div className="growthpilot-assistant-identity">
              <span className="growthpilot-mini-avatar"><Bot size={19} /></span>
              <div>
                <strong>GrowthPilot AI</strong>
                <small>{voiceLanguageCopy.online}</small>
              </div>
            </div>
            <span className="growthpilot-live-status">
              <span /> {voiceState === "listening" ? "LISTENING" : voiceState === "processing" ? "THINKING" : voiceState === "speaking" ? "SPEAKING" : "ONLINE"}
            </span>
          </div>

          <div className={`growthpilot-orb-stage state-${voiceState}`}>
            <div className="growthpilot-orbit growthpilot-orbit-one" />
            <div className="growthpilot-orbit growthpilot-orbit-two" />
            <div className="growthpilot-orbit growthpilot-orbit-three" />
            <div className="growthpilot-orb-glow" />
            <div className="growthpilot-orb">
              {voiceState === "listening" ? <AudioLines size={42} /> :
               voiceState === "processing" || loading ? <LoaderCircle size={42} className="growthpilot-spin" /> :
               voiceState === "speaking" ? <Volume2 size={42} /> :
               <AudioLines size={42} />}
            </div>
          </div>

          <div className="growthpilot-voice-status">
            <h2>{stateLabel}</h2>
            <p>
              {voiceState === "listening"
                ? interimTranscript || " "
                : voiceState === "processing" || loading
                  ? " "
                  : voiceState === "speaking"
                    ? lastSpokenReply.slice(0, 110)
                    : voiceLanguageCopy.welcome}
            </p>
          </div>

          <div className="growthpilot-language-control">
            <Languages size={18} />
            <label htmlFor="growthpilot-language">{voiceLanguageCopy.language}</label>
            <select
              id="growthpilot-language"
              value={voiceLanguage}
              onChange={(event) => {
                stopSpeaking();
                setVoiceLanguage(event.target.value as typeof language);
              }}
            >
              {languageOptions.map((item) => (
                <option key={item.code} value={item.code}>{item.native}</option>
              ))}
            </select>
          </div>

          <button
            className={`growthpilot-main-button ${voiceState === "listening" ? "is-listening" : ""}`}
            onClick={handleVoiceButton}
            disabled={loading || (!voiceSupported && voiceState !== "speaking")}
          >
            {voiceState === "listening" ? <MicOff size={20} /> :
             voiceState === "speaking" ? <VolumeX size={20} /> :
             <Mic size={20} />}
            {voiceState === "listening" ? voiceLanguageCopy.stop :
             voiceState === "speaking" ? voiceLanguageCopy.stopAudio :
             voiceLanguageCopy.start}
          </button>

          <div className="growthpilot-voice-actions">
            <button
              onClick={() => lastSpokenReply && speakReply(lastSpokenReply)}
              disabled={!lastSpokenReply || voiceState === "speaking"}
              title={voiceLanguageCopy.replay}
            >
              <RotateCcw size={15} /> {voiceLanguageCopy.replay}
            </button>
            <button
              onClick={stopSpeaking}
              disabled={voiceState !== "speaking"}
              title={voiceLanguageCopy.stopAudio}
            >
              <VolumeX size={15} /> {voiceLanguageCopy.stopAudio}
            </button>
          </div>

          {!voiceSupported && (
            <p className="growthpilot-support-note">{voiceLanguageCopy.voiceUnavailable}</p>
          )}
        </section>

        <section className="ai-chat-panel growthpilot-chat-panel">
          <div className="ai-chat-topbar">
            <span className="ai-avatar"><Bot size={21} /></span>
            <div>
              <strong>{t("copilotName")}</strong>
              <small>{t("aiMarketingStrategist")}</small>
            </div>
            <span className="ai-status">{t("ready")}</span>
          </div>

          <div className="ai-chat-messages growthpilot-messages">
            {messages.map((message, index) => (
              <div className={`ai-message ${message.role}`} key={index}>
                <p>{message.content}</p>
                {message.provider && <small>Powered by {message.provider}</small>}
                {message.role === "assistant" && index > 0 && (
                  <button
                    className="growthpilot-replay-message"
                    onClick={() => speakReply(message.content)}
                    title={voiceLanguageCopy.replay}
                  >
                    <Volume2 size={14} />
                  </button>
                )}
              </div>
            ))}

            {loading && (
              <div className="ai-message assistant">
                <LoaderCircle className="ai-spinner" size={19} />
                {t("thinking")}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {messages.length === 1 && (
            <div className="ai-suggestions">
              <span>{voiceLanguageCopy.suggestions}</span>
              {suggestions.map((item) => (
                <button key={item} onClick={() => void sendMessage(item)}>
                  {item}
                </button>
              ))}
            </div>
          )}

          {error && <p className="ai-error">{error}</p>}

          <div className="growthpilot-chat-mode">
            <MessageCircle size={15} />
            {voiceLanguageCopy.textMode}
          </div>
          <form
            className="ai-chat-input"
            onSubmit={(event) => {
              event.preventDefault();
              void sendMessage();
            }}
          >
            <input
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder={voiceLanguageCopy.placeholder}
              disabled={loading}
            />
            <button type="submit" disabled={loading || !prompt.trim()}>
              <Send size={18} />
            </button>
          </form>
        </section>
      </div>
    </section>
  );
}
