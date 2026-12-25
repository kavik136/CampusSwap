import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Edit3, Package, Plus, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ExchangeOffer, Listing, ListingStatus, RentalRequest } from '../types';
import { formatListingPrice, timeAgo } from '../utils/format';
import { Badge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';

type Tab = 'active' | 'reserved' | 'sold' | 'inactive' | 'offers';

export function MyListingsPage() {
  const { session } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState<Tab>((searchParams.get('tab') as Tab) || 'active');
  const [listings, setListings] = useState<Listing[]>([]);
  const [offers, setOffers] = useState<ExchangeOffer[]>([]);
  const [rentals, setRentals] = useState<RentalRequest[]>([]);

  const loadAll = async () => {
    if (!session) return;
    const [l, o, r] = await Promise.all([
      api.getListings({ sellerId: session.userId, includeInactive: true }),
      api.getExchangeOffersForUser(session.userId),
      api.getRentalRequestsForUser(session.userId),
    ]);
    setListings(l);
    setOffers(o);
    setRentals(r);
  };

  useEffect(() => {
    void loadAll();
  }, [session]);

  const changeStatus = async (id: string, status: ListingStatus) => {
    if (!session) return;
    try {
      await api.updateListing(id, session.userId, { status });
      toast.success(`Listing marked as ${status}`);
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!session) return;
    if (!window.confirm('Delete this listing permanently?')) return;
    try {
      await api.deleteListing(id, session.userId);
      toast.success('Listing deleted.');
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleOfferDecision = async (offerId: string, status: 'accepted' | 'rejected') => {
    if (!session) return;
    await api.updateExchangeOfferStatus(offerId, session.userId, status);
    toast.success(`Exchange offer ${status}`);
    await loadAll();
  };

  const handleRentalDecision = async (reqId: string, status: 'approved' | 'declined') => {
    if (!session) return;
    await api.updateRentalRequestStatus(reqId, session.userId, status);
    toast.success(`Rental request ${status}`);
    await loadAll();
  };

  const filtered = listings.filter((l) => l.status === tab);

  const tabs: { id: Tab; label: string }[] = [
    { id: 'active', label: `Active (${listings.filter((l) => l.status === 'active').length})` },
    { id: 'reserved', label: `Reserved (${listings.filter((l) => l.status === 'reserved').length})` },
    { id: 'sold', label: `Sold (${listings.filter((l) => l.status === 'sold').length})` },
    { id: 'inactive', label: `Inactive (${listings.filter((l) => l.status === 'inactive').length})` },
    { id: 'offers', label: `Offers & Rentals (${offers.length + rentals.length})` },
  ];

  return (
    <div className="container-page py-10">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-terracotta-dark">
            Seller Hub
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ink sm:text-4xl">
            My Listings & Offers
          </h1>
        </div>
        <Link to="/sell" className="btn-primary">
          <Plus className="h-4 w-4" /> New Listing
        </Link>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              setSearchParams({ tab: t.id });
            }}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
              tab === t.id
                ? 'bg-plum text-white'
                : 'border border-border bg-surface text-ink-muted hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'offers' ? (
        <div className="space-y-8">
          <section>
            <h2 className="mb-4 font-serif text-xl font-semibold text-ink">Exchange Offers</h2>
            {offers.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border-strong bg-surface/60 p-6 text-sm text-ink-muted">
                No exchange offers yet.
              </p>
            ) : (
              <div className="space-y-3">
                {offers.map((o) => {
                  const isReceiver = o.receiver_id === session?.userId;
                  return (
                    <div key={o.id} className="card-editorial flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={o.status === 'accepted' ? 'sage' : o.status === 'rejected' ? 'terracotta' : 'marigold'}>
                            {o.status}
                          </Badge>
                          <span className="text-xs text-ink-subtle">{timeAgo(o.created_at)}</span>
                        </div>
                        <p className="mt-2 text-sm text-ink">
                          <strong>{isReceiver ? o.sender?.full_name : 'You'}</strong> offered{' '}
                          <span className="font-semibold text-plum">{o.offered_listing?.title}</span> for{' '}
                          <span className="font-semibold">{o.target_listing?.title}</span>
                        </p>
                        {o.message && <p className="mt-1 text-xs text-ink-muted">“{o.message}”</p>}
                      </div>
                      {isReceiver && o.status === 'pending' && (
                        <div className="flex gap-2">
                          <button type="button" onClick={() => handleOfferDecision(o.id, 'accepted')} className="btn-primary py-2">
                            <Check className="h-4 w-4" /> Accept
                          </button>
                          <button type="button" onClick={() => handleOfferDecision(o.id, 'rejected')} className="btn-secondary py-2">
                            <X className="h-4 w-4" /> Decline
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-4 font-serif text-xl font-semibold text-ink">Rental / Borrow Requests</h2>
            {rentals.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border-strong bg-surface/60 p-6 text-sm text-ink-muted">
                No borrow or rental requests yet.
              </p>
            ) : (
              <div className="space-y-3">
                {rentals.map((r) => {
                  const isOwner = r.owner_id === session?.userId;
                  return (
                    <div key={r.id} className="card-editorial flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={r.status === 'approved' ? 'sage' : r.status === 'declined' ? 'terracotta' : 'marigold'}>
                            {r.status}
                          </Badge>
                          <span className="text-xs text-ink-muted">{r.requested_duration}</span>
                        </div>
                        <p className="mt-2 text-sm text-ink">
                          <strong>{isOwner ? r.requester?.full_name : 'You'}</strong> requested{' '}
                          <span className="font-semibold">{r.listing?.title}</span>
                        </p>
                        {r.message && <p className="mt-1 text-xs text-ink-muted">“{r.message}”</p>}
                      </div>
                      {isOwner && r.status === 'pending' && (
                        <div className="flex gap-2">
                          <button type="button" onClick={() => handleRentalDecision(r.id, 'approved')} className="btn-primary py-2">
                            Approve
                          </button>
                          <button type="button" onClick={() => handleRentalDecision(r.id, 'declined')} className="btn-secondary py-2">
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title={`No ${tab} listings`}
          description="Items in this status will appear here."
          action={<Link to="/sell" className="btn-primary">List an Item</Link>}
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((l) => (
            <div
              key={l.id}
              className="card-editorial flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
            >
              <Link to={`/listing/${l.id}`} className="h-24 w-32 shrink-0 overflow-hidden rounded-xl bg-sand">
                {l.images[0] && (
                  <img src={l.images[0].image_url} alt={l.title} className="h-full w-full object-cover" />
                )}
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="default">{l.category}</Badge>
                  <span className="text-xs text-ink-subtle">{timeAgo(l.created_at)}</span>
                </div>
                <Link to={`/listing/${l.id}`} className="mt-1 block truncate font-semibold text-ink hover:text-terracotta-dark">
                  {l.title}
                </Link>
                <p className="text-sm font-bold text-ink">{formatListingPrice(l)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link to={`/edit/${l.id}`} className="btn-secondary py-1.5 px-3 text-xs">
                  <Edit3 className="h-3.5 w-3.5" /> Edit
                </Link>
                {l.status === 'active' && (
                  <>
                    <button type="button" onClick={() => changeStatus(l.id, 'reserved')} className="btn-secondary py-1.5 px-3 text-xs">
                      Reserve
                    </button>
                    <button type="button" onClick={() => changeStatus(l.id, 'sold')} className="btn-primary py-1.5 px-3 text-xs">
                      Mark Sold
                    </button>
                  </>
                )}
                {l.status === 'reserved' && (
                  <>
                    <button type="button" onClick={() => changeStatus(l.id, 'sold')} className="btn-primary py-1.5 px-3 text-xs">
                      Mark Sold
                    </button>
                    <button type="button" onClick={() => changeStatus(l.id, 'active')} className="btn-secondary py-1.5 px-3 text-xs">
                      Reactivate
                    </button>
                  </>
                )}
                {(l.status === 'sold' || l.status === 'inactive') && (
                  <button type="button" onClick={() => changeStatus(l.id, 'active')} className="btn-secondary py-1.5 px-3 text-xs">
                    Reactivate
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(l.id)}
                  className="rounded-full p-2 text-ink-muted hover:bg-terracotta-light/60 hover:text-terracotta-dark"
                  aria-label="Delete listing"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
