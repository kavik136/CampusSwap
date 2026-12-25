import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Leaf, Plus } from 'lucide-react';
import { api } from '../services/api';
import { Listing } from '../types';
import { ProductCard } from '../components/marketplace/ProductCard';
import { GridSkeleton } from '../components/common/Skeletons';
import { EmptyState } from '../components/common/EmptyState';

export function SemesterClearancePage() {
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getListings({ clearanceOnly: true })
      .then(setItems)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="border-b border-border bg-plum text-ivory">
        <div className="container-page grid grid-cols-1 items-center gap-8 py-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-marigold/20 px-3 py-1 text-xs font-semibold text-marigold">
              <Leaf className="h-3.5 w-3.5" /> Semester Clearance
            </span>
            <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight sm:text-5xl">
              Moving out? Give your stuff a second life.
            </h1>
            <p className="mt-3 max-w-xl text-sm text-ivory/80 sm:text-base">
              A curated collection of hostel furniture, study lamps, bicycles, kettles, and textbooks listed by graduating seniors and students switching hostels.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/sell" className="btn-primary">
                <Plus className="h-4 w-4" /> List Clearance Item
              </Link>
              <Link
                to="/explore"
                className="inline-flex items-center justify-center rounded-full border border-ivory/30 px-5 py-2.5 text-sm font-semibold text-ivory hover:bg-ivory/10"
              >
                Browse Full Marketplace
              </Link>
            </div>
          </div>
          <div className="hidden lg:col-span-5 lg:block">
            <img
              src="/images/editorial-desk.jpg"
              alt="Hostel room desk clearance"
              className="h-72 w-full rounded-3xl object-cover shadow-elevated"
            />
          </div>
        </div>
      </section>

      <div className="container-page py-12">
        <h2 className="mb-6 font-serif text-2xl font-semibold text-ink">
          Clearance Picks ({items.length})
        </h2>
        {loading ? (
          <GridSkeleton count={4} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Leaf}
            title="No clearance items right now"
            description="Check back near the end of the semester or list your own move-out items."
            action={<Link to="/sell" className="btn-primary">Create Clearance Listing</Link>}
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item) => (
              <ProductCard key={item.id} listing={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
