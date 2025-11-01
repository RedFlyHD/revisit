import { useEffect } from 'react';
import { usePreferences } from './useStorage';

export function useTheme() {
  const { preferences, updatePreferences } = usePreferences();

  useEffect(() => {
    const root = document.documentElement;
    
    const applyTheme = (theme: 'light' | 'dark') => {
      if (theme === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    };

    if (preferences.theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      applyTheme(mediaQuery.matches ? 'dark' : 'light');
      
      const handler = (e: MediaQueryListEvent) => {
        applyTheme(e.matches ? 'dark' : 'light');
      };
      
      mediaQuery.addEventListener('change', handler);
      return () => mediaQuery.removeEventListener('change', handler);
    } else {
      applyTheme(preferences.theme);
    }
  }, [preferences.theme]);

  const setTheme = (theme: 'light' | 'dark' | 'system') => {
    updatePreferences({ theme });
  };

  return { theme: preferences.theme, setTheme };
}
