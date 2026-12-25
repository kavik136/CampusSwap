import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  Calendar,
  Clock,
  Eye,
  Flag,
  Heart,
  MessageCircle,
  Package,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Listing, PriceInsight } from '../types';
import { REPORT_REASONS } from '../lib/config';
import {
  cn,
  formatDate,
  formatINR,
  formatListingPrice,
  getDiscountPercent,
  getListingTypeLabel,
  timeAgo,
} from '../utils/format';
import { Avatar } from '../components/common/Avatar';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { ProductCard } from '../components/marketplace/ProductCard';

export function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { session, favouriteIds, toggleFavourite } = useAuth();

  const [listing, setListing] = useState<Listing | null>(null);
  const [related, setRelated] = useState<Listing[]>([]);
  const [insight, setInsight] = useState<PriceInsight | null>(null);
  const [activeImg, setActiveImg] = useState(0);
  const [loading, setLoading] = useState(true);

  // Modals
  const [exchangeOpen, setExchangeOpen] = useState(false);
  const [myListings, setMyListings] = useState<Listing[]>([]);
  const [offeredId, setOfferedId] = useState('');
  const [exchangeMsg, setExchangeMsg] = useState('');

  const [rentalOpen, setRentalOpen] = useState(false);
  const [rentalDuration, setRentalDuration] = useState('1 week');
  const [rentalMsg, setRentalMsg] = useState('');

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0]);
  const [reportDetails, setReportDetails] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setActiveImg(0);
    api
      .getListingById(id)
      .then(async (data) => {
        setListing(data);
        if (data) {
          if (session) {
            void api.recordRecentlyViewed(session.userId, data.id);
          }
          const [rel, pi] = await Promise.all([
            api.getListings({ category: data.category }),
            api.getPriceInsight(data.category, data.id, data.condition),
          ]);
          setRelated(rel.filter((r) => r.id !== data.id).slice(0, 4));
          setInsight(pi);
        }
      })
      .finally(() => setLoading(false));
  }, [id, session]);

  const isOwner = Boolean(session && listing && session.userId === listing.seller_id);
  const isFav = Boolean(listing && favouriteIds.has(listing.id));

  const handleContactSeller = async () => {
    if (!session) {
      toast.error('Please sign in to message the seller.');
      navigate('/login');
      return;
    }
    if (!listing) return;
    try {
      const convId = await api.startOrGetConversation(session.userId, listing.seller_id, listing.id);
      navigate(`/messages?conversation=${convId}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not open conversation.');
    }
  };

  const openExchangeModal = async () => {
    if (!session) {
      toast.error('Please sign in to send an exchange offer.');
      navigate('/login');
      return;
    }
    const mine = await api.getListings({ sellerId: session.userId });
    setMyListings(mine.filter((l) => l.status === 'active'));
    setOfferedId(mine[0]?.id || '');
    setExchangeOpen(true);
  };

  const submitExchange = async () => {
    if (!session || !listing || !offeredId) {
      return toast.error('Select one of your active listings to offer.');
    }
    try {
      await api.createExchangeOffer(session.userId, listing.id, offeredId, exchangeMsg);
      setExchangeOpen(false);
      setExchangeMsg('');
      toast.success('Exchange offer sent!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to send exchange offer.');
    }
  };

  const submitRental = async () => {
    if (!session || !listing) return;
    try {
      await api.createRentalRequest(session.userId, listing.id, rentalDuration, rentalMsg);
      setRentalOpen(false);
      setRentalMsg('');
      toast.success('Borrow/rental request sent to owner!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to send request.');
    }
  };

  const submitReport = async () => {
    if (!session || !listing) {
      toast.error('Please sign in to report a listing.');
      return;
    }
    try {
      await api.createReport(session.userId, listing.id, reportReason, reportDetails);
      setReportOpen(false);
      setReportDetails('');
      toast.success('Report submitted for moderator review.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not submit report.');
    }
  };

  if (loading) {
    return (
      <div className="container-page py-16 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-border border-t-terracotta" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="font-serif text-3xl font-semibold text-ink">Listing not found</h1>
        <p className="mt-2 text-sm text-ink-muted">It may have been removed or sold.</p>
        <Link to="/explore" className="btn-primary mt-6">
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const discount =
    listing.listing_type === 'sale'
      ? getDiscountPercent(listing.price, listing.original_price)
      : null;

  return (
    <div className="container-page py-8">
      <Link
        to="/explore"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Explore
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-border bg-sand shadow-soft">
            {listing.images[activeImg]?.image_url ? (
              <img
                src={listing.images[activeImg].image_url}
                alt={listing.title}
                className="aspect-[4/3] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center text-ink-subtle">
                <Package className="h-14 w-14" />
              </div>
            )}
          </div>
          {listing.images.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
              {listing.images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImg(i)}
                  className={cn(
                    'h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition-all',
                    i === activeImg ? 'border-terracotta' : 'border-border opacity-75 hover:opacity-100'
                  )}
                >
                  <img src={img.image_url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Description */}
          <div className="mt-8 rounded-3xl border border-border bg-surface p-6">
            <h2 className="font-serif text-xl font-semibold text-ink">About this item</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-muted">
              {listing.description}
            </p>

            {/* Book-specific metadata */}
            {(listing.author || listing.edition || listing.isbn || listing.subject) && (
              <div className="mt-6 rounded-2xl border border-border bg-sand/50 p-4">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-plum">
                  <BookOpen className="h-3.5 w-3.5" /> BookMatch Details
                </div>
                <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                  {listing.author && (
                    <div>
                      <dt className="text-xs text-ink-muted">Author</dt>
                      <dd className="font-medium text-ink">{listing.author}</dd>
                    </div>
                  )}
                  {listing.subject && (
                    <div>
                      <dt className="text-xs text-ink-muted">Subject</dt>
                      <dd className="font-medium text-ink">{listing.subject}</dd>
                    </div>
                  )}
                  {listing.edition && (
                    <div>
                      <dt className="text-xs text-ink-muted">Edition</dt>
                      <dd className="font-medium text-ink">{listing.edition}</dd>
                    </div>
                  )}
                  {listing.isbn && (
                    <div>
                      <dt className="text-xs text-ink-muted">ISBN</dt>
                      <dd className="font-mono text-xs text-ink">{listing.isbn}</dd>
                    </div>
                  )}
                </dl>
              </div>
            )}

            {listing.exchange_preference && (
              <div className="mt-5 rounded-2xl bg-plum-light/70 p-4 text-sm text-plum">
                <strong className="block text-xs uppercase tracking-wider">Open to exchange for:</strong>
                <p className="mt-1">{listing.exchange_preference}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Details Column */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-3xl border border-border bg-surface p-6 shadow-soft">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="plum">{getListingTypeLabel(listing.listing_type)}</Badge>
              <Badge variant="default">{listing.category}</Badge>
              <Badge variant={listing.status === 'active' ? 'sage' : 'marigold'}>
                {listing.status === 'active' ? 'Available' : listing.status}
              </Badge>
              {listing.is_semester_clearance && (
                <Badge variant="terracotta">Semester Clearance</Badge>
              )}
            </div>

            <h1 className="mt-4 font-serif text-2xl font-semibold leading-snug text-ink sm:text-3xl">
              {listing.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-bold text-ink">{formatListingPrice(listing)}</span>
              {listing.original_price &&
                listing.listing_type === 'sale' &&
                listing.original_price > listing.price && (
                  <>
                    <span className="text-base text-ink-subtle line-through">
                      {formatINR(listing.original_price)}
                    </span>
                    {discount && <Badge variant="terracotta">Save {discount}%</Badge>}
                  </>
                )}
            </div>

            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-y border-border py-3 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1">
                Condition: <strong className="text-ink">{listing.condition}</strong>
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> {timeAgo(listing.created_at)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" /> {listing.views_count} views
              </span>
            </div>

            {/* Primary Actions */}
            <div className="mt-5 space-y-2.5">
              {isOwner ? (
                <Link to={`/edit/${listing.id}`} className="btn-plum w-full py-3">
                  Edit My Listing
                </Link>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleContactSeller}
                    className="btn-primary w-full py-3"
                  >
                    <MessageCircle className="h-4 w-4" /> Contact Seller
                  </button>

                  {listing.listing_type === 'rental' && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!session) {
                          toast.error('Please sign in to request a rental.');
                          navigate('/login');
                          return;
                        }
                        setRentalOpen(true);
                      }}
                      className="btn-plum w-full py-2.5"
                    >
                      <Clock className="h-4 w-4" /> Request to Borrow / Rent
                    </button>
                  )}

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={openExchangeModal}
                      className="btn-secondary"
                    >
                      <RefreshCw className="h-4 w-4" /> Exchange Offer
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleFavourite(listing.id)}
                      className={cn('btn-secondary', isFav && 'border-terracotta text-terracotta-dark bg-terracotta-light/40')}
                    >
                      <Heart className={cn('h-4 w-4', isFav && 'fill-current')} />
                      {isFav ? 'Saved' : 'Save Item'}
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Report button */}
            {!isOwner && (
              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="mt-4 inline-flex items-center gap-1.5 text-xs text-ink-subtle hover:text-terracotta-dark"
              >
                <Flag className="h-3.5 w-3.5" /> Report this listing
              </button>
            )}
          </div>

          {/* Price Insight Card */}
          {insight && (
            <div className="rounded-3xl border border-border bg-sage-light/45 p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sage-dark">
                <TrendingUp className="h-4 w-4" /> Campus Price Insight (Estimate)
              </div>
              <p className="mt-2 text-sm text-ink">
                Similar {listing.category.toLowerCase()} typically sell around{' '}
                <strong>{formatINR(insight.medianPrice)}</strong> (avg {formatINR(insight.averagePrice)}).
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Range: {formatINR(insight.minPrice)} – {formatINR(insight.maxPrice)} · Based on{' '}
                {insight.comparableCount} campus listings.
              </p>
            </div>
          )}

          {/* Seller Card */}
          {listing.seller && (
            <div className="rounded-3xl border border-border bg-surface p-5 shadow-soft">
              <p className="label-text mb-3">Sold by</p>
              <Link
                to={`/profile/${listing.seller.id}`}
                className="flex items-center gap-3.5 group"
              >
                <Avatar
                  src={listing.seller.avatar_url}
                  name={listing.seller.full_name}
                  size="lg"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate font-semibold text-ink group-hover:text-terracotta-dark">
                      {listing.seller.full_name}
                    </span>
                    {listing.seller.college_verified && (
                      <BadgeCheck className="h-4 w-4 shrink-0 text-sage-dark" />
                    )}
                  </div>
                  <p className="text-xs text-ink-muted">
                    {listing.seller.department} · {listing.seller.academic_year}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-subtle">
                    Member since {formatDate(listing.seller.created_at, 'MMM yyyy')}
                  </p>
                </div>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Related Listings */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-serif text-2xl font-semibold text-ink">
            More in {listing.category}
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      )}

      {/* Exchange Offer Modal */}
      <Modal
        open={exchangeOpen}
        onClose={() => setExchangeOpen(false)}
        title="Send an Exchange Offer"
        description={`Propose swapping one of your listings for "${listing.title}".`}
      >
        {myListings.length === 0 ? (
          <div className="py-4 text-center text-sm text-ink-muted">
            <p>You don’t have any active listings to offer yet.</p>
            <Link to="/sell" className="btn-primary mt-4">
              Create a listing first
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="label-text">Choose your item to offer</label>
              <select
                value={offeredId}
                onChange={(e) => setOfferedId(e.target.value)}
                className="input-field"
              >
                {myListings.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title} ({formatListingPrice(l)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Message (optional)</label>
              <textarea
                rows={3}
                value={exchangeMsg}
                onChange={(e) => setExchangeMsg(e.target.value)}
                placeholder="Add details about condition or where to meet on campus..."
                className="input-field"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setExchangeOpen(false)} className="btn-secondary">
                Cancel
              </button>
              <button type="button" onClick={submitExchange} className="btn-primary">
                Send Offer
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Rental Request Modal */}
      <Modal
        open={rentalOpen}
        onClose={() => setRentalOpen(false)}
        title="Request to Borrow / Rent"
        description={`Coordinate manually with the owner after approval.`}
      >
        <div className="space-y-4">
          <div>
            <label className="label-text">Requested Duration</label>
            <input
              value={rentalDuration}
              onChange={(e) => setRentalDuration(e.target.value)}
              placeholder="e.g. 1 week (Mid-sem exams)"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Note to owner</label>
            <textarea
              rows={3}
              value={rentalMsg}
              onChange={(e) => setRentalMsg(e.target.value)}
              placeholder="Share when you need it and where you can pick it up..."
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setRentalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="button" onClick={submitRental} className="btn-primary">
              Send Request
            </button>
          </div>
        </div>
      </Modal>

      {/* Report Modal */}
      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Report Listing"
        description="Help keep CampusSwap safe and trustworthy for everyone."
      >
        <div className="space-y-4">
          <div>
            <label className="label-text">Reason</label>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="input-field"
            >
              {REPORT_REASONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Additional Details (optional)</label>
            <textarea
              rows={3}
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Tell our moderators what looks wrong..."
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReportOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="button" onClick={submitReport} className="btn-plum">
              Submit Report
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
