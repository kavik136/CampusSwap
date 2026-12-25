import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Heart,
  Package,
  RefreshCw,
  Gift,
  Clock,
} from 'lucide-react';
import { Listing } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { cn, formatListingPrice, getDiscountPercent } from '../../utils/format';
import { Avatar } from '../common/Avatar';
import { Badge } from '../common/Badge';

interface ProductCardProps {
  listing: Listing;
  className?: string;
}

export function ProductCard({ listing, className }: ProductCardProps) {
  const { favouriteIds, toggleFavourite } = useAuth();
  const isFav = favouriteIds.has(listing.id);
  const coverImage = listing.images[0]?.image_url;
  const discount =
    listing.listing_type === 'sale'
      ? getDiscountPercent(listing.price, listing.original_price)
      : null;

  const typeBadge = () => {
    switch (listing.listing_type) {
      case 'free':
        return (
          <Badge variant="sage" className="shadow-sm">
            <Gift className="h-3 w-3" /> Free
          </Badge>
        );
      case 'exchange':
        return (
          <Badge variant="plum" className="shadow-sm">
            <RefreshCw className="h-3 w-3" /> Exchange
          </Badge>
        );
      case 'rental':
        return (
          <Badge variant="marigold" className="shadow-sm">
            <Clock className="h-3 w-3" /> Rent
          </Badge>
        );
      default:
        return discount ? (
          <Badge variant="terracotta" className="shadow-sm">
            {discount}% off
          </Badge>
        ) : null;
    }
  };

  return (
    <article
      className={cn(
        'group card-editorial flex flex-col overflow-hidden hover:-translate-y-0.5 hover:shadow-card',
        className
      )}
    >
      <Link to={`/listing/${listing.id}`} className="relative aspect-[4/3] overflow-hidden bg-sand">
        {coverImage ? (
          <img
            src={coverImage}
            alt={listing.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-ink-subtle">
            <Package className="h-10 w-10" />
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {typeBadge()}
          {listing.is_semester_clearance && (
            <Badge variant="outline" className="bg-surface/90 text-ink backdrop-blur-sm">
              Clearance
            </Badge>
          )}
        </div>

        {/* Favourite button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            void toggleFavourite(listing.id);
          }}
          aria-label={isFav ? 'Remove from favourites' : 'Save to favourites'}
          className={cn(
            'absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 shadow-soft backdrop-blur-sm transition-all hover:scale-105',
            isFav ? 'text-terracotta' : 'text-ink-muted hover:text-terracotta'
          )}
        >
          <Heart className={cn('h-4 w-4', isFav && 'fill-current')} />
        </button>

        {/* Availability pill */}
        {listing.status !== 'active' && (
          <div className="absolute inset-x-0 bottom-0 bg-ink/70 px-3 py-1.5 text-center text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
            {listing.status}
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-medium text-ink-muted">
          <span className="truncate">{listing.category}</span>
          <span className="shrink-0 rounded-full bg-sand px-2 py-0.5 text-ink">
            {listing.condition}
          </span>
        </div>

        <Link
          to={`/listing/${listing.id}`}
          className="line-clamp-2 font-sans text-[15px] font-semibold leading-snug text-ink transition-colors group-hover:text-terracotta-dark"
        >
          {listing.title}
        </Link>

        <div className="mt-2.5 flex items-baseline gap-2">
          <span className="text-lg font-bold text-ink">{formatListingPrice(listing)}</span>
          {listing.original_price &&
            listing.listing_type === 'sale' &&
            listing.original_price > listing.price && (
              <span className="text-xs text-ink-subtle line-through">
                ₹{listing.original_price.toLocaleString('en-IN')}
              </span>
            )}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-border/70 pt-3 mt-3.5">
          {listing.seller ? (
            <Link
              to={`/profile/${listing.seller.id}`}
              className="flex min-w-0 items-center gap-2 text-xs text-ink-muted transition-colors hover:text-ink"
            >
              <Avatar
                src={listing.seller.avatar_url}
                name={listing.seller.full_name}
                size="xs"
              />
              <span className="truncate font-medium text-ink">{listing.seller.full_name}</span>
              {listing.seller.college_verified && (
                <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-sage-dark" />
              )}
            </Link>
          ) : (
            <span className="text-xs text-ink-muted">Campus Student</span>
          )}
          <span className="shrink-0 text-[11px] text-sage-dark font-medium">
            {listing.status === 'active' ? 'Available' : listing.status}
          </span>
        </div>
      </div>
    </article>
  );
}
