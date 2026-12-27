import { createContext, useContext, useState } from 'react';

const ThemeContext = createContext(null);
const root = document.documentElement;

// The theme is the data-theme attribute on <html>. The script in index.html sets it before the first paint,
// and index.css gives every color token its value for that theme.
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(root.dataset.theme);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    setTheme(next);
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Storage can be blocked. The theme then lasts until the page is reloaded.
    }
  };

  return <ThemeContext value={{ theme, toggleTheme }}>{children}</ThemeContext>;
}

export const useTheme = () => useContext(ThemeContext);
