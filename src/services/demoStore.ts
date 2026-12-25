import {
  AdminStats,
  AuthSession,
  Conversation,
  CreateListingInput,
  ExchangeOffer,
  Favourite,
  Listing,
  ListingFilters,
  ListingStatus,
  Message,
  Notification,
  PriceInsight,
  Profile,
  RentalRequest,
  Report,
  Review,
} from '../types';
import {
  DEMO_USERS,
  INITIAL_DEMO_CONVERSATIONS,
  INITIAL_DEMO_EXCHANGE_OFFERS,
  INITIAL_DEMO_FAVOURITES,
  INITIAL_DEMO_LISTINGS,
  INITIAL_DEMO_MESSAGES,
  INITIAL_DEMO_NOTIFICATIONS,
  INITIAL_DEMO_RENTAL_REQUESTS,
  INITIAL_DEMO_REPORTS,
  INITIAL_DEMO_REVIEWS,
} from './demoData';
import { APP_CONFIG } from '../lib/config';
import { isValidCollegeEmail } from '../utils/format';

const STORAGE_KEY = 'campusswap_demo_state_v1';

interface DemoConversationRecord {
  id: string;
  listing_id: string | null;
  participant_ids: string[];
  created_at: string;
  updated_at: string;
  unread_by: string[];
}

interface DemoUserRecord {
  id: string;
  email: string;
  password: string;
  emailVerified: boolean;
  profile: Profile;
}

interface DemoState {
  users: DemoUserRecord[];
  listings: Listing[];
  favourites: Favourite[];
  conversations: DemoConversationRecord[];
  messages: Message[];
  notifications: Notification[];
  reviews: Review[];
  reports: Report[];
  exchangeOffers: ExchangeOffer[];
  rentalRequests: RentalRequest[];
  recentlyViewed: Record<string, string[]>;
  activeUserId: string | null;
}

const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

function getInitialState(): DemoState {
  return {
    users: structuredClone(DEMO_USERS),
    listings: structuredClone(INITIAL_DEMO_LISTINGS),
    favourites: structuredClone(INITIAL_DEMO_FAVOURITES),
    conversations: structuredClone(INITIAL_DEMO_CONVERSATIONS),
    messages: structuredClone(INITIAL_DEMO_MESSAGES),
    notifications: structuredClone(INITIAL_DEMO_NOTIFICATIONS),
    reviews: structuredClone(INITIAL_DEMO_REVIEWS),
    reports: structuredClone(INITIAL_DEMO_REPORTS),
    exchangeOffers: structuredClone(INITIAL_DEMO_EXCHANGE_OFFERS),
    rentalRequests: structuredClone(INITIAL_DEMO_RENTAL_REQUESTS),
    recentlyViewed: {
      'demo-user-ananya': ['lst-04', 'lst-05', 'lst-15'],
    },
    activeUserId: 'demo-user-ananya',
  };
}

function loadState(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = getInitialState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw) as DemoState;
  } catch {
    return getInitialState();
  }
}

function saveState(state: DemoState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

function enrichListing(listing: Listing, state: DemoState): Listing {
  const seller = state.users.find((u) => u.id === listing.seller_id)?.profile;
  return { ...listing, seller };
}

function pushNotification(
  state: DemoState,
  userId: string,
  type: Notification['type'],
  title: string,
  body: string,
  link?: string
) {
  state.notifications.unshift({
    id: uid('notif'),
    user_id: userId,
    type,
    title,
    body,
    link: link ?? null,
    is_read: false,
    created_at: new Date().toISOString(),
  });
}

export const demoStore = {
  resetDemo() {
    const initial = getInitialState();
    saveState(initial);
    return initial;
  },

  getSession(): AuthSession | null {
    const state = loadState();
    if (!state.activeUserId) return null;
    const user = state.users.find((u) => u.id === state.activeUserId);
    if (!user || user.profile.is_suspended) return null;
    return {
      userId: user.id,
      email: user.email,
      emailVerified: user.emailVerified,
      profile: user.profile,
    };
  },

  login(email: string, password: string): AuthSession {
    const state = loadState();
    const user = state.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (!user || user.password !== password) {
      throw new Error('Invalid email or password. Try the demo accounts shown below.');
    }
    if (user.profile.is_suspended) {
      throw new Error('This account has been suspended by campus moderation.');
    }
    state.activeUserId = user.id;
    saveState(state);
    return {
      userId: user.id,
      email: user.email,
      emailVerified: user.emailVerified,
      profile: user.profile,
    };
  },

  quickSwitchUser(userId: string): AuthSession {
    const state = loadState();
    const user = state.users.find((u) => u.id === userId);
    if (!user) throw new Error('Demo account not found.');
    if (user.profile.is_suspended) throw new Error('This demo account is currently suspended.');
    state.activeUserId = user.id;
    saveState(state);
    return {
      userId: user.id,
      email: user.email,
      emailVerified: user.emailVerified,
      profile: user.profile,
    };
  },

  signup(payload: {
    fullName: string;
    email: string;
    password: string;
    department: string;
    academicYear: Profile['academic_year'];
  }): AuthSession {
    const state = loadState();
    if (!isValidCollegeEmail(payload.email, APP_CONFIG.allowedEmailDomain)) {
      throw new Error(`Please use your @${APP_CONFIG.allowedEmailDomain} college email address.`);
    }
    const exists = state.users.some(
      (u) => u.email.toLowerCase() === payload.email.trim().toLowerCase()
    );
    if (exists) {
      throw new Error('An account with this college email already exists.');
    }
    const now = new Date().toISOString();
    const id = uid('user');
    const newUser: DemoUserRecord = {
      id,
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
      emailVerified: false, // Never pretend an unverified email is verified
      profile: {
        id,
        full_name: payload.fullName.trim(),
        department: payload.department,
        academic_year: payload.academicYear,
        bio: '',
        avatar_url: null,
        college_verified: false,
        role: 'student',
        is_suspended: false,
        created_at: now,
        updated_at: now,
        is_demo: true,
      },
    };
    state.users.push(newUser);
    state.activeUserId = id;
    pushNotification(
      state,
      id,
      'system',
      `Welcome to ${APP_CONFIG.appName}`,
      `In Demo Mode, you can explore everything right away. In live mode, verify your @${APP_CONFIG.allowedEmailDomain} email to unlock full campus posting.`,
      '/profile'
    );
    saveState(state);
    return {
      userId: newUser.id,
      email: newUser.email,
      emailVerified: newUser.emailVerified,
      profile: newUser.profile,
    };
  },

  logout() {
    const state = loadState();
    state.activeUserId = null;
    saveState(state);
  },

  getListings(filters?: ListingFilters): Listing[] {
    const state = loadState();
    let list = state.listings.map((l) => enrichListing(l, state));

    if (!filters?.includeInactive) {
      list = list.filter((l) => l.status === 'active' || l.status === 'reserved');
    } else {
      list = list.filter((l) => l.status !== 'removed');
    }

    if (filters?.sellerId) {
      list = list.filter((l) => l.seller_id === filters.sellerId);
    }

    if (filters?.category && filters.category !== 'All') {
      list = list.filter((l) => l.category === filters.category);
    }

    if (filters?.listingType && filters.listingType !== 'all') {
      list = list.filter((l) => l.listing_type === filters.listingType);
    }

    if (filters?.condition && filters.condition !== 'All') {
      list = list.filter((l) => l.condition === filters.condition);
    }

    if (filters?.clearanceOnly) {
      list = list.filter((l) => l.is_semester_clearance);
    }

    if (typeof filters?.minPrice === 'number' && !Number.isNaN(filters.minPrice)) {
      list = list.filter((l) => l.price >= (filters.minPrice ?? 0));
    }

    if (typeof filters?.maxPrice === 'number' && !Number.isNaN(filters.maxPrice)) {
      list = list.filter((l) => l.price <= (filters.maxPrice ?? Infinity));
    }

    if (filters?.bookSubject && filters.bookSubject.trim()) {
      const s = filters.bookSubject.trim().toLowerCase();
      list = list.filter((l) => (l.subject || '').toLowerCase().includes(s));
    }

    if (filters?.bookEdition && filters.bookEdition.trim()) {
      const ed = filters.bookEdition.trim().toLowerCase();
      list = list.filter((l) => (l.edition || '').toLowerCase().includes(ed));
    }

    if (filters?.search && filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      list = list.filter((l) => {
        const hay = [
          l.title,
          l.description,
          l.category,
          l.author,
          l.subject,
          l.isbn,
          l.department,
          l.seller?.full_name,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      });
    }

    const sort = filters?.sort || 'newest';
    list.sort((a, b) => {
      if (sort === 'price_asc') return a.price - b.price;
      if (sort === 'price_desc') return b.price - a.price;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    return list;
  },

  getListingById(id: string): Listing | null {
    const state = loadState();
    const found = state.listings.find((l) => l.id === id);
    if (!found) return null;
    found.views_count += 1;
    saveState(state);
    return enrichListing(found, state);
  },

  getPriceInsight(category: Listing['category'], excludeId?: string, condition?: Listing['condition']): PriceInsight | null {
    const state = loadState();
    const comparables = state.listings.filter(
      (l) =>
        l.category === category &&
        l.id !== excludeId &&
        l.listing_type === 'sale' &&
        l.price > 0 &&
        l.status !== 'removed'
    );
    if (comparables.length === 0) return null;
    const prices = comparables.map((c) => c.price).sort((a, b) => a - b);
    const avg = Math.round(prices.reduce((s, p) => s + p, 0) / prices.length);
    const mid = Math.floor(prices.length / 2);
    const median =
      prices.length % 2 === 0 ? Math.round((prices[mid - 1] + prices[mid]) / 2) : prices[mid];
    return {
      comparableCount: comparables.length,
      averagePrice: avg,
      medianPrice: median,
      minPrice: prices[0],
      maxPrice: prices[prices.length - 1],
      label: condition
        ? `Estimated from ${comparables.length} similar ${category.toLowerCase()} listings on campus`
        : `Estimated campus resale range (${comparables.length} listings)`,
    };
  },

  createListing(sellerId: string, input: CreateListingInput): Listing {
    const state = loadState();
    const id = uid('lst');
    const now = new Date().toISOString();
    const newListing: Listing = {
      id,
      seller_id: sellerId,
      title: input.title.trim(),
      description: input.description.trim(),
      category: input.category,
      listing_type: input.listing_type,
      price: input.listing_type === 'free' ? 0 : Number(input.price) || 0,
      original_price: input.original_price ? Number(input.original_price) : null,
      condition: input.condition,
      status: input.status || 'active',
      department: input.department || null,
      author: input.author || null,
      edition: input.edition || null,
      isbn: input.isbn || null,
      subject: input.subject || null,
      exchange_preference: input.exchange_preference || null,
      rental_duration: input.rental_duration || null,
      is_semester_clearance: Boolean(input.is_semester_clearance),
      views_count: 1,
      created_at: now,
      updated_at: now,
      images: input.imageUrls.map((url, idx) => ({
        id: uid('img'),
        listing_id: id,
        image_url: url,
        display_order: idx,
      })),
      is_demo: false,
    };
    state.listings.unshift(newListing);
    saveState(state);
    return enrichListing(newListing, state);
  },

  updateListing(id: string, userId: string, updates: Partial<CreateListingInput> & { status?: ListingStatus }): Listing {
    const state = loadState();
    const user = state.users.find((u) => u.id === userId);
    const idx = state.listings.findIndex((l) => l.id === id);
    if (idx === -1) throw new Error('Listing not found.');
    const existing = state.listings[idx];
    if (existing.seller_id !== userId && user?.profile.role !== 'admin') {
      throw new Error('You do not have permission to edit this listing.');
    }
    const updated: Listing = {
      ...existing,
      title: updates.title !== undefined ? updates.title.trim() : existing.title,
      description: updates.description !== undefined ? updates.description.trim() : existing.description,
      category: updates.category ?? existing.category,
      listing_type: updates.listing_type ?? existing.listing_type,
      price:
        updates.listing_type === 'free'
          ? 0
          : updates.price !== undefined
            ? Number(updates.price)
            : existing.price,
      original_price: updates.original_price !== undefined ? updates.original_price : existing.original_price,
      condition: updates.condition ?? existing.condition,
      status: updates.status ?? existing.status,
      department: updates.department !== undefined ? updates.department : existing.department,
      author: updates.author !== undefined ? updates.author : existing.author,
      edition: updates.edition !== undefined ? updates.edition : existing.edition,
      isbn: updates.isbn !== undefined ? updates.isbn : existing.isbn,
      subject: updates.subject !== undefined ? updates.subject : existing.subject,
      exchange_preference:
        updates.exchange_preference !== undefined ? updates.exchange_preference : existing.exchange_preference,
      rental_duration: updates.rental_duration !== undefined ? updates.rental_duration : existing.rental_duration,
      is_semester_clearance:
        updates.is_semester_clearance !== undefined ? updates.is_semester_clearance : existing.is_semester_clearance,
      images: updates.imageUrls
        ? updates.imageUrls.map((url, order) => ({
            id: uid('img'),
            listing_id: id,
            image_url: url,
            display_order: order,
          }))
        : existing.images,
      updated_at: new Date().toISOString(),
    };
    state.listings[idx] = updated;
    if (updates.status === 'sold' && existing.status !== 'sold') {
      pushNotification(
        state,
        existing.seller_id,
        'listing_sold',
        'Listing marked as sold',
        `"${updated.title}" has been marked as sold.`,
        '/my-listings?tab=sold'
      );
    }
    saveState(state);
    return enrichListing(updated, state);
  },

  deleteListing(id: string, userId: string) {
    const state = loadState();
    const user = state.users.find((u) => u.id === userId);
    const existing = state.listings.find((l) => l.id === id);
    if (!existing) throw new Error('Listing not found.');
    if (existing.seller_id !== userId && user?.profile.role !== 'admin') {
      throw new Error('You do not have permission to delete this listing.');
    }
    state.listings = state.listings.filter((l) => l.id !== id);
    state.favourites = state.favourites.filter((f) => f.listing_id !== id);
    saveState(state);
  },

  getProfile(userId: string): Profile | null {
    const state = loadState();
    return state.users.find((u) => u.id === userId)?.profile ?? null;
  },

  updateProfile(userId: string, updates: Partial<Pick<Profile, 'full_name' | 'department' | 'academic_year' | 'bio' | 'avatar_url'>>): Profile {
    const state = loadState();
    const user = state.users.find((u) => u.id === userId);
    if (!user) throw new Error('Profile not found.');
    user.profile = {
      ...user.profile,
      ...updates,
      role: user.profile.role, // never self-escalate
      is_suspended: user.profile.is_suspended,
      updated_at: new Date().toISOString(),
    };
    saveState(state);
    return user.profile;
  },

  getFavouriteIds(userId: string): string[] {
    const state = loadState();
    return state.favourites.filter((f) => f.user_id === userId).map((f) => f.listing_id);
  },

  getFavouriteListings(userId: string): Listing[] {
    const state = loadState();
    const ids = new Set(state.favourites.filter((f) => f.user_id === userId).map((f) => f.listing_id));
    return state.listings
      .filter((l) => ids.has(l.id) && l.status !== 'removed')
      .map((l) => enrichListing(l, state));
  },

  toggleFavourite(userId: string, listingId: string): boolean {
    const state = loadState();
    const existingIdx = state.favourites.findIndex(
      (f) => f.user_id === userId && f.listing_id === listingId
    );
    if (existingIdx !== -1) {
      state.favourites.splice(existingIdx, 1);
      saveState(state);
      return false;
    }
    state.favourites.unshift({
      id: uid('fav'),
      user_id: userId,
      listing_id: listingId,
      created_at: new Date().toISOString(),
    });
    const listing = state.listings.find((l) => l.id === listingId);
    const actor = state.users.find((u) => u.id === userId)?.profile;
    if (listing && listing.seller_id !== userId) {
      pushNotification(
        state,
        listing.seller_id,
        'favourite',
        'Someone favourited your listing',
        `${actor?.full_name || 'A student'} saved "${listing.title}".`,
        `/listing/${listing.id}`
      );
    }
    saveState(state);
    return true;
  },

  recordRecentlyViewed(userId: string, listingId: string) {
    const state = loadState();
    const current = state.recentlyViewed[userId] || [];
    state.recentlyViewed[userId] = [listingId, ...current.filter((id) => id !== listingId)].slice(0, 8);
    saveState(state);
  },

  getRecentlyViewed(userId: string): Listing[] {
    const state = loadState();
    const ids = state.recentlyViewed[userId] || [];
    return ids
      .map((id) => state.listings.find((l) => l.id === id && l.status !== 'removed'))
      .filter((l): l is Listing => Boolean(l))
      .map((l) => enrichListing(l, state));
  },

  getConversations(userId: string): Conversation[] {
    const state = loadState();
    return state.conversations
      .filter((c) => c.participant_ids.includes(userId))
      .map((c) => {
        const msgs = state.messages
          .filter((m) => m.conversation_id === c.id)
          .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        const listing = c.listing_id ? state.listings.find((l) => l.id === c.listing_id) : undefined;
        return {
          id: c.id,
          listing_id: c.listing_id,
          created_at: c.created_at,
          updated_at: c.updated_at,
          participants: c.participant_ids
            .map((pid) => state.users.find((u) => u.id === pid)?.profile)
            .filter((p): p is Profile => Boolean(p)),
          listing: listing
            ? {
                id: listing.id,
                title: listing.title,
                price: listing.price,
                listing_type: listing.listing_type,
                status: listing.status,
                images: listing.images,
              }
            : undefined,
          last_message: msgs[msgs.length - 1] ?? null,
          unread_count: c.unread_by.includes(userId) ? 1 : 0,
        };
      })
      .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
  },

  getMessages(conversationId: string, userId: string): Message[] {
    const state = loadState();
    const conv = state.conversations.find((c) => c.id === conversationId);
    if (!conv || !conv.participant_ids.includes(userId)) return [];
    // Mark as read
    if (conv.unread_by.includes(userId)) {
      conv.unread_by = conv.unread_by.filter((id) => id !== userId);
      saveState(state);
    }
    return state.messages
      .filter((m) => m.conversation_id === conversationId)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  },

  startOrGetConversation(userId: string, otherUserId: string, listingId?: string): string {
    const state = loadState();
    const existing = state.conversations.find(
      (c) =>
        c.participant_ids.includes(userId) &&
        c.participant_ids.includes(otherUserId) &&
        (listingId ? c.listing_id === listingId : true)
    );
    if (existing) return existing.id;
    const now = new Date().toISOString();
    const id = uid('conv');
    state.conversations.unshift({
      id,
      listing_id: listingId ?? null,
      participant_ids: [userId, otherUserId],
      created_at: now,
      updated_at: now,
      unread_by: [],
    });
    saveState(state);
    return id;
  },

  sendMessage(conversationId: string, senderId: string, body: string): Message {
    const state = loadState();
    const conv = state.conversations.find((c) => c.id === conversationId);
    if (!conv || !conv.participant_ids.includes(senderId)) {
      throw new Error('Conversation not found.');
    }
    const msg: Message = {
      id: uid('msg'),
      conversation_id: conversationId,
      sender_id: senderId,
      body: body.trim(),
      created_at: new Date().toISOString(),
    };
    state.messages.push(msg);
    conv.updated_at = msg.created_at;
    const others = conv.participant_ids.filter((id) => id !== senderId);
    conv.unread_by = Array.from(new Set([...conv.unread_by, ...others]));
    const sender = state.users.find((u) => u.id === senderId)?.profile;
    others.forEach((otherId) => {
      pushNotification(
        state,
        otherId,
        'message',
        `New message from ${sender?.full_name || 'a student'}`,
        msg.body.slice(0, 90),
        `/messages?conversation=${conversationId}`
      );
    });
    saveState(state);
    return msg;
  },

  getNotifications(userId: string): Notification[] {
    const state = loadState();
    return state.notifications
      .filter((n) => n.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  markNotificationRead(userId: string, notifId: string) {
    const state = loadState();
    const n = state.notifications.find((x) => x.id === notifId && x.user_id === userId);
    if (n) {
      n.is_read = true;
      saveState(state);
    }
  },

  markAllNotificationsRead(userId: string) {
    const state = loadState();
    state.notifications.forEach((n) => {
      if (n.user_id === userId) n.is_read = true;
    });
    saveState(state);
  },

  getReviewsForUser(userId: string): Review[] {
    const state = loadState();
    return state.reviews
      .filter((r) => r.reviewed_user_id === userId)
      .map((r) => {
        const rev = state.users.find((u) => u.id === r.reviewer_id)?.profile;
        return {
          ...r,
          reviewer: rev
            ? {
                id: rev.id,
                full_name: rev.full_name,
                department: rev.department,
                avatar_url: rev.avatar_url,
                college_verified: rev.college_verified,
              }
            : undefined,
        };
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  createReview(reviewerId: string, reviewedUserId: string, rating: number, comment: string, listingId?: string): Review {
    const state = loadState();
    if (reviewerId === reviewedUserId) throw new Error('You cannot review yourself.');
    const rev: Review = {
      id: uid('rev'),
      reviewer_id: reviewerId,
      reviewed_user_id: reviewedUserId,
      listing_id: listingId ?? null,
      rating,
      comment: comment.trim(),
      created_at: new Date().toISOString(),
    };
    state.reviews.unshift(rev);
    saveState(state);
    return rev;
  },

  createReport(reporterId: string, listingId: string, reason: string, details: string): Report {
    const state = loadState();
    const report: Report = {
      id: uid('rep'),
      reporter_id: reporterId,
      listing_id: listingId,
      reason,
      details: details.trim(),
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    state.reports.unshift(report);
    const listing = state.listings.find((l) => l.id === listingId);
    if (listing) {
      pushNotification(
        state,
        listing.seller_id,
        'report',
        'Listing flagged for review',
        `Your listing "${listing.title}" was reported and is under moderation review.`,
        `/listing/${listing.id}`
      );
    }
    saveState(state);
    return report;
  },

  createExchangeOffer(senderId: string, targetListingId: string, offeredListingId: string, message: string): ExchangeOffer {
    const state = loadState();
    const target = state.listings.find((l) => l.id === targetListingId);
    const offered = state.listings.find((l) => l.id === offeredListingId);
    if (!target || !offered) throw new Error('Listings not found.');
    if (target.seller_id === senderId) throw new Error('Cannot propose an exchange on your own listing.');
    const now = new Date().toISOString();
    const offer: ExchangeOffer = {
      id: uid('exc'),
      target_listing_id: targetListingId,
      offered_listing_id: offeredListingId,
      sender_id: senderId,
      receiver_id: target.seller_id,
      message: message.trim(),
      status: 'pending',
      created_at: now,
      updated_at: now,
    };
    state.exchangeOffers.unshift(offer);
    const sender = state.users.find((u) => u.id === senderId)?.profile;
    pushNotification(
      state,
      target.seller_id,
      'exchange_offer',
      'New exchange offer',
      `${sender?.full_name || 'A student'} offered "${offered.title}" for "${target.title}".`,
      '/my-listings?tab=offers'
    );
    saveState(state);
    return offer;
  },

  getExchangeOffersForUser(userId: string): ExchangeOffer[] {
    const state = loadState();
    return state.exchangeOffers
      .filter((o) => o.sender_id === userId || o.receiver_id === userId)
      .map((o) => ({
        ...o,
        target_listing: state.listings.find((l) => l.id === o.target_listing_id),
        offered_listing: state.listings.find((l) => l.id === o.offered_listing_id),
        sender: state.users.find((u) => u.id === o.sender_id)?.profile,
        receiver: state.users.find((u) => u.id === o.receiver_id)?.profile,
      }))
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  updateExchangeOfferStatus(offerId: string, userId: string, status: ExchangeOffer['status']) {
    const state = loadState();
    const offer = state.exchangeOffers.find((o) => o.id === offerId);
    if (!offer) throw new Error('Exchange offer not found.');
    if (offer.sender_id !== userId && offer.receiver_id !== userId) {
      throw new Error('Not authorized to update this offer.');
    }
    offer.status = status;
    offer.updated_at = new Date().toISOString();
    const target = state.listings.find((l) => l.id === offer.target_listing_id);
    const notifyUserId = userId === offer.receiver_id ? offer.sender_id : offer.receiver_id;
    pushNotification(
      state,
      notifyUserId,
      'exchange_offer',
      `Exchange offer ${status}`,
      `Your exchange offer for "${target?.title || 'a listing'}" was ${status}.`,
      '/my-listings?tab=offers'
    );
    saveState(state);
  },

  createRentalRequest(requesterId: string, listingId: string, requestedDuration: string, message: string): RentalRequest {
    const state = loadState();
    const listing = state.listings.find((l) => l.id === listingId);
    if (!listing) throw new Error('Listing not found.');
    const now = new Date().toISOString();
    const req: RentalRequest = {
      id: uid('rent'),
      listing_id: listingId,
      requester_id: requesterId,
      owner_id: listing.seller_id,
      requested_duration: requestedDuration.trim(),
      message: message.trim(),
      status: 'pending',
      created_at: now,
      updated_at: now,
    };
    state.rentalRequests.unshift(req);
    const requester = state.users.find((u) => u.id === requesterId)?.profile;
    pushNotification(
      state,
      listing.seller_id,
      'rental_request',
      'New borrow/rental request',
      `${requester?.full_name || 'A student'} requested to borrow "${listing.title}" (${requestedDuration}).`,
      '/my-listings?tab=offers'
    );
    saveState(state);
    return req;
  },

  getRentalRequestsForUser(userId: string): RentalRequest[] {
    const state = loadState();
    return state.rentalRequests
      .filter((r) => r.requester_id === userId || r.owner_id === userId)
      .map((r) => ({
        ...r,
        listing: state.listings.find((l) => l.id === r.listing_id),
        requester: state.users.find((u) => u.id === r.requester_id)?.profile,
        owner: state.users.find((u) => u.id === r.owner_id)?.profile,
      }))
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  updateRentalRequestStatus(reqId: string, ownerId: string, status: RentalRequest['status']) {
    const state = loadState();
    const req = state.rentalRequests.find((r) => r.id === reqId);
    if (!req || req.owner_id !== ownerId) throw new Error('Not authorized.');
    req.status = status;
    req.updated_at = new Date().toISOString();
    const listing = state.listings.find((l) => l.id === req.listing_id);
    pushNotification(
      state,
      req.requester_id,
      'rental_request',
      `Rental request ${status}`,
      `Your request to borrow "${listing?.title || 'an item'}" was ${status}. Coordinate pickup in Messages.`,
      '/messages'
    );
    saveState(state);
  },

  // Admin methods (enforced against user role)
  getAdminStats(adminUserId: string): AdminStats {
    const state = loadState();
    const admin = state.users.find((u) => u.id === adminUserId);
    if (!admin || admin.profile.role !== 'admin') throw new Error('Admin access required.');
    const catMap = new Map<string, number>();
    state.listings.forEach((l) => {
      if (l.status !== 'removed') {
        catMap.set(l.category, (catMap.get(l.category) || 0) + 1);
      }
    });
    return {
      totalUsers: state.users.length,
      totalListings: state.listings.length,
      activeListings: state.listings.filter((l) => l.status === 'active').length,
      soldListings: state.listings.filter((l) => l.status === 'sold').length,
      pendingReports: state.reports.filter((r) => r.status === 'pending').length,
      exchangeOffersCount: state.exchangeOffers.length,
      categoryBreakdown: Array.from(catMap.entries())
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count),
    };
  },

  getAllUsers(adminUserId: string): Profile[] {
    const state = loadState();
    const admin = state.users.find((u) => u.id === adminUserId);
    if (!admin || admin.profile.role !== 'admin') throw new Error('Admin access required.');
    return state.users.map((u) => u.profile);
  },

  toggleUserSuspension(adminUserId: string, targetUserId: string) {
    const state = loadState();
    const admin = state.users.find((u) => u.id === adminUserId);
    if (!admin || admin.profile.role !== 'admin') throw new Error('Admin access required.');
    if (adminUserId === targetUserId) throw new Error('Cannot suspend yourself.');
    const target = state.users.find((u) => u.id === targetUserId);
    if (!target) throw new Error('User not found.');
    target.profile.is_suspended = !target.profile.is_suspended;
    saveState(state);
    return target.profile;
  },

  getReports(adminUserId: string): Report[] {
    const state = loadState();
    const admin = state.users.find((u) => u.id === adminUserId);
    if (!admin || admin.profile.role !== 'admin') throw new Error('Admin access required.');
    return state.reports.map((r) => {
      const reporter = state.users.find((u) => u.id === r.reporter_id)?.profile;
      const listing = state.listings.find((l) => l.id === r.listing_id);
      return {
        ...r,
        reporter: reporter ? { id: reporter.id, full_name: reporter.full_name, department: reporter.department } : undefined,
        listing: listing
          ? { id: listing.id, title: listing.title, seller_id: listing.seller_id, status: listing.status, category: listing.category }
          : undefined,
      };
    });
  },

  resolveReport(adminUserId: string, reportId: string, status: Report['status'], removeListing = false) {
    const state = loadState();
    const admin = state.users.find((u) => u.id === adminUserId);
    if (!admin || admin.profile.role !== 'admin') throw new Error('Admin access required.');
    const report = state.reports.find((r) => r.id === reportId);
    if (!report) throw new Error('Report not found.');
    report.status = status;
    if (removeListing) {
      const listing = state.listings.find((l) => l.id === report.listing_id);
      if (listing) listing.status = 'removed';
    }
    saveState(state);
  },

  getAllListingsAdmin(adminUserId: string): Listing[] {
    const state = loadState();
    const admin = state.users.find((u) => u.id === adminUserId);
    if (!admin || admin.profile.role !== 'admin') throw new Error('Admin access required.');
    return state.listings.map((l) => enrichListing(l, state));
  },
};
