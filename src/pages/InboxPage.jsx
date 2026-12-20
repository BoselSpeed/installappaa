import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useUserProgress } from '../hooks/useUserProgress';
import { lessonsService, booksService } from '../services/appService';
import { lessonUrl, useLocalized } from '../utils/helpers';
import { PageShell } from '../components/UI/PageShell';
import { PageHeader } from '../components/UI/PageHeader';
import { Breadcrumbs } from '../components/UI/Breadcrumbs';
import { EmptyState } from '../components/UI/EmptyState';
import { LoadingState } from '../components/UI/Spinner';
import { Icon } from '../components/UI/Icon';
import { useLoader } from '../hooks/useLoader';

const InboxPage = () => {
  const { t } = useTranslation();
  const { pick } = useLocalized();
  const { progress, loading } = useUserProgress();
  const { showLoader } = useLoader({ loading });
  const [lessons, setLessons] = useState([]);
  const [books, setBooks] = useState([]);
  const [itemsLoading, setItemsLoading] = useState(false);

  const lastOpened = progress?.lastOpened;
  const savedLessons = progress?.bookmarkedLessons || [];
  const savedBooks = progress?.bookmarkedBooks || [];

  useEffect(() => {
    let cancelled = false;
    setItemsLoading(true);
    Promise.all([lessonsService.getAllLessons(), booksService.getAllBooks()])
      .then(([allLessons, allBooks]) => {
        if (cancelled) return;
        setLessons(allLessons);
        setBooks(allBooks);
      })
      .catch((error) => console.error('Error loading inbox:', error))
      .finally(() => {
        if (!cancelled) setItemsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (showLoader || itemsLoading) {
    return <LoadingState label={t('loading')} />;
  }

  const lessonById = Object.fromEntries(lessons.map((lesson) => [lesson.id, lesson]));
  const bookById = Object.fromEntries(books.map((book) => [book.id, book]));

  const items = [
    ...(lastOpened && lessonById[lastOpened]
      ? [
          {
            id: `continue-${lastOpened}`,
            icon: 'clock',
            kind: 'continue_reading',
            title: pick(lessonById[lastOpened], 'title'),
            to: lessonUrl(lessonById[lastOpened]),
          },
        ]
      : []),
    ...savedLessons
      .filter((id) => lessonById[id])
      .map((id) => ({
        id: `lesson-${id}`,
        icon: 'bookmark',
        kind: 'saved_lesson',
        title: pick(lessonById[id], 'title'),
        to: lessonUrl(lessonById[id]),
      })),
    ...savedBooks
      .filter((id) => bookById[id])
      .map((id) => ({
        id: `book-${id}`,
        icon: 'books',
        kind: 'saved_book',
        title: pick(bookById[id], 'title'),
        to: `/books/${id}`,
      })),
  ];

  return (
    <PageShell width="narrow" className="space-y-6">
      <Breadcrumbs
        items={[{ label: t('home'), to: '/' }, { label: t('inbox') }]}
        className="mb-4"
      />
      <PageHeader title={t('inbox')} description={t('inbox_hint')} />

      {items.length === 0 ? (
        <EmptyState
          icon="inbox"
          title={t('inbox_empty')}
          description={t('inbox_empty_hint')}
        />
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                to={item.to}
                className="flex min-h-[44px] items-center gap-3 rounded-xl border border-line bg-paper p-4 text-ink shadow-card transition-card duration-300 hover:border-ink-ghost hover:shadow-card-hover"
              >
                <Icon name={item.icon} size="md" className="text-ink-muted" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{item.title}</span>
                  <span className="block text-sm text-ink-muted">{t(item.kind)}</span>
                </span>
                <Icon name="chevronLeft" size="sm" className="text-ink-faint rtl:rotate-180" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </PageShell>
  );
};

export { InboxPage };
