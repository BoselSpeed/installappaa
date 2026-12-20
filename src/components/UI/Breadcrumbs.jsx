import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { cn } from '../../utils/cn';

// `items` is the full trail, root first: [{ label, to? }]. Ancestors are links;
// the final crumb is the current page, rendered as text with aria-current="page"
// so it is never a link to itself.
const Breadcrumbs = ({ items, className = '' }) => {
  const { t } = useTranslation();
  const listRef = useRef(null);
  const crumbRefs = useRef([]);
  const ellipsisRef = useRef(null);
  const [hiddenCount, setHiddenCount] = useState(0);
  const [expanded, setExpanded] = useState(false);

  const count = items.length;
  const maxHidden = Math.max(0, count - 2);
  const signature = items.map(({ label, to = '' }) => `${label}\u0000${to}`).join('\u0001');

  const measure = useCallback(() => {
    const list = listRef.current;
    const ellipsis = ellipsisRef.current;
    const crumbs = crumbRefs.current.slice(0, count);
    if (!list || crumbs.some((node) => !node)) return;

    if (expanded || count <= 2) {
      crumbs.forEach((node) => { node.hidden = false; });
      if (ellipsis) ellipsis.hidden = true;
      setHiddenCount((current) => (current === 0 ? current : 0));
      return;
    }

    if (!ellipsis) return;

    // Measure the whole trail at its natural width. These inline overrides
    // are applied and reverted inside a layout effect, so nothing paints
    // in this intermediate state.
    const flex = crumbs.map((node) => node.style.flex);
    const minWidth = crumbs.map((node) => node.style.minWidth);
    crumbs.forEach((node) => {
      node.hidden = false;
      node.style.flex = '0 0 auto';
      node.style.minWidth = 'max-content';
    });
    ellipsis.hidden = true;

    const widths = crumbs.map((node) => node.getBoundingClientRect().width);
    const total = widths.reduce((sum, width) => sum + width, 0);
    ellipsis.hidden = false;
    const ellipsisWidth = ellipsis.getBoundingClientRect().width;
    const available = list.clientWidth;

    let needed = 0;
    if (total > available + 1) {
      let shrunk = total;
      for (let index = 1; index <= maxHidden && !needed; index += 1) {
        shrunk -= widths[index];
        if (shrunk + ellipsisWidth <= available) needed = index;
      }
      if (!needed) needed = maxHidden;
    }

    crumbs.forEach((node, index) => {
      node.hidden = index > 0 && index <= needed;
      node.style.flex = flex[index];
      node.style.minWidth = minWidth[index];
    });
    ellipsis.hidden = needed === 0;
    setHiddenCount((current) => (current === needed ? current : needed));
  }, [count, expanded, maxHidden]);

  useLayoutEffect(() => {
    measure();
    // The signature also covers labels that arrive later from async data.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [measure, signature]);

  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => measure());
    observer.observe(list);
    return () => observer.disconnect();
  }, [measure]);

  if (count === 0) return null;

  const renderCrumb = (item, index) => {
    const isCurrent = index === count - 1;
    const isHidden = !expanded && index > 0 && index <= hiddenCount;

    return (
      <li
        key={`${item.to || 'crumb'}-${index}`}
        ref={(node) => { crumbRefs.current[index] = node; }}
        className="breadcrumbs__item"
        hidden={isHidden}
      >
        {isCurrent ? (
          <span aria-current="page" className="breadcrumbs__current font-medium text-ink">
            {item.label}
          </span>
        ) : item.to ? (
          <Link
            to={item.to}
            className="breadcrumbs__link rounded-sm transition-colors hover:text-ink hover:underline underline-offset-4"
          >
            {item.label}
          </Link>
        ) : (
          <span className="breadcrumbs__current">{item.label}</span>
        )}
      </li>
    );
  };

  return (
    <nav aria-label={t('breadcrumb')} className={cn('min-w-0', className)}>
      <ol ref={listRef} className="breadcrumbs__list text-sm text-ink-muted">
        {count > 0 && renderCrumb(items[0], 0)}
        {count > 2 && (
          <li
            ref={ellipsisRef}
            className="breadcrumbs__item"
            hidden={hiddenCount === 0 || expanded}
          >
            <button
              type="button"
              className="breadcrumbs__more rounded-sm px-1 leading-none text-ink-muted transition-colors hover:text-ink"
              aria-label={t('breadcrumb_show_all')}
              aria-expanded={expanded}
              onClick={() => setExpanded(true)}
            >
              …
            </button>
          </li>
        )}
        {items.slice(1).map((item, index) => renderCrumb(item, index + 1))}
      </ol>
    </nav>
  );
};

export { Breadcrumbs };
