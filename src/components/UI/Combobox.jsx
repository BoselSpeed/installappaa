import { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '../../utils/cn';
import { focusWithRing } from '../../utils/focus';

/*
 * Accessible combobox following the WAI-ARIA combobox pattern.
 *
 * - Input keeps DOM focus at all times; highlight is conveyed with
 *   aria-activedescendant (never by moving focus into the listbox).
 * - Listbox is a controlled popup: open state can be fully controlled via
 *   the `open`/`onOpenChange` props or left uncontrolled internally.
 * - Selection happens on pointerdown (not click), so the option click
 *   lands before any blur can close the listbox; the blur handler also
 *   inspects relatedTarget and stays open when focus moves inside the
 *   combobox.
 * - The highlighted index resets whenever the filter result set changes,
 *   and aria-activedescendant is regenerated from the current filtered
 *   list so it can never point at a filtered-out option id.
 * - On open, the input is scrolled into view so a mobile keyboard can
 *   never permanently cover the listbox.
 */

const OPTION_ID_PREFIX = (listboxId) => `${listboxId}-option`;

const Combobox = ({
  id,
  label,
  labelHidden = false,
  options = [],
  value,
  defaultValue,
  onChange,
  onOpenChange,
  open: openProp,
  filter,
  getLabel = (option) => (typeof option === 'string' ? option : option.label),
  getValue = (option) => (typeof option === 'string' ? option : option.value),
  getOptionValue = (option) => (typeof option === 'string' ? option : option.value),
  placeholder = '',
  disabled = false,
  required = false,
  className = '',
  inputClassName = '',
  listboxClassName = '',
  optionClassName = '',
  emptyLabel = 'No results',
  matchWidth = true,
}) => {
  const inputRef = useRef(null);
  const containerRef = useRef(null);
  const listboxRef = useRef(null);
  const highlightedIndexRef = useRef(-1);
  const prevQueryRef = useRef('');

  const listboxId = useRef(`${id || 'combobox'}-listbox`).current;
  const inputId = id || `combobox-${Math.random().toString(36).slice(2)}`;
  const labelId = `${inputId}-label`;
  const optionId = (index) => `${listboxId}-option-${index}`;

  const selectedValue = value !== undefined ? value : defaultValue;
  const [innerOpen, setInnerOpen] = useState(false);
  const [query, setQuery] = useState(() => {
    const match = options.find((o) => getOptionValue(o) === selectedValue);
    return match ? getLabel(match) : '';
  });
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const isControlled = openProp !== undefined;
  const currentOpen = isControlled ? !!openProp : innerOpen;

  const setOpen = (next) => {
    if (!isControlled) setInnerOpen(next);
    onOpenChange?.(next);
  };

  // Filter the option list. Memoised per (options, query) so the
  // highlighted index can be invalidated whenever the result set changes.
  const [filtered, setFiltered] = useState(options);
  const [filteredQuery, setFilteredQuery] = useState(query);

  useEffect(() => {
    if (query !== filteredQuery) {
      const matches = (filter
        ? options.filter((o) => filter(o, query))
        : options.filter(
            (o) => String(getLabel(o) ?? '').toLowerCase().includes(String(query).toLowerCase()),
          )
      );
      setFiltered(matches);
      setFilteredQuery(query);
    }
  }, [query, options, filter, getLabel, filteredQuery]);

  // Reset the highlight whenever the filtered result set changes so the
  // active descendant never refers to a filtered-out option.
  useEffect(() => {
    setHighlightedIndex((current) => {
      if (current === -1) return -1;
      return current < filtered.length ? current : filtered.length - 1;
    });
  }, [filtered]);

  useEffect(() => {
    prevQueryRef.current = query;
  }, [query]);

  const activeId =
    currentOpen && highlightedIndex >= 0 && highlightedIndex < filtered.length
      ? optionId(highlightedIndex)
      : undefined;

  // Keep the field scrolled into view when the listbox opens so the
  // mobile keyboard cannot cover the popup permanently.
  useEffect(() => {
    if (currentOpen) {
      const input = inputRef.current;
      if (input) {
        input.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentOpen]);

  const close = () => {
    setOpen(false);
    setHighlightedIndex(-1);
  };

  const select = useCallback(
    (option) => {
      const val = getValue(option);
      const lbl = getLabel(option);
      setQuery(lbl);
      setHighlightedIndex(-1);
      setOpen(false);
      onChange?.(val, option);
      // Retain DOM focus in the input after selection.
      focusWithRing(inputRef.current);
    },
    [getValue, getLabel, onChange],
  );

  const handleFocus = () => {
    setOpen(true);
  };

  const handleBlur = (e) => {
    if (!currentOpen) return;
    const related = e.relatedTarget;
    if (
      related &&
      containerRef.current &&
      containerRef.current.contains(related)
    ) {
      // Focus moved within the combobox (e.g. onto an option): keep open.
      return;
    }
    close();
  };

  const handleChange = (e) => {
    const next = e.target.value;
    setQuery(next);
    setHighlightedIndex(-1);
    if (!currentOpen) setOpen(true);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setHighlightedIndex((current) =>
        filtered.length === 0 ? -1 : Math.min(current + 1, filtered.length - 1),
      );
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((current) =>
        current <= 0 ? -1 : current - 1,
      );
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (currentOpen && highlightedIndex >= 0) {
        select(filtered[highlightedIndex]);
      } else {
        setOpen(true);
      }
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
  };

  // pointerdown (not click) keeps the option selection ahead of any blur:
  // preventDefault stops the input from losing focus, then we select and
  // explicitly return focus to the input.
  const handleListboxPointerDown = (e) => {
    e.preventDefault();
  };

  const handleOptionPointerDown = (e, option) => {
    e.preventDefault();
    e.stopPropagation();
    select(option);
  };

  const inputClasses = cn(
    'w-full rounded-xl border border-line bg-paper py-3 pe-3 ps-10 text-base text-ink-body placeholder:text-ink-muted shadow-card transition-card duration-300 focus:border-ink hover:border-ink-ghost disabled:opacity-40 disabled:pointer-events-none',
    '[&::-webkit-search-cancel-button]:appearance-none',
    inputClassName,
  );

  const optionBase =
    'flex w-full items-center gap-2 px-4 py-3 text-start text-sm text-ink-body transition-colors duration-200 select-none';
  const optionHighlighted =
    'bg-ink text-on-accent';
  const optionDefault = 'hover:bg-surface';

  const labelClasses = cn(
    'block text-xs font-medium uppercase tracking-wide text-ink-muted mb-1.5 px-1',
    labelHidden ? 'sr-only' : '',
  );

  const listboxClasses = cn(
    'absolute z-50 mt-1.5 overflow-hidden rounded-xl border border-line bg-paper shadow-pop max-h-[260px] overflow-y-auto',
    matchWidth ? 'w-full left-0' : '',
    listboxClassName,
  );

  return (
    <div
      ref={containerRef}
      className={cn('relative w-full', className)}
    >
      <label id={labelId} htmlFor={inputId} className={labelClasses}>
        {label}
      </label>
      <input
        ref={inputRef}
        id={inputId}
        role="combobox"
        aria-expanded={currentOpen}
        aria-controls={currentOpen ? listboxId : undefined}
        aria-activedescendant={activeId}
        aria-labelledby={labelId}
        aria-required={required ? true : undefined}
        aria-disabled={disabled ? true : undefined}
        type="text"
        value={query}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        autoCapitalize="none"
        className={inputClasses}
      />
      {currentOpen && (
        <div
          ref={listboxRef}
          id={listboxId}
          role="listbox"
          aria-labelledby={labelId}
          aria-orientation="vertical"
          className={listboxClasses}
          onPointerDown={handleListboxPointerDown}
        >
          {filtered.length === 0 ? (
            <div
              role="option"
              aria-disabled="true"
              id={`${listboxId}-empty`}
              className={cn(optionBase, 'px-4 py-3 text-xs text-ink-muted')}
            >
              {emptyLabel}
            </div>
          ) : (
            filtered.map((option, index) => {
              const isHighlighted = index === highlightedIndex;
              const isSelected = getOptionValue(option) === selectedValue;
              return (
                <div
                  key={optionId(index)}
                  id={optionId(index)}
                  role="option"
                  aria-selected={isSelected}
                  data-index={index}
                  className={cn(
                    optionBase,
                    isHighlighted ? optionHighlighted : optionDefault,
                    isSelected && 'font-medium',
                    optionClassName,
                  )}
                  onPointerDown={(e) => handleOptionPointerDown(e, option)}
                >
                  {getLabel(option)}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export { Combobox };
