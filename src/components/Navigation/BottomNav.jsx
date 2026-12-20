import { NavLink, useLocation } from 'react-router-dom';
import { useAppSettings } from '../../hooks/useAppSettings';
import { useUserProgress } from '../../hooks/useUserProgress';
import { Icon } from '../UI/Icon';
import { cn } from '../../utils/cn';

const NAV_ITEMS = [
  { to: '/', key: 'home', icon: 'home', end: true },
  { to: '/books', key: 'books', icon: 'books' },
  { to: '/inbox', key: 'inbox', icon: 'inbox', count: true },
  { to: '/favorites', key: 'favorites', icon: 'bookmark' },
];

const isCurrent = (pathname, { to, end }) =>
  end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);

const BottomNav = () => {
  const { t } = useAppSettings();
  const { progress } = useUserProgress();
  const { pathname } = useLocation();

  // The badge is the number of items the Inbox actually lists: the last
  // lesson opened and everything the reader has saved.
  const count = progress
    ? (progress.lastOpened ? 1 : 0) +
      (progress.bookmarkedLessons?.length || 0) +
      (progress.bookmarkedBooks?.length || 0)
    : 0;

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur supports-[backdrop-filter]:bg-paper/80 md:hidden"
      aria-label={t('tab_bar')}
    >
      <div className="mx-auto flex h-14 max-w-md items-stretch px-1">
        {NAV_ITEMS.map((item) => {
          const active = isCurrent(pathname, item);
          const showCount = item.count && count > 0;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              aria-current={active ? 'page' : undefined}
              aria-label={showCount ? `${t(item.key)} ${count}` : t(item.key)}
              className={cn(
                'flex flex-1 flex-col items-center justify-center gap-1 rounded-xl text-[0.6875rem] font-medium transition-colors duration-200 focus-ring-inset',
                active ? 'text-ink' : 'text-ink-muted hover:text-ink'
              )}
            >
              <span className="relative inline-flex">
                <Icon name={item.icon} size="md" strokeWidth={active ? 2.25 : 1.5} />
                {showCount && (
                  <span
                    className="absolute -end-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[0.625rem] font-bold leading-none text-on-accent"
                    aria-hidden="true"
                  >
                    {count > 99 ? '99+' : count}
                  </span>
                )}
              </span>
              <span className="leading-none">{t(item.key)}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};

export { BottomNav };
