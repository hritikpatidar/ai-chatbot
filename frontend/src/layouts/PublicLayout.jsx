import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Menu,
  Sparkles,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import LanguageSwitcher from "../components/common/LanguageSwitcher";
import ThemeToggleButton from "../components/common/ThemeToggleButton";
import { PublicLayoutContext } from "./PublicLayoutContext";

const publicLabels = {
  en: {
    home: "Home",
    features: "Features",
    how: "How it works",
    why: "Why us",
    becomeClient: "Become a Client",
    support: "Support",
    login: "Log in",
    toggleMenu: "Toggle menu",
    footerText: "Smarter conversations. Stronger connections.",
    product: "Product",
    company: "Company",
    legal: "Legal",
    allRightsReserved: "All rights reserved.",
    madeForBetterConversations: "Made for better conversations",
    welcome: "WELCOME TO SI ASSISTANT",
    roleTitle: "Choose how you want to continue",
    roleSub: "Select your account type to continue to login.",
    user: "User",
    userDesc: "Chat with an AI assistant and get answers.",
    client: "Client",
    clientDesc: "Manage your AI assistant and business workspace.",
    continue: "Continue to login",
    cancel: "Cancel",
    close: "Close",
    language: "Language",
  },
  hi: {
    home: "होम",
    features: "विशेषताएँ",
    how: "कैसे काम करता है",
    why: "हम क्यों",
    becomeClient: "क्लाइंट बनें",
    support: "सपोर्ट",
    login: "लॉग इन",
    toggleMenu: "मेनू बदलें",
    footerText: "स्मार्ट बातचीत। मजबूत रिश्ते।",
    product: "प्रोडक्ट",
    company: "कंपनी",
    legal: "कानूनी",
    allRightsReserved: "सर्वाधिकार सुरक्षित।",
    madeForBetterConversations: "बेहतर बातचीत के लिए बनाया गया",
    welcome: "SI Assistant में आपका स्वागत है",
    roleTitle: "आगे बढ़ने का तरीका चुनें",
    roleSub: "लॉगिन के लिए अपना अकाउंट टाइप चुनें।",
    user: "यूज़र",
    userDesc: "AI असिस्टेंट से चैट करें और जवाब पाएँ।",
    client: "क्लाइंट",
    clientDesc: "अपने AI असिस्टेंट और बिज़नेस वर्कस्पेस को मैनेज करें।",
    continue: "लॉगिन पर जाएँ",
    cancel: "रद्द करें",
    close: "बंद करें",
    language: "भाषा",
  },
};

export default function PublicLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDarkMode } = useTheme();
  const { language, t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [selectedRole, setSelectedRole] = useState("user");
  const activeSection =
    location.pathname === "/" ? location.hash || "#home" : null;
  const dark = isDarkMode;
  const muted = dark ? "text-slate-400" : "text-slate-600";
  const surface = dark
    ? "bg-[#101525]/90 border-white/10"
    : "bg-white/90 border-slate-200";
  const labels = publicLabels[language === "hi" ? "hi" : "en"];
  const label = (key) => labels[key] ?? t(key);
  const isLoginPage = location.pathname === "/login";

  const navItems = [
    { key: "home", href: "#home" },
    { key: "features", href: "#features" },
    { key: "how", href: "#how-it-works" },
    { key: "why", href: "#why-us" },
    { key: "becomeClient", href: "#become-client" },
    { key: "support", href: "/support" },
  ];

  useEffect(() => {
    if (!showRoleModal) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setShowRoleModal(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showRoleModal]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeMenuOnScroll = () => setMenuOpen(false);
    window.addEventListener("scroll", closeMenuOnScroll, { passive: true });
    return () => window.removeEventListener("scroll", closeMenuOnScroll);
  }, [menuOpen]);

  const navigateToSection = (event, href) => {
    event.preventDefault();
    setMenuOpen(false);

    if (href.startsWith("/")) {
      navigate(href);
      return;
    }

    if (location.pathname === "/" && location.hash === href) {
      document.getElementById(href.slice(1))?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      return;
    }

    navigate(`/${href}`);
  };

  const goLogin = () => {
    navigate("/login", { state: { role: selectedRole } });
    setShowRoleModal(false);
  };

  return (
    <PublicLayoutContext.Provider
      value={{ openRoleModal: () => setShowRoleModal(true) }}
    >
      <header
        className={`sticky top-0 z-50 mx-auto flex h-17 w-full items-center justify-between border-b px-4 backdrop-blur-xl transition-colors duration-300 sm:px-6 lg:px-10 xl:px-24 ${
          dark
            ? "border-white/10 bg-[#080b14]/90"
            : "border-slate-200 bg-white/90"
        }`}
      >
        <a
          href="/#home"
          onClick={(event) => navigateToSection(event, "#home")}
          className="flex items-center gap-2.5 text-2xl font-extrabold tracking-tight"
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-linear-to-br from-violet-500 to-sky-400 text-white shadow-lg shadow-violet-500/30">
            <Bot size={22} />
          </span>
          SI Assistant<span className="text-violet-500">.</span>
        </a>

        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <nav className="hidden items-center gap-9 md:flex">
            {navItems.map((item) => {
              const isActive = item.href.startsWith("/")
                ? location.pathname === item.href
                : activeSection === item.href;
              return (
                <a
                  key={item.key}
                  href={item.href.startsWith("/") ? item.href : `/${item.href}`}
                  onClick={(event) => navigateToSection(event, item.href)}
                  className={`relative py-2 text-sm font-semibold transition-all duration-300 ${
                    isActive
                      ? "text-violet-500"
                      : `${muted} hover:text-violet-500`
                  }`}
                >
                  {label(item.key)}
                  <span
                    className={`absolute -bottom-1 left-0 h-0.5 rounded-full bg-linear-to-r from-violet-500 to-blue-500 transition-all duration-300 ${
                      isActive ? "w-full" : "w-0"
                    }`}
                  />
                </a>
              );
            })}
          </nav>
          <div className="hidden px-1 py-1 sm:block">
            <LanguageSwitcher className="w-full" />
          </div>
          <ThemeToggleButton />
          {!isLoginPage && (
            <button
              type="button"
              onClick={() => setShowRoleModal(true)}
              className="hidden h-10 items-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-blue-500 px-4 text-sm font-bold text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-0.5 sm:flex"
            >
              {label("login")} <ArrowUpRight size={16} />
            </button>
          )}
          <button
            type="button"
            onClick={() => setMenuOpen((isOpen) => !isOpen)}
            aria-label={label("toggleMenu")}
            aria-expanded={menuOpen}
            className={`grid h-10 w-10 place-items-center rounded-xl border md:hidden ${surface}`}
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`fixed left-4 right-4 top-18 z-40 flex flex-col rounded-2xl border p-3 shadow-2xl md:hidden ${surface}`}
          >
            {navItems
              .filter((item) => item.key !== "support")
              .map((item) => (
                <a
                  key={item.key}
                  href={item.href.startsWith("/") ? item.href : `/${item.href}`}
                  onClick={(event) => navigateToSection(event, item.href)}
                  className={`border-b px-3 py-3 text-sm last:border-0 ${dark ? "border-white/10" : "border-slate-100"}`}
                >
                  {label(item.key)}
                </a>
              ))}
            <Link
              to="/support"
              onClick={() => setMenuOpen(false)}
              className={`border-b px-3 py-3 text-sm font-semibold last:border-0 ${dark ? "border-white/10" : "border-slate-100"} text-violet-500`}
            >
              {label("support")}
            </Link>
            <div className="flex items-center justify-between gap-3 border-b px-3 py-3 sm:hidden">
              <span className={`text-sm ${muted}`}>{label("language")}</span>
              <LanguageSwitcher className="w-auto" />
            </div>
            {!isLoginPage && (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setShowRoleModal(true);
                }}
                className="flex items-center justify-between px-3 py-3 text-left text-sm font-bold text-violet-500"
              >
                {label("login")} <ArrowRight size={16} />
              </button>
            )}
          </motion.nav>
        )}
      </AnimatePresence>

      <Outlet />

      <footer
        className={`border-t backdrop-blur-xl transition-colors duration-300 ${
          dark
            ? "border-white/10 bg-[#080b14]/90"
            : "border-slate-200 bg-white/90"
        }`}
      >
        <div className="mx-auto grid w-[min(1160px,calc(100%-40px))] grid-cols-2 gap-x-6 gap-y-8 py-8 sm:gap-9 sm:py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="col-span-2 sm:col-span-2 lg:col-span-1">
            <a
              href="/#home"
              onClick={(event) => navigateToSection(event, "#home")}
              className="flex items-center gap-2.5 text-2xl font-extrabold"
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-linear-to-br from-violet-500 to-sky-400 text-white">
                <Bot size={22} />
              </span>
              SI Assistant<span className="text-violet-500">.</span>
            </a>
            <p className={`mt-4 max-w-55 text-xs leading-6 ${muted}`}>
              {label("footerText")}
            </p>
          </div>
          <div className="flex flex-col items-start gap-3">
            <strong className="mb-1 text-xs">{label("product")}</strong>
            <a
              href="/#features"
              onClick={(event) => navigateToSection(event, "#features")}
              className={`text-xs ${muted}`}
            >
              {label("features")}
            </a>
            <a
              href="/#how-it-works"
              onClick={(event) => navigateToSection(event, "#how-it-works")}
              className={`text-xs ${muted}`}
            >
              {label("how")}
            </a>
          </div>
          <div className="flex flex-col items-start gap-3">
            <strong className="mb-1 text-xs">{label("company")}</strong>
            <a
              href="/#why-us"
              onClick={(event) => navigateToSection(event, "#why-us")}
              className={`text-xs ${muted}`}
            >
              {label("why")}
            </a>
            <button
              type="button"
              onClick={() => setShowRoleModal(true)}
              className={`text-xs ${muted}`}
            >
              {label("login")}
            </button>
          </div>
          <div className="flex flex-col items-start gap-3">
            <strong className="mb-1 text-xs">{label("legal")}</strong>
            <Link
              to="/privacy-policy"
              className={`text-xs ${muted} transition-colors hover:text-blue-500`}
            >
              {t("Privacy Policy")}
            </Link>
            <Link
              to="/terms-and-conditions"
              className={`text-xs ${muted} transition-colors hover:text-blue-500`}
            >
              {t("Terms & Conditions")}
            </Link>
          </div>
        </div>
        <div
          className={`mx-auto flex w-[min(1160px,calc(100%-40px))] flex-col gap-3 border-t py-5 text-[10px] sm:flex-row sm:items-center sm:justify-between ${dark ? "border-white/10 text-slate-500" : "border-slate-200 text-slate-500"}`}
        >
          <span>
            © {new Date().getFullYear()} SI Assistant.{" "}
            {label("allRightsReserved")}
          </span>
          <span className="flex items-center gap-2">
            {label("madeForBetterConversations")}{" "}
            <Sparkles size={13} className="text-violet-500" />
          </span>
        </div>
      </footer>

      <AnimatePresence>
        {showRoleModal && (
          <motion.div
            className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/75 p-4 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) =>
              event.target === event.currentTarget && setShowRoleModal(false)
            }
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="role-modal-title"
              initial={{ opacity: 0, y: 22, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 300, damping: 26 }}
              className={`relative w-full max-w-110 rounded-3xl border p-7 shadow-2xl sm:p-8 ${dark ? "border-white/10 bg-[#111626] text-white" : "border-slate-200 bg-white text-slate-900"}`}
            >
              <button
                type="button"
                onClick={() => setShowRoleModal(false)}
                aria-label={label("close")}
                className={`absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-xl border ${dark ? "border-white/10 text-slate-400" : "border-slate-200 text-slate-500"}`}
              >
                <X size={18} />
              </button>
              <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-linear-to-br from-violet-500 to-sky-400 text-white shadow-lg shadow-violet-500/30">
                <Bot size={26} />
              </div>
              <p className="text-center text-[10px] font-extrabold uppercase tracking-[2px] text-violet-500">
                {label("welcome")}
              </p>
              <h2
                id="role-modal-title"
                className="mt-2 text-center text-xl font-extrabold"
              >
                {label("roleTitle")}
              </h2>
              <p className={`mb-6 mt-2 text-center text-xs ${muted}`}>
                {label("roleSub")}
              </p>
              <div className="space-y-3">
                {[
                  {
                    role: "user",
                    icon: UserRound,
                    title: label("user"),
                    desc: label("userDesc"),
                  },
                  {
                    role: "client",
                    icon: Users,
                    title: label("client"),
                    desc: label("clientDesc"),
                  },
                ].map(({ role, icon: Icon, title, desc }) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setSelectedRole(role)}
                    className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition ${selectedRole === role ? "border-violet-500 bg-violet-500/10 ring-2 ring-violet-500/10" : dark ? "border-white/10 bg-white/3" : "border-slate-200 bg-slate-50"}`}
                  >
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-violet-500/10 text-violet-500">
                      <Icon size={22} />
                    </span>
                    <span className="flex-1">
                      <strong className="block text-sm">{title}</strong>
                      <small className={`mt-1 block text-[10px] leading-5 ${muted}`}>
                        {desc}
                      </small>
                    </span>
                    <span
                      className={`grid h-4.5 w-4.5 place-items-center rounded-full border ${selectedRole === role ? "border-violet-500" : dark ? "border-slate-500" : "border-slate-400"}`}
                    >
                      {selectedRole === role && (
                        <i className="h-2 w-2 rounded-full bg-violet-500" />
                      )}
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={goLogin}
                className="mt-6 flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-linear-to-r from-violet-600 to-blue-500 text-sm font-bold text-white shadow-lg shadow-violet-500/20"
              >
                {label("continue")} <ArrowRight size={18} />
              </button>
              <button
                type="button"
                onClick={() => setShowRoleModal(false)}
                className={`mt-3 w-full py-2 text-xs ${muted}`}
              >
                {label("cancel")}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PublicLayoutContext.Provider>
  );
}
