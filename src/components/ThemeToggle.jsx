import { Moon, Sun } from "lucide-react";
import { useDarkMode, toggleDarkMode } from "../useDarkMode";

const ThemeToggle = () => {
  const darkMode = useDarkMode();
  return (
    <button
      onClick={toggleDarkMode}
      className="fixed top-4 right-4 sm:top-auto sm:bottom-6 sm:right-6 z-50 p-3 rounded-full bg-black/5 dark:bg-white/10 text-black/50 dark:text-white/50 backdrop-blur-md border border-black/10 dark:border-white/10 hover:text-black dark:hover:text-white hover:bg-black/10 dark:hover:bg-white/20 transition-all duration-300"
      aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
    >
      {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </button>
  );
};

export default ThemeToggle;
