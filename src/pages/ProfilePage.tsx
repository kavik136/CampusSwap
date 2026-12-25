import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BadgeCheck, Calendar, Edit3, Star } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ACADEMIC_YEARS, DEPARTMENTS } from '../lib/config';
import { AcademicYear, Listing, Profile, Review } from '../types';
import { formatDate } from '../utils/format';
import { Avatar } from '../components/common/Avatar';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { ProductCard } from '../components/marketplace/ProductCard';

export function ProfilePage() {
  const { id } = useParams<{ id?: string }>();
  const { session, refreshSession } = useAuth();
  const targetId = id || session?.userId;

  const [profile, setProfile] = useState<Profile | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<Listing[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDept, setEditDept] = useState('');
  const [editYear, setEditYear] = useState<AcademicYear>('1st Year');
  const [editBio, setEditBio] = useState('');

  const [reviewOpen, setReviewOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const isOwn = Boolean(session && targetId === session.userId);

  const loadData = async () => {
    if (!targetId) return;
    setLoading(true);
    try {
      const [prof, userListings, userReviews] = await Promise.all([
        api.getProfile(targetId),
        api.getListings({ sellerId: targetId, includeInactive: true }),
        api.getReviewsForUser(targetId),
      ]);
      setProfile(prof);
      setListings(userListings);
      setReviews(userReviews);
      if (isOwn && session) {
        const rv = await api.getRecentlyViewed(session.userId);
        setRecentlyViewed(rv);
      }
      if (prof) {
        setEditName(prof.full_name);
        setEditDept(prof.department);
        setEditYear(prof.academic_year);
        setEditBio(prof.bio || '');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, [targetId, isOwn]);

  const handleSaveProfile = async () => {
    if (!session) return;
    try {
      const updated = await api.updateProfile(session.userId, {
        full_name: editName.trim(),
        department: editDept,
        academic_year: editYear,
        bio: editBio.trim(),
      });
      setProfile(updated);
      await refreshSession();
      setEditOpen(false);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleSubmitReview = async () => {
    if (!session || !targetId) return;
    try {
      await api.createReview(session.userId, targetId, rating, comment);
      setReviewOpen(false);
      setComment('');
      toast.success('Review submitted!');
      void loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not post review.');
    }
  };

  if (loading) {
    return (
      <div className="container-page py-16 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-border border-t-terracotta" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="font-serif text-3xl font-semibold text-ink">Student profile not found</h1>
        <Link to="/explore" className="btn-primary mt-6">Back to Marketplace</Link>
      </div>
    );
  }

  const activeListings = listings.filter((l) => l.status === 'active' || l.status === 'reserved');
  const soldListings = listings.filter((l) => l.status === 'sold');
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  return (
    <div className="container-page py-10">
      {/* Header Card */}
      <div className="rounded-3xl border border-border bg-surface p-6 shadow-soft sm:p-8">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-5">
            <Avatar src={profile.avatar_url} name={profile.full_name} size="xl" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
                  {profile.full_name}
                </h1>
                {profile.college_verified ? (
                  <Badge variant="sage">
                    <BadgeCheck className="h-3.5 w-3.5" /> Verified Student
                  </Badge>
                ) : (
                  <Badge variant="outline">Email unverified</Badge>
                )}
              </div>
              <p className="mt-1 text-sm text-ink-muted">
                {profile.department} · {profile.academic_year}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-ink-subtle">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" /> Member since {formatDate(profile.created_at, 'MMM yyyy')}
                </span>
                {avgRating && (
                  <span className="inline-flex items-center gap-1 font-semibold text-ink">
                    <Star className="h-3.5 w-3.5 fill-marigold text-marigold" /> {avgRating} ({reviews.length} reviews)
                  </span>
                )}
              </div>
            </div>
          </div>

          {isOwn ? (
            <button type="button" onClick={() => setEditOpen(true)} className="btn-secondary">
              <Edit3 className="h-4 w-4" /> Edit Profile
            </button>
          ) : session ? (
            <button type="button" onClick={() => setReviewOpen(true)} className="btn-secondary">
              <Star className="h-4 w-4" /> Leave a Review
            </button>
          ) : null}
        </div>

        {profile.bio && (
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-ink-muted">{profile.bio}</p>
        )}
      </div>

      {/* Active Listings */}
      <section className="mt-10">
        <h2 className="mb-5 font-serif text-2xl font-semibold text-ink">
          Active Listings ({activeListings.length})
        </h2>
        {activeListings.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border-strong bg-surface/60 p-8 text-center text-sm text-ink-muted">
            No active listings right now.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {activeListings.map((l) => (
              <ProductCard key={l.id} listing={l} />
            ))}
          </div>
        )}
      </section>

      {/* Sold Listings */}
      {soldListings.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-5 font-serif text-2xl font-semibold text-ink">
            Sold Items ({soldListings.length})
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {soldListings.map((l) => (
              <ProductCard key={l.id} listing={l} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed (own profile only) */}
      {isOwn && recentlyViewed.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-5 font-serif text-2xl font-semibold text-ink">Recently Viewed</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recentlyViewed.slice(0, 4).map((l) => (
              <ProductCard key={l.id} listing={l} />
            ))}
          </div>
        </section>
      )}

      {/* Reviews */}
      <section className="mt-10">
        <h2 className="mb-5 font-serif text-2xl font-semibold text-ink">
          Community Reviews ({reviews.length})
        </h2>
        {reviews.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border-strong bg-surface/60 p-8 text-center text-sm text-ink-muted">
            No reviews yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {reviews.map((r) => (
              <div key={r.id} className="card-editorial p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar src={r.reviewer?.avatar_url} name={r.reviewer?.full_name || 'Student'} size="sm" />
                    <div>
                      <p className="text-sm font-semibold text-ink">{r.reviewer?.full_name || 'Campus Student'}</p>
                      <p className="text-xs text-ink-subtle">{formatDate(r.created_at)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 text-marigold">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="mt-3 text-sm text-ink-muted">{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Edit Profile Modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Profile">
        <div className="space-y-4">
          <div>
            <label className="label-text">Full Name</label>
            <input value={editName} onChange={(e) => setEditName(e.target.value)} className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Department</label>
              <select value={editDept} onChange={(e) => setEditDept(e.target.value)} className="input-field">
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Academic Year</label>
              <select value={editYear} onChange={(e) => setEditYear(e.target.value as AcademicYear)} className="input-field">
                {ACADEMIC_YEARS.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="label-text">Bio</label>
            <textarea rows={3} value={editBio} onChange={(e) => setEditBio(e.target.value)} className="input-field" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditOpen(false)} className="btn-secondary">Cancel</button>
            <button type="button" onClick={handleSaveProfile} className="btn-primary">Save Changes</button>
          </div>
        </div>
      </Modal>

      {/* Review Modal */}
      <Modal open={reviewOpen} onClose={() => setReviewOpen(false)} title={`Review ${profile.full_name}`}>
        <div className="space-y-4">
          <div>
            <label className="label-text">Rating</label>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1"
                  aria-label={`Rate ${star} stars`}
                >
                  <Star className={`h-6 w-6 ${star <= rating ? 'fill-marigold text-marigold' : 'text-border-strong'}`} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label-text">Comment</label>
            <textarea rows={3} value={comment} onChange={(e) => setComment(e.target.value)} className="input-field" placeholder="How was your campus handoff?" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReviewOpen(false)} className="btn-secondary">Cancel</button>
            <button type="button" onClick={handleSubmitReview} className="btn-primary">Post Review</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
