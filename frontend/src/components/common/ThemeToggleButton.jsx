import { Moon, Sun } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { useTheme } from "../../context/ThemeContext";

export default function ThemeToggleButton({
  variant = "icon",
  onToggle,
}) {
  const { isDarkMode, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const label = t(isDarkMode ? "Switch to light mode" : "Switch to dark mode");

  const handleClick = () => {
    toggleTheme();
    onToggle?.();
  };

  if (variant === "menu") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={label}
        className="
          flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2.5
          text-left text-sm text-gray-700 transition-colors hover:bg-gray-100
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
          dark:text-gray-200 dark:hover:bg-white/5
        "
      >
        {isDarkMode ? (
          <Sun size={18} className="shrink-0" />
        ) : (
          <Moon size={18} className="shrink-0" />
        )}
        <span>{label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      title={label}
      className="
        inline-flex h-10 w-10 shrink-0 box-border items-center justify-center
        rounded-xl border border-gray-200 bg-white p-0 leading-none text-gray-600
        transition-colors hover:border-blue-500 hover:bg-blue-50 hover:text-blue-600
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
        dark:border-white/10 dark:bg-[#171b23] dark:text-gray-300
        dark:hover:bg-[#1d2432] dark:hover:text-blue-400
      "
    >
      {isDarkMode ? (
        <Sun size={18} className="shrink-0" />
      ) : (
        <Moon size={18} className="shrink-0" />
      )}
    </button>
  );
}
