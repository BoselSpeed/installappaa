import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { booksService } from '../services/appService';
import { BookCard } from '../components/UI/BookCard';
import { useTranslation } from 'react-i18next';
import { PageShell } from '../components/UI/PageShell';
import { PageHeader } from '../components/UI/PageHeader';
import { Breadcrumbs } from '../components/UI/Breadcrumbs';
import { EmptyState } from '../components/UI/EmptyState';
import { LoadingState } from '../components/UI/Spinner';
import { Button } from '../components/UI/Button';
import { Icon } from '../components/UI/Icon';
import { Pagination } from '../components/UI/Pagination';
import { useLoader } from '../hooks/useLoader';

const PAGE_SIZE = 24;

const BooksPage = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { showLoader } = useLoader({ loading });
  const [searchParams, setSearchParams] = useSearchParams();
  const { t } = useTranslation();

  const category = searchParams.get('category') || '';
  const parsedPage = Number.parseInt(searchParams.get('page') || '', 10);
  const requestedPage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  useEffect(() => {
    let cancelled = false;
    const loadBooks = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await booksService.getAllBooks();
        if (cancelled) return;
        const sorted = data.slice().sort((a, b) => (a.order || 0) - (b.order || 0));
        setBooks(category ? sorted.filter((b) => b.category_ar === category) : sorted);
      } catch (err) {
        console.error('Error loading books:', err);
        if (!cancelled) setError(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadBooks();
    return () => {
      cancelled = true;
    };
  }, [category]);

  const totalPages = Math.max(1, Math.ceil(books.length / PAGE_SIZE));
  const currentPage = loading ? requestedPage : Math.min(requestedPage, totalPages);

  useEffect(() => {
    if (loading || requestedPage === currentPage) return;
    const next = new URLSearchParams(searchParams);
    if (currentPage > 1) next.set('page', String(currentPage));
    else next.delete('page');
    setSearchParams(next, { replace: true });
  }, [loading, requestedPage, currentPage, searchParams, setSearchParams]);

  const hrefFor = (page) => {
    const params = new URLSearchParams(searchParams);
    if (page > 1) params.set('page', String(page));
    else params.delete('page');
    const query = params.toString();
    return query ? `/books?${query}` : '/books';
  };

  // The only 1-based to 0-based conversion. Everything above and below this
  // line works in 1-based page numbers.
  const offset = (currentPage - 1) * PAGE_SIZE;
  const visibleBooks = books.slice(offset, offset + PAGE_SIZE);

  if (showLoader) {
    return <LoadingState label={t('loading')} />;
  }

  if (error) {
    return (
      <PageShell width="narrow">
        <EmptyState
          icon="info"
          title={t('error_occurred')}
          action={
            <Button to="/books" variant="secondary">
              {t('try_again')}
            </Button>
          }
        />
      </PageShell>
    );
  }

  const title = category ? category : t('books_library');
  const description = category
    ? t('category_book_count', { count: books.length })
    : t('books_library_hint');

  return (
    <PageShell width="wide">
      <Breadcrumbs
        items={[
          { label: t('home'), to: '/' },
          ...(category ? [{ label: t('books'), to: '/books' }] : []),
          { label: category || t('books') },
        ]}
        className="mb-4"
      />
      <PageHeader title={title} description={description} />

      {category && (
        <div className="mb-6">
          <Button to="/books" variant="secondary">
            <Icon name="arrowRight" size="sm" className="rtl:rotate-180" />
            {t('all_books')}
          </Button>
        </div>
      )}

      {books.length === 0 ? (
        <EmptyState
          icon="books"
          title={t('no_books')}
          action={
            <Button to="/sections" variant="secondary">
              <Icon name="grid" size="sm" />
              {t('browse_sections')}
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {visibleBooks.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}

      <Pagination page={currentPage} totalPages={totalPages} hrefFor={hrefFor} />
    </PageShell>
  );
};

export { BooksPage };
