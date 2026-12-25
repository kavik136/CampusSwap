import { ChangeEvent, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, ImagePlus, TrendingUp, X } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { CATEGORIES, CONDITIONS, DEPARTMENTS, LISTING_TYPES } from '../lib/config';
import { ListingCategory, ListingCondition, ListingType, PriceInsight } from '../types';
import { formatINR } from '../utils/format';
import { Modal } from '../components/common/Modal';
import { Badge } from '../components/common/Badge';

const listingSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(120),
  description: z.string().min(10, 'Description should be at least 10 characters').max(2000),
  category: z.string().min(1),
  listing_type: z.enum(['sale', 'exchange', 'free', 'rental']),
  price: z.coerce.number().min(0, 'Price cannot be negative'),
  original_price: z.coerce.number().min(0).optional().or(z.literal('')),
  condition: z.string().min(1),
  department: z.string().optional(),
  author: z.string().optional(),
  edition: z.string().optional(),
  isbn: z.string().optional(),
  subject: z.string().optional(),
  exchange_preference: z.string().optional(),
  rental_duration: z.string().optional(),
  is_semester_clearance: z.boolean().optional(),
});

type ListingFormValues = z.infer<typeof listingSchema>;

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export function CreateListingPage() {
  const { id } = useParams<{ id?: string }>();
  const isEditing = Boolean(id);
  const { session } = useAuth();
  const navigate = useNavigate();

  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [priceInsight, setPriceInsight] = useState<PriceInsight | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<ListingFormValues>({
    resolver: zodResolver(listingSchema),
    defaultValues: {
      category: 'Books',
      listing_type: 'sale',
      price: 0,
      condition: 'Good',
      department: session?.profile.department || DEPARTMENTS[0],
      rental_duration: 'week',
      is_semester_clearance: false,
    },
  });

  const watchedCategory = watch('category') as ListingCategory;
  const watchedType = watch('listing_type') as ListingType;
  const watchedValues = watch();

  useEffect(() => {
    if (!id) return;
    api.getListingById(id).then((existing) => {
      if (!existing) {
        toast.error('Listing not found');
        navigate('/my-listings');
        return;
      }
      if (session && existing.seller_id !== session.userId && session.profile.role !== 'admin') {
        toast.error('You can only edit your own listings.');
        navigate('/explore');
        return;
      }
      reset({
        title: existing.title,
        description: existing.description,
        category: existing.category,
        listing_type: existing.listing_type,
        price: existing.price,
        original_price: existing.original_price ?? '',
        condition: existing.condition,
        department: existing.department || '',
        author: existing.author || '',
        edition: existing.edition || '',
        isbn: existing.isbn || '',
        subject: existing.subject || '',
        exchange_preference: existing.exchange_preference || '',
        rental_duration: existing.rental_duration || 'week',
        is_semester_clearance: existing.is_semester_clearance,
      });
      setImages(existing.images.map((i) => i.image_url));
    });
  }, [id, navigate, reset, session]);

  useEffect(() => {
    api.getPriceInsight(watchedCategory, id).then(setPriceInsight);
  }, [watchedCategory, id]);

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !session) return;
    if (images.length + files.length > 5) {
      toast.error('You can upload up to 5 images per listing.');
      return;
    }
    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of files) {
        if (!ALLOWED_TYPES.includes(file.type)) {
          toast.error(`${file.name}: Only JPG, PNG, and WebP images are allowed.`);
          continue;
        }
        if (file.size > MAX_SIZE_BYTES) {
          toast.error(`${file.name}: Image must be under 5 MB.`);
          continue;
        }
        const url = await api.uploadListingImage(session.userId, file);
        uploaded.push(url);
      }
      setImages((prev) => [...prev, ...uploaded]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const onSubmit = async (values: ListingFormValues) => {
    if (!session) return;
    setSubmitting(true);
    try {
      const fallbackImg =
        values.category === 'Books'
          ? ['/images/editorial-books.jpg']
          : values.category === 'Cycles'
            ? ['/images/editorial-cycle.jpg']
            : ['/images/editorial-desk.jpg'];

      const payload = {
        title: values.title,
        description: values.description,
        category: values.category as ListingCategory,
        listing_type: values.listing_type,
        price: values.listing_type === 'free' ? 0 : values.price,
        original_price: values.original_price ? Number(values.original_price) : null,
        condition: values.condition as ListingCondition,
        department: values.department,
        author: values.author,
        edition: values.edition,
        isbn: values.isbn,
        subject: values.subject,
        exchange_preference: values.exchange_preference,
        rental_duration: values.rental_duration,
        is_semester_clearance: values.is_semester_clearance,
        imageUrls: images.length > 0 ? images : fallbackImg,
      };

      if (isEditing && id) {
        await api.updateListing(id, session.userId, payload);
        toast.success('Listing updated!');
        navigate(`/listing/${id}`);
      } else {
        const created = await api.createListing(session.userId, payload);
        toast.success('Listing published to campus!');
        navigate(`/listing/${created.id}`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save listing.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-page max-w-3xl py-10">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta-dark">
          {isEditing ? 'Edit Listing' : 'Sell, Swap or Gift'}
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ink sm:text-4xl">
          {isEditing ? 'Update your listing' : 'Create a new listing'}
        </h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 rounded-3xl border border-border bg-surface p-6 shadow-soft sm:p-8">
        {/* Photos */}
        <div>
          <label className="label-text">Product Photos (up to 5 · JPG, PNG, WebP · max 5MB)</label>
          <div className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-5">
            {images.map((url, idx) => (
              <div key={idx} className="group relative aspect-square overflow-hidden rounded-2xl border border-border bg-sand">
                <img src={url} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                  className="absolute right-1.5 top-1.5 rounded-full bg-ink/70 p-1 text-white opacity-90 hover:bg-terracotta"
                  aria-label="Remove image"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            {images.length < 5 && (
              <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-ivory/70 text-xs font-medium text-ink-muted transition-colors hover:border-terracotta hover:text-terracotta-dark">
                <ImagePlus className="mb-1 h-5 w-5" />
                <span>{uploading ? 'Adding...' : 'Add photo'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>
          <p className="mt-2 text-xs text-ink-subtle">
            If no photo is uploaded, a clean category editorial image will be used automatically.
          </p>
        </div>

        {/* Title */}
        <div>
          <label htmlFor="title" className="label-text">Product Name *</label>
          <input
            id="title"
            className="input-field"
            placeholder="e.g. Casio fx-991EX Scientific Calculator"
            {...register('title')}
          />
          {errors.title && <p className="mt-1 text-xs text-terracotta-dark">{errors.title.message}</p>}
        </div>

        {/* Category / Type / Condition */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="category" className="label-text">Category *</label>
            <select id="category" className="input-field" {...register('category')}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="listing_type" className="label-text">Listing Type *</label>
            <select id="listing_type" className="input-field" {...register('listing_type')}>
              {LISTING_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="condition" className="label-text">Condition *</label>
            <select id="condition" className="input-field" {...register('condition')}>
              {CONDITIONS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Pricing */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="price" className="label-text">
              {watchedType === 'free'
                ? 'Price (Free)'
                : watchedType === 'rental'
                  ? 'Rental Price (₹) *'
                  : watchedType === 'exchange'
                    ? 'Estimated Value (₹)'
                    : 'Selling Price (₹) *'}
            </label>
            <input
              id="price"
              type="number"
              min={0}
              disabled={watchedType === 'free'}
              className="input-field disabled:bg-sand/60"
              {...register('price')}
            />
            {errors.price && <p className="mt-1 text-xs text-terracotta-dark">{errors.price.message}</p>}
          </div>
          <div>
            <label htmlFor="original_price" className="label-text">Original MRP (₹, optional)</label>
            <input
              id="original_price"
              type="number"
              min={0}
              placeholder="Helps show savings"
              className="input-field"
              {...register('original_price')}
            />
          </div>
        </div>

        {priceInsight && watchedType === 'sale' && (
          <div className="flex items-start gap-2.5 rounded-2xl bg-sage-light/50 px-4 py-3 text-xs text-ink">
            <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-sage-dark" />
            <span>
              <strong>Price Insight (estimate):</strong> Similar {watchedCategory.toLowerCase()} listings on campus average{' '}
              <strong>{formatINR(priceInsight.averagePrice)}</strong> (median {formatINR(priceInsight.medianPrice)}).
            </span>
          </div>
        )}

        {/* BookMatch Optional Fields */}
        {watchedCategory === 'Books' && (
          <div className="rounded-2xl border border-border bg-sand/45 p-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-plum">
              BookMatch Details (Optional)
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input className="input-field" placeholder="Author" {...register('author')} />
              <input className="input-field" placeholder="Subject (e.g. Data Structures)" {...register('subject')} />
              <input className="input-field" placeholder="Edition (e.g. 3rd Edition)" {...register('edition')} />
              <input className="input-field" placeholder="ISBN (optional)" {...register('isbn')} />
            </div>
          </div>
        )}

        {/* Rental duration */}
        {watchedType === 'rental' && (
          <div>
            <label htmlFor="rental_duration" className="label-text">Rental Duration Unit</label>
            <select id="rental_duration" className="input-field" {...register('rental_duration')}>
              <option value="day">Per Day</option>
              <option value="week">Per Week</option>
              <option value="month">Per Month</option>
              <option value="semester">Per Semester</option>
            </select>
          </div>
        )}

        {/* Exchange preference */}
        {watchedType === 'exchange' && (
          <div>
            <label htmlFor="exchange_preference" className="label-text">What would you like to exchange for?</label>
            <input
              id="exchange_preference"
              className="input-field"
              placeholder="e.g. Fiction books, desk lamp, badminton racket..."
              {...register('exchange_preference')}
            />
          </div>
        )}

        {/* Description */}
        <div>
          <label htmlFor="description" className="label-text">Description *</label>
          <textarea
            id="description"
            rows={4}
            className="input-field"
            placeholder="Share condition details, included accessories, and preferred campus pickup spot..."
            {...register('description')}
          />
          {errors.description && <p className="mt-1 text-xs text-terracotta-dark">{errors.description.message}</p>}
        </div>

        {/* Semester Clearance toggle */}
        <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-border bg-ivory/70 px-4 py-3 text-sm">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-border accent-terracotta"
            {...register('is_semester_clearance')}
          />
          <span>
            <strong className="text-ink">Add to Semester Clearance</strong>{' '}
            <span className="text-ink-muted">— moving out or finishing a semester?</span>
          </span>
        </label>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="btn-secondary"
          >
            <Eye className="h-4 w-4" /> Preview Listing
          </button>
          <button type="submit" disabled={submitting} className="btn-primary px-7">
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Publish Listing'}
          </button>
        </div>
      </form>

      {/* Preview Modal */}
      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Listing Preview"
        description="Here’s how your listing will appear to fellow students."
      >
        <div className="overflow-hidden rounded-2xl border border-border bg-ivory">
          <img
            src={
              images[0] ||
              (watchedCategory === 'Books'
                ? '/images/editorial-books.jpg'
                : watchedCategory === 'Cycles'
                  ? '/images/editorial-cycle.jpg'
                  : '/images/editorial-desk.jpg')
            }
            alt="Preview"
            className="aspect-[4/3] w-full object-cover"
          />
          <div className="p-5">
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="plum">{watchedType}</Badge>
              <Badge variant="default">{watchedCategory}</Badge>
              <Badge variant="sage">{watchedValues.condition}</Badge>
            </div>
            <h3 className="mt-3 font-serif text-xl font-semibold text-ink">
              {watchedValues.title || 'Untitled item'}
            </h3>
            <p className="mt-1 text-2xl font-bold text-ink">
              {watchedType === 'free' ? 'Free' : formatINR(Number(watchedValues.price) || 0)}
            </p>
            <p className="mt-3 text-sm text-ink-muted whitespace-pre-line">
              {watchedValues.description || 'Your description will appear here.'}
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
