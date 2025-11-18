/**
 * Tipos compartidos para el sistema de búsqueda
 */

export interface SearchHistoryItem {
  query: string;
  timestamp: number;
}

export interface SearchSuggestion {
  term: string;
  count?: number;
  score?: number;
  source?: string;
}

export interface SearchConfig {
  enableHistory?: boolean;
  enableSuggestions?: boolean;
  enableDropdown?: boolean;
  maxHistoryItems?: number;
  maxSuggestions?: number;
  debounceMs?: number;
}

export interface SearchCallbacks {
  onSearch: (query: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onChange?: (value: string) => void;
}

export interface SearchDropdownHandlers {
  onSelectHistory: (item: string) => void;
  onDeleteHistory: (item: string) => void;
  onClearHistory: () => void;
  onPreviewHistory: (item: string) => void;
  onSelectSuggestion: (item: string) => void;
}

export interface SearchKeyboardHandlers {
  onEnter: () => void;
  onArrowUp: () => void;
  onArrowDown: () => void;
  onEscape: () => void;
}