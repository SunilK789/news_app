import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { darkTheme, lightTheme, Theme } from './index';

const ThemeContext = createContext<Theme>(darkTheme);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const scheme = useColorScheme();
  const theme = useMemo(() => (scheme === 'light' ? lightTheme : darkTheme), [scheme]);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
};

/** Access design tokens from any component. */
export const useTheme = (): Theme => useContext(ThemeContext);
