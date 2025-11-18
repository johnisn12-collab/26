// Components/Search/SearchDropdown.tsx
'use client';

import React from 'react';
import { Clock, Star, ArrowUpLeft, X, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface SearchDropdownProps {
  // Historial
  history: string[];
  onSelectHistory: (item: string) => void;
  onDeleteHistory: (item: string) => void;
  onClearHistory: () => void;
  onPreviewHistory: (item: string) => void;

  // Sugerencias
  suggestions: string[];
  onSelectSuggestion: (item: string) => void;

  // Estado
  highlightedIndex: number;
  longPressedItem: string | null;
  onCancelLongPress: () => void;

  // Eventos táctiles
  onTouchStart: (item: string) => () => void;
  onTouchEnd: () => void;
  onMouseEnter: (index: number) => void;
  onMouseLeave: () => void;

  // Valor de búsqueda actual
  searchValue: string;
}

export function SearchDropdown({
  history,
  onSelectHistory,
  onDeleteHistory,
  onClearHistory,
  onPreviewHistory,
  suggestions,
  onSelectSuggestion,
  highlightedIndex,
  longPressedItem,
  onCancelLongPress,
  onTouchStart,
  onTouchEnd,
  onMouseEnter,
  onMouseLeave,
  searchValue,
}: SearchDropdownProps) {
  const t = useTranslations('search');

  // Filtrar historial según búsqueda actual
  const visibleHistory = React.useMemo(() => {
    const q = searchValue.trim().toLowerCase();
    if (q.length === 0) return history.slice(0, 5);
    return history.filter((h) => h.toLowerCase().includes(q)).slice(0, 5);
  }, [history, searchValue]);

  const visibleSuggestions = suggestions.slice(0, 5);
  const visibleCombined = [...visibleHistory, ...visibleSuggestions];

  return (
    <div
      className="absolute left-0 right-0 mt-2 bg-white border-2 border-primary/20 rounded-2xl shadow-2xl z-50 overflow-hidden backdrop-blur-md"
      onMouseLeave={onMouseLeave}
    >
      {/* Sección de Historial */}
      {visibleHistory.length > 0 && (
        <>
          <div className="px-4 py-2 flex items-center justify-between bg-gradient-to-r from-blue-50 to-purple-50">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-600" />
              <span className="text-xs font-semibold uppercase text-slate-600">
                {t('recentSearches')}
              </span>
            </div>
            {history.length > 0 && (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.stopPropagation();
                  onClearHistory();
                }}
                className="flex items-center gap-1 text-sm text-red-500 hover:text-red-600 transition-colors px-2 py-1 rounded-lg hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
                <span className="hidden sm:inline">{t('clear')}</span>
              </button>
            )}
          </div>

          <ul className="max-h-60 overflow-y-auto">
            {visibleHistory.map((item, idx) => (
              <li key={`${item}-${idx}`}>
                {longPressedItem === item ? (
                  <div className="w-full flex items-center justify-between px-4 py-3 bg-red-50 border-l-4 border-red-500">
                    <div className="flex-1 text-sm text-red-700 font-medium">
                      {t('deleteSearch')}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          onDeleteHistory(item);
                          onCancelLongPress();
                        }}
                        className="bg-red-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-600 transition-colors"
                      >
                        {t('delete')}
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={onCancelLongPress}
                        className="bg-white border border-slate-300 px-3 py-1 rounded-lg text-sm hover:bg-slate-50 transition-colors"
                      >
                        {t('cancel')}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    role="button"
                    tabIndex={0}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => onSelectHistory(item)}
                    onMouseEnter={() => onMouseEnter(idx)}
                    onTouchStart={onTouchStart(item)}
                    onTouchEnd={onTouchEnd}
                    onTouchMove={onTouchEnd}
                    className={`group w-full flex items-center justify-between gap-2 px-4 py-3 hover:bg-blue-50 cursor-pointer transition-colors ${
                      highlightedIndex === idx ? 'bg-blue-50' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <Clock className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      <span className="text-sm text-slate-700 truncate" title={item}>
                        {item}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={(e) => {
                          e.stopPropagation();
                          onPreviewHistory(item);
                        }}
                        className="p-1 text-slate-400 hover:text-blue-500 transition-colors"
                      >
                        <ArrowUpLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteHistory(item);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 transition-all"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      {/* Sección de Sugerencias */}
      {searchValue.trim().length > 0 && visibleSuggestions.length > 0 && (
        <div className={visibleHistory.length > 0 ? 'border-t-2 border-primary/10' : ''}>
          <div className="px-4 py-2 bg-gradient-to-r from-purple-50 to-pink-50">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-yellow-500" />
              <span className="text-xs font-semibold uppercase text-slate-600">
                {t('suggestions')}
              </span>
            </div>
          </div>

          <ul className="max-h-60 overflow-y-auto">
            {visibleSuggestions.map((sugg, i) => {
              const combinedIndex = visibleHistory.length + i;
              return (
                <li key={sugg}>
                  <div
                    role="button"
                    tabIndex={0}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => onSelectSuggestion(sugg)}
                    onMouseEnter={() => onMouseEnter(combinedIndex)}
                    className={`w-full flex items-center gap-2 px-4 py-3 hover:bg-purple-50 cursor-pointer transition-colors ${
                      highlightedIndex === combinedIndex ? 'bg-purple-50' : ''
                    }`}
                  >
                    <Star className="w-4 h-4 text-yellow-500 flex-shrink-0" />
                    <span className="text-sm text-slate-700 truncate" title={sugg}>
                      {sugg}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Estado vacío */}
      {history.length === 0 && visibleSuggestions.length === 0 && (
        <div className="p-3 text-sm text-slate-500 text-center">{t('noRecentSearches')}</div>
      )}
    </div>
  );
}
