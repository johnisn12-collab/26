// Components/Search/UnifiedSearchBar.tsx
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useSearchHistory } from '@/app/redux/features/searchHistory/useSearchHistory';
import { useSearchSuggestions } from '@/app/redux/features/searchHistory/useSearchSuggestions';
import { SearchDropdown } from './SearchDropdown';

interface UnifiedSearchBarProps {
  // Valor controlado
  value?: string;
  onChange?: (value: string) => void;

  // Callbacks
  onSearch: (query: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;

  // Configuración
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  autoFocus?: boolean;

  // Características opcionales
  enableHistory?: boolean;
  enableSuggestions?: boolean;
  enableDropdown?: boolean;
}

export function UnifiedSearchBar({
  value: controlledValue,
  onChange: onControlledChange,
  onSearch,
  onFocus,
  onBlur,
  placeholder = 'Buscar trabajos, ubicaciones, servicios...',
  className = '',
  disabled = false,
  autoFocus = false,
  enableHistory = true,
  enableSuggestions = true,
  enableDropdown = true,
}: UnifiedSearchBarProps) {
  const t = useTranslations('search');

  // Estado interno si no es controlado
  const [internalValue, setInternalValue] = useState('');
  const value = controlledValue !== undefined ? controlledValue : internalValue;
  const setValue = onControlledChange || setInternalValue;

  // Estados del dropdown
  const [isFocused, setIsFocused] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [previewValue, setPreviewValue] = useState<string | null>(null);

  // Estados de touch/long press
  const [longPressedItem, setLongPressedItem] = useState<string | null>(null);
  const touchTimerRef = useRef<number | null>(null);

  // Refs
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Hooks personalizados
  const { history, addToHistory, removeFromHistory, clearHistory } = useSearchHistory();
  const { suggestions } = useSearchSuggestions(value, {
    enabled: enableSuggestions && isDropdownOpen,
    minLength: 1,
  });

  // Auto focus si se solicita
  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  // Click fuera para cerrar dropdown
  useEffect(() => {
    const handleClickOutside = (ev: MouseEvent) => {
      if (!containerRef.current) return;
      if (ev.target instanceof Node && !containerRef.current.contains(ev.target)) {
        setIsDropdownOpen(false);
        setHighlightedIndex(-1);
        setPreviewValue(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Limpiar timer de long press
  const clearTouchTimer = () => {
    if (touchTimerRef.current) {
      window.clearTimeout(touchTimerRef.current);
      touchTimerRef.current = null;
    }
  };

  // Handlers
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    setPreviewValue(null);
    setHighlightedIndex(-1);
  };

  const handleClear = () => {
    setValue('');
    setPreviewValue(null);
    setHighlightedIndex(-1);
    inputRef.current?.focus();
  };

  const handleSearch = () => {
    const searchValue = previewValue ?? value;
    const trimmed = searchValue.trim();

    if (trimmed) {
      if (enableHistory) {
        addToHistory(trimmed);
      }
      onSearch(trimmed);
      setIsDropdownOpen(false);
      setPreviewValue(null);
    }
  };

  const handleSelectItem = (item: string) => {
    setValue(item);
    if (enableHistory) {
      addToHistory(item);
    }
    onSearch(item);
    setIsDropdownOpen(false);
    setHighlightedIndex(-1);
    setPreviewValue(null);
  };

  const handlePreviewItem = (item: string) => {
    setPreviewValue(item);
    setIsDropdownOpen(true);
    setHighlightedIndex(-1);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const visibleHistory = history.slice(0, 5);
    const visibleSuggestions = suggestions.slice(0, 5);
    const visibleCombined = [...visibleHistory, ...visibleSuggestions];

    if (e.key === 'Enter') {
      e.preventDefault();
      if (isDropdownOpen && highlightedIndex >= 0 && highlightedIndex < visibleCombined.length) {
        handleSelectItem(visibleCombined[highlightedIndex]);
      } else {
        handleSearch();
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIsDropdownOpen(true);
      setHighlightedIndex((h) => {
        const max = visibleCombined.length - 1;
        const next = h < max ? h + 1 : 0;
        if (visibleCombined[next]) {
          setPreviewValue(visibleCombined[next]);
        }
        return next;
      });
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIsDropdownOpen(true);
      setHighlightedIndex((h) => {
        const max = visibleCombined.length - 1;
        const next = h > 0 ? h - 1 : Math.max(0, max);
        if (visibleCombined[next]) {
          setPreviewValue(visibleCombined[next]);
        }
        return next;
      });
      return;
    }

    if (e.key === 'Escape') {
      setIsDropdownOpen(false);
      setHighlightedIndex(-1);
      setPreviewValue(null);
      return;
    }
  };

  const handleTouchStart = (item: string) => () => {
    clearTouchTimer();
    touchTimerRef.current = window.setTimeout(() => {
      setLongPressedItem(item);
    }, 600) as unknown as number;
  };

  const handleTouchEnd = () => {
    clearTouchTimer();
  };

  const displayValue = previewValue ?? value;

  return (
    <div className={`flex-1 relative group ${className}`} ref={containerRef}>
      <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10">
        <Search
          className={`w-5 h-5 transition-all duration-300 ${
            isFocused
              ? 'text-blue-400 scale-110 drop-shadow-[0_0_8px_rgba(59,130,246,0.8)]'
              : 'text-muted-foreground group-hover:text-blue-500'
          }`}
        />
      </div>

      {value && !disabled && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-10 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      <input
        ref={inputRef}
        type="text"
        placeholder={placeholder}
        value={displayValue}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onFocus={() => {
          setIsFocused(true);
          if (enableDropdown) {
            setIsDropdownOpen(true);
          }
          onFocus?.();
        }}
        onBlur={() => {
          setIsFocused(false);
          setTimeout(() => {
            if (!containerRef.current?.contains(document.activeElement)) {
              setIsDropdownOpen(false);
              setPreviewValue(null);
            }
          }, 200);
          onBlur?.();
        }}
        disabled={disabled}
        className={`
          w-full pl-12 pr-12 py-4 
          bg-white/90 backdrop-blur-md
          border-2 rounded-2xl
          font-medium text-foreground placeholder:text-muted-foreground/60
          transition-all duration-300 ease-out
          shadow-lg
          disabled:opacity-50 disabled:cursor-not-allowed
          ${
            isFocused
              ? 'border-primary shadow-[0_0_30px_rgba(59,130,246,0.3)] scale-[1.02] bg-white'
              : 'border-primary hover:border-blue-300 hover:shadow-[0_0_20px_rgba(59,130,246,0.15)]'
          }
          ${disabled ? 'bg-gray-100' : ''}
        `}
      />

      {isFocused && !disabled && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent animate-pulse" />
      )}

      {/* Dropdown con historial y sugerencias */}
      {isDropdownOpen && enableDropdown && !disabled && (
        <SearchDropdown
          history={enableHistory ? history : []}
          onSelectHistory={handleSelectItem}
          onDeleteHistory={removeFromHistory}
          onClearHistory={clearHistory}
          onPreviewHistory={handlePreviewItem}
          suggestions={enableSuggestions ? suggestions : []}
          onSelectSuggestion={handleSelectItem}
          highlightedIndex={highlightedIndex}
          longPressedItem={longPressedItem}
          onCancelLongPress={() => setLongPressedItem(null)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onMouseEnter={(index) => setHighlightedIndex(index)}
          onMouseLeave={() => setHighlightedIndex(-1)}
          searchValue={value}
        />
      )}
    </div>
  );
}
