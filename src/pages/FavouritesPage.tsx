import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Listing } from '../types';
import { ProductCard } from '../components/marketplace/ProductCard';
import { EmptyState } from '../components/common/EmptyState';
import { GridSkeleton } from '../components/common/Skeletons';

export function FavouritesPage() {
  const { session, favouriteIds } = useAuth();
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session) return;
    api
      .getFavouriteListings(session.userId)
      .then(setItems)
      .finally(() => setLoading(false));
  }, [session, favouriteIds]);

  return (
    <div className="container-page py-10">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta-dark">
          Saved Items
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ink sm:text-4xl">
          Your Favourites
        </h1>
      </div>

      {loading ? (
        <GridSkeleton count={4} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No saved items yet"
          description="Tap the heart icon on any textbook, cycle, or hostel essential to keep track of it here."
          action={
            <Link to="/explore" className="btn-primary">
              Explore Marketplace
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((l) => (
            <ProductCard key={l.id} listing={l} />
          ))}
        </div>
      )}
    </div>
  );
}
