import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { api } from '../services/api';
import { CATEGORIES, CONDITIONS, LISTING_TYPES } from '../lib/config';
import { Listing, ListingCategory, ListingCondition, ListingType } from '../types';
import { ProductCard } from '../components/marketplace/ProductCard';
import { GridSkeleton } from '../components/common/Skeletons';
import { EmptyState } from '../components/common/EmptyState';

const PAGE_SIZE = 12;

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState<ListingCategory | 'All'>(
    (searchParams.get('category') as ListingCategory) || 'All'
  );
  const [listingType, setListingType] = useState<ListingType | 'all'>(
    (searchParams.get('type') as ListingType) || 'all'
  );
  const [condition, setCondition] = useState<ListingCondition | 'All'>('All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState<'newest' | 'price_asc' | 'price_desc'>(
    (searchParams.get('sort') as 'newest' | 'price_asc' | 'price_desc') || 'newest'
  );
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setLoading(true);
    api
      .getListings({
        search,
        category,
        listingType,
        condition,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        sort,
      })
      .then((data) => {
        setListings(data);
        setVisibleCount(PAGE_SIZE);
      })
      .finally(() => setLoading(false));
  }, [search, category, listingType, condition, minPrice, maxPrice, sort]);

  // Sync URL params lightly when category/type/search change
  const clearFilters = () => {
    setSearch('');
    setCategory('All');
    setListingType('all');
    setCondition('All');
    setMinPrice('');
    setMaxPrice('');
    setSort('newest');
    setSearchParams({});
  };

  const hasActiveFilters =
    Boolean(search) ||
    category !== 'All' ||
    listingType !== 'all' ||
    condition !== 'All' ||
    Boolean(minPrice) ||
    Boolean(maxPrice);

  const displayed = listings.slice(0, visibleCount);

  return (
    <div className="container-page py-8 sm:py-10">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta-dark">
          Marketplace
        </p>
        <div className="mt-1 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h1 className="font-serif text-3xl font-semibold text-ink sm:text-4xl">
            Explore Campus Finds
          </h1>
          <p className="text-sm text-ink-muted">
            {loading ? 'Loading...' : `${listings.length} listing${listings.length === 1 ? '' : 's'} available`}
          </p>
        </div>
      </div>

      {/* Top Search & Sort Bar */}
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search textbooks, calculators, cycles, hostel gear..."
            className="input-field rounded-full pl-10 pr-10"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-subtle hover:bg-sand hover:text-ink"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowFiltersMobile((v) => !v)}
            className="btn-secondary lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </button>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as 'newest' | 'price_asc' | 'price_desc')}
            className="input-field w-auto rounded-full pr-8"
            aria-label="Sort listings"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Quick Category Pills */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {(['All', ...CATEGORIES] as (ListingCategory | 'All')[]).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              category === cat
                ? 'bg-plum text-white'
                : 'border border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sidebar Filters */}
        <aside
          className={`${showFiltersMobile ? 'block' : 'hidden'} lg:col-span-3 lg:block`}
        >
          <div className="sticky top-24 space-y-6 rounded-3xl border border-border bg-surface p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold text-ink">Filters</h2>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-terracotta-dark hover:underline"
                >
                  <RotateCcw className="h-3 w-3" /> Clear all
                </button>
              )}
            </div>

            <div>
              <label className="label-text">Listing Type</label>
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => setListingType('all')}
                  className={`w-full rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                    listingType === 'all' ? 'bg-sand font-semibold text-ink' : 'text-ink-muted hover:bg-sand/50'
                  }`}
                >
                  All Types
                </button>
                {LISTING_TYPES.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setListingType(t.value)}
                    className={`w-full rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                      listingType === t.value
                        ? 'bg-sand font-semibold text-ink'
                        : 'text-ink-muted hover:bg-sand/50'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="cond-filter" className="label-text">Condition</label>
              <select
                id="cond-filter"
                value={condition}
                onChange={(e) => setCondition(e.target.value as ListingCondition | 'All')}
                className="input-field"
              >
                <option value="All">Any condition</option>
                {CONDITIONS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-text">Price Range (₹)</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={0}
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="input-field"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>
          </div>
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <GridSkeleton count={6} />
          ) : displayed.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No matching listings found"
              description="Try loosening your price range, switching categories, or clearing active filters."
              action={
                <button type="button" onClick={clearFilters} className="btn-primary">
                  Clear all filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {displayed.map((listing) => (
                  <ProductCard key={listing.id} listing={listing} />
                ))}
              </div>

              {visibleCount < listings.length && (
                <div className="mt-10 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                    className="btn-secondary px-8"
                  >
                    Load more listings ({listings.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
