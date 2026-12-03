import { createContext, useContext } from 'react';
import './app.css';

// Stands in for the router, data store and theme a real app wraps its screens in.
const ThemeContext = createContext(null);
export const useTheme = () => useContext(ThemeContext);

export function AppProviders({ children }) {
  return <ThemeContext.Provider value={{ accent: '#0b6bcb' }}>{children}</ThemeContext.Provider>;
}
