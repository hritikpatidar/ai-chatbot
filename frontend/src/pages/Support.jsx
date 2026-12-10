import { Headphones, Mail, MessageCircleQuestion, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";

export default function Support() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { isDarkMode } = useTheme();
  const dark = isDarkMode;
  const isHindi = language === "hi";

  const copy = isHindi
    ? {
        eyebrow: "सहायता केंद्र",
        title: "हम आपकी मदद के लिए यहाँ हैं",
        subtitle: "अपने सवाल, समस्या या उत्पाद संबंधी सहायता के लिए सही विकल्प चुनें।",
        faqTitle: "अक्सर पूछे जाने वाले सवाल",
        faq1: "SI Assistant कैसे शुरू करें?",
        faq1Body: "लॉगिन के बाद अपना ग्राहक खाता चुनें और अपने AI असिस्टेंट को सेटअप करें।",
        faq2: "खाता या बिलिंग में मदद चाहिए?",
        faq2Body: "अपनी प्रोफ़ाइल या सब्सक्रिप्शन जानकारी के साथ सहायता टीम से संपर्क करें।",
        ticketTitle: "सपोर्ट टिकट बनाएँ",
        ticketBody: "लॉगिन किए गए ग्राहक खाते से विस्तृत समस्या दर्ज करें।",
        login: "लॉगिन करें",
        becomeClient: "क्लाइंट बनें",
      }
    : {
        eyebrow: "Support center",
        title: "We're here to help",
        subtitle: "Choose the right option for your question, issue, or product support.",
        faqTitle: "Frequently asked questions",
        faq1: "How do I get started with SI Assistant?",
        faq1Body: "Log in, select your account, and set up your AI assistant.",
        faq2: "Need help with billing or your account?",
        faq2Body: "Contact support with your account and subscription details.",
        ticketTitle: "Create a support ticket",
        ticketBody: "Sign in with a client account to submit a detailed support request.",
        login: "Log in",
        becomeClient: "Become a Client",
      };

  const cards = [
    {
      icon: MessageCircleQuestion,
      title: copy.faq1,
      body: copy.faq1Body,
    },
    {
      icon: ShieldCheck,
      title: copy.faq2,
      body: copy.faq2Body,
    },
  ];

  return (
    <main
      className={`min-h-[70vh] px-5 py-12 sm:px-8 sm:py-16 ${
        dark ? "bg-[#080b14] text-white" : "bg-[#f8f9ff] text-slate-900"
      }`}
    >
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[2px] text-violet-500">
            <Headphones size={14} />
            {copy.eyebrow}
          </span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl">
            {copy.title}
          </h1>
          <p className={`mt-4 text-sm leading-7 sm:text-base ${dark ? "text-slate-400" : "text-slate-600"}`}>
            {copy.subtitle}
          </p>
        </div>

        <section className="mt-10 grid gap-4 sm:grid-cols-2">
          {cards.map(({ icon: Icon, title, body }) => (
            <article
              key={title}
              className={`rounded-2xl border p-6 ${dark ? "border-white/10 bg-[#101525]" : "border-slate-200 bg-white"}`}
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-violet-500/10 text-violet-500">
                <Icon size={21} />
              </span>
              <h2 className="mt-5 text-base font-bold">{title}</h2>
              <p className={`mt-2 text-sm leading-6 ${dark ? "text-slate-400" : "text-slate-600"}`}>
                {body}
              </p>
            </article>
          ))}
        </section>

        <section
          className={`mt-6 flex flex-col gap-5 rounded-2xl border p-6 sm:flex-row sm:items-center sm:justify-between ${
            dark ? "border-white/10 bg-[#101525]" : "border-violet-100 bg-white"
          }`}
        >
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-500/10 text-blue-500">
              <Mail size={21} />
            </span>
            <div>
              <h2 className="text-base font-bold">{copy.ticketTitle}</h2>
              <p className={`mt-1 text-sm ${dark ? "text-slate-400" : "text-slate-600"}`}>
                {copy.ticketBody}
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => navigate("/login", { state: { role: "client" } })}
              className="h-11 rounded-xl border border-violet-500/30 px-5 text-sm font-bold text-violet-500"
            >
              {copy.login}
            </button>
            <button
              type="button"
              onClick={() => navigate("/#become-client")}
              className="h-11 rounded-xl bg-linear-to-r from-violet-600 to-blue-500 px-5 text-sm font-bold text-white"
            >
              {copy.becomeClient}
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
