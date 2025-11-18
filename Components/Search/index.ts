// Components/Search/index.ts

/**
 * Punto de entrada único para el sistema de búsqueda
 * Exporta todos los componentes, hooks y tipos necesarios
 */

// Componentes principales
export { UnifiedSearchBar } from './UnifiedSearchBar';
export { SearchDropdown } from './SearchDropdown';

// Hooks personalizados
export { useSearchHistory } from '@/app/redux/features/searchHistory/useSearchHistory';
export { useSearchSuggestions } from '@/app/redux/features/searchHistory/useSearchSuggestions';

// Tipos
export type {
  SearchHistoryItem,
  SearchSuggestion,
  SearchConfig,
  SearchCallbacks,
  SearchDropdownHandlers,
  SearchKeyboardHandlers,
} from './types';