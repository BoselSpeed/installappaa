import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Icon } from './Icon';
import { cn } from '../../utils/cn';

const GAP = 'ellipsis';

const pagesAround = (page, totalPages) => {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);

  const window = [1, totalPages, page - 1, page, page + 1];
  if (page <= 3) window.push(page + 2);
  if (page >= totalPages - 2) window.push(page - 2);
  const shown = [...new Set(window)]
    .filter((value) => value >= 1 && value <= totalPages)
    .sort((a, b) => a - b);

  return shown.flatMap((value, index) =>
    index > 0 && value - shown[index - 1] > 1 ? [GAP, value] : [value]
  );
};

const ITEM_CLASS =
  'inline-flex h-11 min-w-11 items-center justify-center rounded-xl border px-3 text-sm font-medium transition-colors duration-200';
const LINK_CLASS =
  'border-line bg-paper text-ink-muted hover:border-ink-ghost hover:text-ink';
const ACTIVE_CLASS = 'border-ink bg-ink text-on-accent hover:bg-ink-soft';

const PageLink = ({ page, current, children, hrefFor, label, className = '' }) => (
  <Link
    to={hrefFor(page)}
    aria-label={label}
    aria-current={current ? 'page' : undefined}
    className={cn(
      ITEM_CLASS,
      current ? ACTIVE_CLASS : LINK_CLASS,
      className
    )}
  >
    {children}
  </Link>
);

const Disabled = ({ children, label }) => (
  <span aria-label={label} aria-disabled="true" className={cn(ITEM_CLASS, LINK_CLASS, 'pointer-events-none opacity-40')}>
    {children}
  </span>
);

const Pagination = ({ page, totalPages, hrefFor }) => {
  const { t } = useTranslation();

  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="pagination"
      className="mt-8 flex flex-wrap items-center justify-center gap-2"
    >
      {page > 1 ? (
        <PageLink page={page - 1} hrefFor={hrefFor} label={t('previous')}>
          <Icon name="chevronLeft" size="sm" className="rtl:rotate-180" />
          <span className="sr-only">{t('previous')}</span>
        </PageLink>
      ) : (
        <Disabled label={t('previous')}>
          <Icon name="chevronLeft" size="sm" className="rtl:rotate-180" />
        </Disabled>
      )}

      {pagesAround(page, totalPages).map((item, index) =>
        item === GAP ? (
          <span key={`gap-${index}`} aria-hidden="true" className="px-1 text-ink-faint">
            …
          </span>
        ) : (
          <PageLink key={item} page={item} current={item === page} hrefFor={hrefFor} label={`${t('page')} ${item}`}>
            {item}
          </PageLink>
        )
      )}

      {page < totalPages ? (
        <PageLink page={page + 1} hrefFor={hrefFor} label={t('next')}>
          <span className="sr-only">{t('next')}</span>
          <Icon name="chevronRight" size="sm" className="rtl:rotate-180" />
        </PageLink>
      ) : (
        <Disabled label={t('next')}>
          <Icon name="chevronRight" size="sm" className="rtl:rotate-180" />
        </Disabled>
      )}
    </nav>
  );
};

export { Pagination };
