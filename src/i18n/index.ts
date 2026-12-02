import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'

// English is the source locale. To add a language: create locales/<code>.json
// with the same keys, register it here and add its code to RTL_LANGS if needed.
export const RTL_LANGS = ['ar', 'he', 'fa', 'ur']

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en } },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

export function applyDocumentLanguage(lang: string): void {
  document.documentElement.lang = lang
  document.documentElement.dir = RTL_LANGS.includes(lang.split('-')[0]) ? 'rtl' : 'ltr'
}

i18n.on('languageChanged', applyDocumentLanguage)
applyDocumentLanguage(i18n.language)

export default i18n
