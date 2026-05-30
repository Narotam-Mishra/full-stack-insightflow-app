export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

export const SUPPORTED_LANGUAGES = [
  { value: 'en', label: 'English (en)' },
  { value: 'es', label: 'Spanish (es)' },
  { value: 'fr', label: 'French (fr)' },
  { value: 'de', label: 'German (de)' },
];

/** Shown in the dropdown to exercise backend INVALID_LANGUAGE handling. */
export const UNSUPPORTED_LANGUAGES = [
  { value: 'ja', label: 'Japanese (ja)' },
  { value: 'hi', label: 'Hindi (hi)' },
];

export const SORT_OPTIONS = {
  TITLE_ASC: 'title-asc',
  TITLE_DESC: 'title-desc',
  CONTENT_ASC: 'content-asc',
  CONTENT_DESC: 'content-desc',
};

export const SEARCH_DEBOUNCE_MS = 300;
