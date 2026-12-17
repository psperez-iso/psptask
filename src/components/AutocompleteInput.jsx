import React, { useState, useMemo, useRef, useEffect } from 'react';
import { History } from 'lucide-react';

export default function AutocompleteInput({
  value,
  onChange,
  suggestions = [],
  placeholder = ''
}) {
  const [open, setOpen] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(0);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filtered = useMemo(() => {
    const q = (value || '').trim().toLowerCase();
    const sorted = [...suggestions].sort((a, b) => (b.usageCount || 1) - (a.usageCount || 1));
    if (!q) return sorted.slice(0, 8);
    return sorted.filter((item) => item.value.toLowerCase().includes(q)).slice(0, 8);
  }, [value, suggestions]);

  const exactMatchExists = useMemo(() => {
    const q = (value || '').trim().toLowerCase();
    if (!q) return true;
    return suggestions.some((s) => s.value.toLowerCase() === q);
  }, [value, suggestions]);

  const handleKeyDown = (e) => {
    if (!open || filtered.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIdx((prev) => (prev + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIdx((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter' && filtered[highlightIdx]) {
      e.preventDefault();
      onChange(filtered[highlightIdx].value);
      setOpen(false);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div ref={wrapperRef} className="relative">
      <div className="relative">
        <input
          type="text"
          value={value || ''}
          onFocus={() => {
            setOpen(true);
            setHighlightIdx(0);
          }}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
            setHighlightIdx(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="psp-input w-full px-3 py-2 pr-8 text-sm transition"
        />
        <History
          className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: 'var(--psp-text-muted)' }}
        />
      </div>

      {open && (filtered.length > 0 || (value && !exactMatchExists)) && (
        <div
          className="absolute z-50 mt-1 w-full border shadow-xl overflow-hidden"
          style={{
            backgroundColor: 'var(--psp-surface)',
            borderColor: 'var(--psp-border-strong)',
            borderRadius: 'var(--psp-radius-ctrl)'
          }}
        >
          {filtered.length > 0 && (
            <ul className="max-h-48 overflow-y-auto py-1">
              {filtered.map((item, idx) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(item.value);
                      setOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-left text-sm transition"
                    style={{
                      backgroundColor:
                        idx === highlightIdx ? 'var(--psp-accent-soft)' : 'transparent',
                      color: idx === highlightIdx ? 'var(--psp-accent)' : 'var(--psp-text)'
                    }}
                  >
                    <span className="truncate font-medium">{item.value}</span>
                    <span
                      className="ml-2 shrink-0 text-[11px] font-mono px-1.5 py-0.5 rounded"
                      style={{
                        backgroundColor: 'var(--psp-surface-2)',
                        color: 'var(--psp-text-muted)'
                      }}
                    >
                      {item.usageCount || 1}×
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {value && value.trim().length > 1 && !exactMatchExists && (
            <div
              className="px-3 py-2 border-t text-xs"
              style={{
                borderColor: 'var(--psp-border)',
                backgroundColor: 'var(--psp-surface-2)',
                color: 'var(--psp-text-2)'
              }}
            >
              Se guardará <strong>«{value.trim()}»</strong> en autocompletado
            </div>
          )}
        </div>
      )}
    </div>
  );
}
