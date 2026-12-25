import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Plus, Search } from 'lucide-react';
import { api } from '../services/api';
import { Listing } from '../types';
import { ProductCard } from '../components/marketplace/ProductCard';
import { EmptyState } from '../components/common/EmptyState';
import { GridSkeleton } from '../components/common/Skeletons';

export function BookMatchPage() {
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState('');
  const [edition, setEdition] = useState('');
  const [books, setBooks] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getListings({
        category: 'Books',
        search: query,
        bookSubject: subject,
        bookEdition: edition,
      })
      .then(setBooks)
      .finally(() => setLoading(false));
  }, [query, subject, edition]);

  return (
    <div>
      <section className="border-b border-border bg-sand/60">
        <div className="container-page grid grid-cols-1 items-center gap-8 py-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-terracotta-light px-3 py-1 text-xs font-semibold text-terracotta-dark">
              <BookOpen className="h-3.5 w-3.5" /> BookMatch
            </span>
            <h1 className="mt-4 font-serif text-4xl font-semibold text-ink">
              Match the exact textbook your syllabus asks for.
            </h1>
            <p className="mt-3 max-w-xl text-sm text-ink-muted sm:text-base">
              Search by book title, author, subject, or ISBN — and buy or borrow straight from seniors who just finished the course.
            </p>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="relative sm:col-span-2">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Title, author, or ISBN..."
                  className="input-field pl-10"
                />
              </div>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject (e.g. Algorithms)"
                className="input-field"
              />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <input
                value={edition}
                onChange={(e) => setEdition(e.target.value)}
                placeholder="Filter by edition (e.g. 3rd)"
                className="input-field w-full sm:w-56"
              />
              <Link to="/sell" className="btn-plum">
                <Plus className="h-4 w-4" /> List a Textbook
              </Link>
            </div>
          </div>
          <div className="hidden lg:col-span-5 lg:block">
            <img
              src="/images/editorial-books.jpg"
              alt="Curated college textbooks"
              className="h-72 w-full rounded-3xl border border-border object-cover shadow-card"
            />
          </div>
        </div>
      </section>

      <div className="container-page py-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-serif text-2xl font-semibold text-ink">
            Matching Textbooks ({books.length})
          </h2>
          {(query || subject || edition) && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSubject('');
                setEdition('');
              }}
              className="text-xs font-semibold text-terracotta-dark hover:underline"
            >
              Reset search
            </button>
          )}
        </div>

        {loading ? (
          <GridSkeleton count={4} />
        ) : books.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No matching textbooks yet"
            description="Try a broader subject or author name, or check back after exams when seniors list more books."
            action={<Link to="/explore" className="btn-secondary">Explore all categories</Link>}
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {books.map((b) => (
              <ProductCard key={b.id} listing={b} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
