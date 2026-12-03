import { I18nContext, useI18nValue } from "./i18n-context.js";

// Re-export hooks so consumers can import from either i18n.jsx or i18n-context.js
// eslint-disable-next-line react-refresh/only-export-components
export { useI18n, useI18nValue } from "./i18n-context.js";

export function I18nProvider({ children }) {
  const value = useI18nValue();
  return (
    <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
  );
}