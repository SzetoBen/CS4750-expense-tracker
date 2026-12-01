import { useEffect, useMemo, useRef, useState } from 'react';
import { Plus } from 'lucide-react';

export default function MerchantCombobox({ id, value, merchants, onChange, required = true }) {
  const [open, setOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(0);
  const containerRef = useRef(null);

  const trimmed = value.trim();
  const matches = useMemo(() => {
    if (!trimmed) return merchants;
    const lower = trimmed.toLowerCase();
    return merchants.filter((m) => m.name.toLowerCase().startsWith(lower));
  }, [merchants, trimmed]);

  const hasExactMatch = useMemo(() => {
    if (!trimmed) return false;
    const lower = trimmed.toLowerCase();
    return merchants.some((m) => m.name.toLowerCase() === lower);
  }, [merchants, trimmed]);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  function selectName(name) {
    onChange(name);
    setOpen(false);
  }

  function handleKeyDown(e) {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setOpen(true);
      setHighlightIndex(0);
      return;
    }
    if (!open) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIndex((i) => Math.min(i + 1, Math.max(0, matches.length - 1)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && matches.length > 0 && !hasExactMatch) {
      e.preventDefault();
      selectName(matches[highlightIndex]?.name ?? trimmed);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <input
        id={id}
        type="text"
        required={required}
        maxLength={100}
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
        value={value}
        onFocus={() => {
          setOpen(true);
          setHighlightIndex(0);
        }}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setHighlightIndex(0);
        }}
        onKeyDown={handleKeyDown}
        placeholder="Type a merchant (e.g. Starbucks, Trader Joe's)"
        className="w-full px-3 py-2 text-sm bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/20 focus:border-olive"
      />

      {open && (matches.length > 0 || (trimmed && !hasExactMatch)) && (
        <ul
          role="listbox"
          className="absolute z-20 mt-1 w-full max-h-44 overflow-y-auto bg-white border border-border rounded-lg shadow-lg py-1 text-sm"
        >
          {matches.map((m, idx) => (
            <li
              key={m.merchant_id}
              role="option"
              aria-selected={m.name.toLowerCase() === trimmed.toLowerCase()}
              onMouseDown={(e) => {
                e.preventDefault();
                selectName(m.name);
              }}
              onMouseEnter={() => setHighlightIndex(idx)}
              className={`px-3 py-1.5 cursor-pointer flex items-center justify-between ${
                idx === highlightIndex ? 'bg-cream text-ink font-medium' : 'text-ink hover:bg-cream/60'
              }`}
            >
              <span>{m.name}</span>
            </li>
          ))}

          {trimmed && !hasExactMatch && (
            <li
              role="option"
              aria-selected={false}
              onMouseDown={(e) => {
                e.preventDefault();
                selectName(trimmed);
              }}
              className="px-3 py-1.5 cursor-pointer text-olive font-medium bg-cream/40 hover:bg-cream flex items-center gap-1.5 border-t border-border/60"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>Add &ldquo;{trimmed}&rdquo;</span>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

