import { useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';

export default function FilterCombobox({ label, placeholder, value, options, getOptionKey, onChange }) {
  const [open, setOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(0);
  const containerRef = useRef(null);

  const trimmed = value.trim();
  const matches = useMemo(() => {
    if (!trimmed) return options;
    const lower = trimmed.toLowerCase();
    return options.filter((opt) => opt.name.toLowerCase().startsWith(lower));
  }, [options, trimmed]);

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
    } else if (e.key === 'Enter' && matches.length > 0) {
      e.preventDefault();
      selectName(matches[highlightIndex]?.name ?? trimmed);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <input
        type="text"
        aria-label={label}
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
        autoComplete="off"
        value={value}
        placeholder={placeholder}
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
        className="w-full pl-3 pr-7 py-2 text-sm bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/20 focus:border-olive"
      />

      {value && (
        <button
          type="button"
          onClick={() => {
            onChange('');
            setOpen(false);
          }}
          aria-label={`Clear ${label}`}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-muted hover:text-ink cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}

      {open && matches.length > 0 && (
        <ul
          role="listbox"
          className="absolute z-20 mt-1 w-full max-h-48 overflow-y-auto bg-white border border-border rounded-lg shadow-lg py-1 text-sm"
        >
          {matches.map((opt, idx) => (
            <li
              key={getOptionKey(opt)}
              role="option"
              aria-selected={opt.name.toLowerCase() === trimmed.toLowerCase()}
              onMouseDown={(e) => {
                e.preventDefault();
                selectName(opt.name);
              }}
              onMouseEnter={() => setHighlightIndex(idx)}
              className={`px-3 py-1.5 cursor-pointer truncate ${
                idx === highlightIndex ? 'bg-cream text-ink font-medium' : 'text-ink hover:bg-cream/60'
              }`}
            >
              {opt.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

