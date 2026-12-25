export type ListingCategory =
  | 'Books'
  | 'Electronics'
  | 'Calculators'
  | 'Stationery'
  | 'Cycles'
  | 'Hostel Essentials'
  | 'Furniture'
  | 'Clothing'
  | 'Sports Equipment'
  | 'Other';

export type ListingType = 'sale' | 'exchange' | 'free' | 'rental';

export type ListingCondition = 'New' | 'Like New' | 'Good' | 'Fair' | 'Well Used';

export type ListingStatus = 'active' | 'reserved' | 'sold' | 'inactive' | 'removed';

export type AcademicYear =
  | '1st Year'
  | '2nd Year'
  | '3rd Year'
  | '4th Year'
  | 'Postgraduate'
  | 'PhD'
  | 'Staff';

export type UserRole = 'student' | 'admin';

export interface Profile {
  id: string;
  full_name: string;
  department: string;
  academic_year: AcademicYear;
  bio: string;
  avatar_url?: string | null;
  college_verified: boolean;
  role: UserRole;
  is_suspended: boolean;
  created_at: string;
  updated_at: string;
  is_demo?: boolean;
}

export interface ListingImage {
  id: string;
  listing_id: string;
  image_url: string;
  display_order: number;
}

export interface Listing {
  id: string;
  seller_id: string;
  title: string;
  description: string;
  category: ListingCategory;
  listing_type: ListingType;
  price: number;
  original_price?: number | null;
  condition: ListingCondition;
  status: ListingStatus;
  department?: string | null;
  author?: string | null;
  edition?: string | null;
  isbn?: string | null;
  subject?: string | null;
  exchange_preference?: string | null;
  rental_duration?: string | null;
  is_semester_clearance: boolean;
  views_count: number;
  created_at: string;
  updated_at: string;
  images: ListingImage[];
  seller?: Profile;
  is_demo?: boolean;
}

export interface Favourite {
  id: string;
  user_id: string;
  listing_id: string;
  created_at: string;
}

export interface Conversation {
  id: string;
  listing_id?: string | null;
  created_at: string;
  updated_at: string;
  listing?: Pick<Listing, 'id' | 'title' | 'price' | 'listing_type' | 'status' | 'images'>;
  participants: Profile[];
  last_message?: Message | null;
  unread_count: number;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: string;
}

export type NotificationType =
  | 'message'
  | 'favourite'
  | 'exchange_offer'
  | 'rental_request'
  | 'report'
  | 'listing_sold'
  | 'system';

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string;
  link?: string | null;
  is_read: boolean;
  created_at: string;
}

export interface Review {
  id: string;
  reviewer_id: string;
  reviewed_user_id: string;
  listing_id?: string | null;
  rating: number;
  comment: string;
  created_at: string;
  reviewer?: Pick<Profile, 'id' | 'full_name' | 'department' | 'avatar_url' | 'college_verified'>;
}

export interface Report {
  id: string;
  reporter_id: string;
  listing_id: string;
  reason: string;
  details?: string;
  status: 'pending' | 'reviewed' | 'dismissed' | 'action_taken';
  created_at: string;
  reporter?: Pick<Profile, 'id' | 'full_name' | 'department'>;
  listing?: Pick<Listing, 'id' | 'title' | 'seller_id' | 'status' | 'category'>;
}

export interface ExchangeOffer {
  id: string;
  target_listing_id: string;
  offered_listing_id: string;
  sender_id: string;
  receiver_id: string;
  message: string;
  status: 'pending' | 'accepted' | 'rejected' | 'withdrawn';
  created_at: string;
  updated_at: string;
  target_listing?: Listing;
  offered_listing?: Listing;
  sender?: Profile;
  receiver?: Profile;
}

export interface RentalRequest {
  id: string;
  listing_id: string;
  requester_id: string;
  owner_id: string;
  requested_duration: string;
  message: string;
  status: 'pending' | 'approved' | 'declined';
  created_at: string;
  updated_at: string;
  listing?: Listing;
  requester?: Profile;
  owner?: Profile;
}

export interface ListingFilters {
  search?: string;
  category?: ListingCategory | 'All';
  listingType?: ListingType | 'all';
  condition?: ListingCondition | 'All';
  minPrice?: number;
  maxPrice?: number;
  sort?: 'newest' | 'price_asc' | 'price_desc';
  clearanceOnly?: boolean;
  sellerId?: string;
  includeInactive?: boolean;
  bookSubject?: string;
  bookEdition?: string;
}

export interface CreateListingInput {
  title: string;
  description: string;
  category: ListingCategory;
  listing_type: ListingType;
  price: number;
  original_price?: number | null;
  condition: ListingCondition;
  status?: ListingStatus;
  department?: string;
  author?: string;
  edition?: string;
  isbn?: string;
  subject?: string;
  exchange_preference?: string;
  rental_duration?: string;
  is_semester_clearance?: boolean;
  imageUrls: string[];
}

export interface AuthSession {
  userId: string;
  email: string;
  emailVerified: boolean;
  profile: Profile;
}

export interface PriceInsight {
  comparableCount: number;
  averagePrice: number;
  medianPrice: number;
  minPrice: number;
  maxPrice: number;
  label: string;
}

export interface AdminStats {
  totalUsers: number;
  totalListings: number;
  activeListings: number;
  soldListings: number;
  pendingReports: number;
  exchangeOffersCount: number;
  categoryBreakdown: { category: string; count: number }[];
}
