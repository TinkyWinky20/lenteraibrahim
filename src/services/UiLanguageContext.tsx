import { createContext, useContext, useMemo } from 'react';
import type { UiLanguage } from '../types';
import { translateUi } from './uiLanguage';

export const UiLanguageContext = createContext<UiLanguage>('id');
export const useUiLanguage = () => useContext(UiLanguageContext);
export function useUiText() {
  const language = useUiLanguage();
  return useMemo(() => <T,>(value: T): T => (typeof value === 'string' ? translateUi(value, language) : value) as T, [language]);
}
