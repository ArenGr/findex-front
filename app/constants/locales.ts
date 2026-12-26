export const LOCALES = [
  { code: "hy", country: "AM", native: "Հայերեն" },
  { code: "en", country: "US", native: "English" },
  { code: "ru", country: "RU", native: "Русский" },
] as const;

export type LocaleCode = (typeof LOCALES)[number]["code"];

export type LocaleOption = (typeof LOCALES)[number];
