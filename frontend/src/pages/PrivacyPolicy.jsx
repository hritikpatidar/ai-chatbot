import {
  ArrowRight,
  ArrowUpRight,
  Database,
  Eye,
  Globe,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

const sections = [
  {
    id: "information-we-collect",
    icon: Database,
    title: "Information We Collect",
    content:
      "We may collect information such as your name, email address, profile details, device information, browser details, and usage analytics to improve our services.",
  },
  {
    id: "how-we-use-your-information",
    icon: Eye,
    title: "How We Use Your Information",
    content:
      "Your information helps us provide personalized experiences, improve platform performance, process requests, enhance security, and communicate important updates.",
  },
  {
    id: "data-protection",
    icon: LockKeyhole,
    title: "Data Protection",
    content:
      "We use industry-standard security measures including encryption, authentication, and secure storage practices to protect your personal information.",
  },
  {
    id: "third-party-services",
    icon: Globe,
    title: "Third-Party Services",
    content:
      "Some services such as payment gateways, analytics, or cloud providers may process limited information necessary for providing their services.",
  },
  {
    id: "your-rights",
    icon: ShieldCheck,
    title: "Your Rights",
    content:
      "You may request access, correction, deletion, or export of your personal data at any time according to applicable privacy regulations.",
  },
  {
    id: "contact-us",
    icon: Mail,
    title: "Contact Us",
    content:
      "If you have any questions regarding this Privacy Policy, feel free to contact our support team.",
  },
];

export default function PrivacyPolicy() {
  const { language, t } = useLanguage();
  const lastUpdated = new Intl.DateTimeFormat(
    language === "hi" ? "hi-IN" : "en-US",
    { dateStyle: "long", timeZone: "UTC" },
  ).format(new Date("2026-07-27T00:00:00Z"));

  return (
    <div className="relative isolate min-h-screen overflow-x-clip bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-[#080b14] dark:text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem] bg-linear-to-br from-violet-500/10 via-sky-400/5 to-transparent dark:from-violet-500/15 dark:via-sky-500/8"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-20 -z-10 h-80 w-80 rounded-full bg-sky-400/10 blur-3xl dark:bg-violet-500/10"
      />

      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-xl shadow-slate-200/40 backdrop-blur-xl sm:rounded-[2rem] sm:p-9 lg:p-12 dark:border-white/10 dark:bg-white/[0.04] dark:shadow-black/10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[36px] border-violet-500/5 sm:h-80 sm:w-80 dark:border-violet-400/10"
          />
          <div className="relative max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3.5 py-2 text-xs font-bold uppercase tracking-[0.16em] text-violet-700 dark:border-violet-400/20 dark:bg-violet-400/10 dark:text-violet-300">
              <ShieldCheck size={15} />
              {t("Privacy")} {t("Policy")}
            </div>

            <h1 className="text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
              {t("Your privacy")}
              <span className="mt-1 block bg-linear-to-r from-violet-600 to-sky-500 bg-clip-text text-transparent dark:from-violet-300 dark:to-sky-300">
                {t("matters to us.")}
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base sm:leading-8 dark:text-slate-300">
              {t("Your privacy is important to us. This Privacy Policy explains how we collect, use, store, and protect your personal information while using our platform.")}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-3.5 py-2.5 text-sm text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-300">
                  <ShieldCheck size={15} />
                </span>
                <span>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t("Last Updated")}
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">
                    {lastUpdated}
                  </span>
                </span>
              </div>
              <span className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-3.5 py-3 text-sm font-medium text-slate-600 dark:bg-white/[0.05] dark:text-slate-300">
                <Database size={16} className="text-sky-600 dark:text-sky-300" />
                {sections.length} {t("key topics")}
              </span>
            </div>

            <Link
              to="/support"
              className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-blue-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-0.5 hover:shadow-violet-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"
            >
              {t("Contact Support")}
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </section>

        <div className="mt-8 grid gap-6 lg:mt-10 lg:grid-cols-[250px_minmax(0,1fr)] lg:items-start lg:gap-8">
          <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-sm backdrop-blur-xl sm:p-5 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="text-sm font-bold">{t("On this page")}</h2>
                <span className="rounded-lg bg-violet-500/10 px-2 py-1 text-[10px] font-bold text-violet-700 dark:text-violet-300">
                  01 — 06
                </span>
              </div>
              <nav
                aria-label={t("Privacy policy sections")}
                className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
              >
                {sections.map((section, index) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-violet-500/8 hover:text-violet-700 focus-visible:outline-2 focus-visible:outline-violet-500 sm:text-sm lg:w-full dark:text-slate-300 dark:hover:bg-violet-400/10 dark:hover:text-violet-200"
                  >
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-slate-100 text-[10px] font-bold text-slate-500 dark:bg-white/[0.06] dark:text-slate-400">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="whitespace-nowrap lg:whitespace-normal">
                      {t(section.title)}
                    </span>
                  </a>
                ))}
              </nav>
              <div className="mt-5 hidden rounded-xl border border-violet-200/70 bg-violet-50/70 p-3.5 lg:block dark:border-violet-400/15 dark:bg-violet-400/[0.06]">
                <p className="text-xs font-bold text-violet-800 dark:text-violet-200">
                  {t("Your data stays yours")}
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">
                  {t("We keep this policy clear so you can make informed choices.")}
                </p>
              </div>
            </div>
          </aside>

          <div className="min-w-0 space-y-4 sm:space-y-5">
            {sections.map((section, index) => {
              const Icon = section.icon;

              return (
                <article
                  key={section.id}
                  id={section.id}
                  aria-labelledby={`${section.id}-title`}
                  className="group scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-lg hover:shadow-violet-900/5 sm:rounded-3xl sm:p-7 dark:border-white/10 dark:bg-[#111725]/85 dark:hover:border-violet-400/30 dark:hover:shadow-black/20"
                >
                  <div className="flex items-start gap-4 sm:gap-5">
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-linear-to-br from-violet-500/15 to-sky-500/15 text-violet-700 sm:h-12 sm:w-12 sm:rounded-2xl dark:from-violet-400/15 dark:to-sky-400/10 dark:text-violet-300">
                      <Icon size={21} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-violet-600 dark:text-violet-300">
                          {t("Section")} {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <h2
                        id={`${section.id}-title`}
                        className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-white"
                      >
                        {t(section.title)}
                      </h2>
                      <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-[15px] sm:leading-8 dark:text-slate-300">
                        {t(section.content)}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}

            <section className="overflow-hidden rounded-2xl border border-violet-200/80 bg-linear-to-br from-violet-50 via-white to-sky-50 p-5 sm:rounded-3xl sm:p-8 dark:border-violet-400/15 dark:from-violet-500/[0.12] dark:via-[#111725] dark:to-sky-500/[0.08]">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-violet-600 shadow-sm dark:bg-white/10 dark:text-violet-300">
                    <Mail size={20} />
                  </span>
                  <div>
                    <h2 className="text-lg font-bold">
                      {t("Questions about your privacy?")}
                    </h2>
                    <p className="mt-1 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {t("Our support team can help with questions about your data and this policy.")}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 sm:shrink-0">
                  <Link
                    to="/terms-and-conditions"
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-violet-300 hover:text-violet-700 focus-visible:outline-2 focus-visible:outline-violet-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:text-violet-200"
                  >
                    {t("Terms & Conditions")}
                  </Link>
                  <Link
                    to="/support"
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"
                  >
                    {t("Get help")} <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
