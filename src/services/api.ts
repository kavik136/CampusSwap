import { demoStore } from './demoStore';
import {
  AdminStats,
  AuthSession,
  Conversation,
  CreateListingInput,
  ExchangeOffer,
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

/**
 * Frontend-only local storage service layer for CampusSwap.
 * All data persists in browser localStorage with realistic seed records.
 */
export const api = {
  // ---------------- AUTH ----------------
  async getSession(): Promise<AuthSession | null> {
    return demoStore.getSession();
  },

  async login(email: string, password: string): Promise<AuthSession> {
    return demoStore.login(email, password);
  },

  async signup(payload: {
    fullName: string;
    email: string;
    password: string;
    department: string;
    academicYear: Profile['academic_year'];
  }): Promise<{ session: AuthSession | null; needsVerification: boolean }> {
    const session = demoStore.signup(payload);
    return { session, needsVerification: false };
  },

  async logout(): Promise<void> {
    demoStore.logout();
  },

  async requestPasswordReset(_email: string): Promise<void> {
    // Local-only frontend simulation
  },

  async updatePassword(_newPassword: string): Promise<void> {
    // Local-only frontend simulation
  },

  quickSwitchDemoUser(userId: string): AuthSession {
    return demoStore.quickSwitchUser(userId);
  },

  resetDemoData(): void {
    demoStore.resetDemo();
  },

  // ---------------- LISTINGS ----------------
  async getListings(filters?: ListingFilters): Promise<Listing[]> {
    return demoStore.getListings(filters);
  },

  async getListingById(id: string): Promise<Listing | null> {
    return demoStore.getListingById(id);
  },

  async getPriceInsight(
    category: Listing['category'],
    excludeId?: string,
    condition?: Listing['condition']
  ): Promise<PriceInsight | null> {
    return demoStore.getPriceInsight(category, excludeId, condition);
  },

  async createListing(sellerId: string, input: CreateListingInput): Promise<Listing> {
    return demoStore.createListing(sellerId, input);
  },

  async updateListing(
    id: string,
    userId: string,
    updates: Partial<CreateListingInput> & { status?: ListingStatus }
  ): Promise<Listing> {
    return demoStore.updateListing(id, userId, updates);
  },

  async deleteListing(id: string, userId: string): Promise<void> {
    demoStore.deleteListing(id, userId);
  },

  async uploadListingImage(_userId: string, file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Could not read image file.'));
      reader.readAsDataURL(file);
    });
  },

  // ---------------- PROFILES & REVIEWS ----------------
  async getProfile(userId: string): Promise<Profile | null> {
    return demoStore.getProfile(userId);
  },

  async updateProfile(
    userId: string,
    updates: Partial<Pick<Profile, 'full_name' | 'department' | 'academic_year' | 'bio' | 'avatar_url'>>
  ): Promise<Profile> {
    return demoStore.updateProfile(userId, updates);
  },

  async getReviewsForUser(userId: string): Promise<Review[]> {
    return demoStore.getReviewsForUser(userId);
  },

  async createReview(
    reviewerId: string,
    reviewedUserId: string,
    rating: number,
    comment: string,
    listingId?: string
  ): Promise<Review> {
    return demoStore.createReview(reviewerId, reviewedUserId, rating, comment, listingId);
  },

  // ---------------- FAVOURITES & RECENTLY VIEWED ----------------
  async getFavouriteIds(userId: string): Promise<string[]> {
    return demoStore.getFavouriteIds(userId);
  },

  async getFavouriteListings(userId: string): Promise<Listing[]> {
    return demoStore.getFavouriteListings(userId);
  },

  async toggleFavourite(userId: string, listingId: string): Promise<boolean> {
    return demoStore.toggleFavourite(userId, listingId);
  },

  async recordRecentlyViewed(userId: string, listingId: string): Promise<void> {
    demoStore.recordRecentlyViewed(userId, listingId);
  },

  async getRecentlyViewed(userId: string): Promise<Listing[]> {
    return demoStore.getRecentlyViewed(userId);
  },

  // ---------------- MESSAGING ----------------
  async getConversations(userId: string): Promise<Conversation[]> {
    return demoStore.getConversations(userId);
  },

  async getMessages(conversationId: string, userId: string): Promise<Message[]> {
    return demoStore.getMessages(conversationId, userId);
  },

  async startOrGetConversation(userId: string, otherUserId: string, listingId?: string): Promise<string> {
    return demoStore.startOrGetConversation(userId, otherUserId, listingId);
  },

  async sendMessage(conversationId: string, senderId: string, body: string): Promise<Message> {
    return demoStore.sendMessage(conversationId, senderId, body);
  },

  // ---------------- NOTIFICATIONS ----------------
  async getNotifications(userId: string): Promise<Notification[]> {
    return demoStore.getNotifications(userId);
  },

  async markNotificationRead(userId: string, notifId: string): Promise<void> {
    demoStore.markNotificationRead(userId, notifId);
  },

  async markAllNotificationsRead(userId: string): Promise<void> {
    demoStore.markAllNotificationsRead(userId);
  },

  // ---------------- EXCHANGE / RENTAL / REPORTS ----------------
  async createReport(reporterId: string, listingId: string, reason: string, details: string): Promise<Report> {
    return demoStore.createReport(reporterId, listingId, reason, details);
  },

  async createExchangeOffer(
    senderId: string,
    targetListingId: string,
    offeredListingId: string,
    message: string
  ): Promise<ExchangeOffer> {
    return demoStore.createExchangeOffer(senderId, targetListingId, offeredListingId, message);
  },

  async getExchangeOffersForUser(userId: string): Promise<ExchangeOffer[]> {
    return demoStore.getExchangeOffersForUser(userId);
  },

  async updateExchangeOfferStatus(offerId: string, userId: string, status: ExchangeOffer['status']): Promise<void> {
    demoStore.updateExchangeOfferStatus(offerId, userId, status);
  },

  async createRentalRequest(
    requesterId: string,
    listingId: string,
    requestedDuration: string,
    message: string
  ): Promise<RentalRequest> {
    return demoStore.createRentalRequest(requesterId, listingId, requestedDuration, message);
  },

  async getRentalRequestsForUser(userId: string): Promise<RentalRequest[]> {
    return demoStore.getRentalRequestsForUser(userId);
  },

  async updateRentalRequestStatus(reqId: string, ownerId: string, status: RentalRequest['status']): Promise<void> {
    demoStore.updateRentalRequestStatus(reqId, ownerId, status);
  },

  // ---------------- ADMIN ----------------
  async getAdminStats(adminUserId: string): Promise<AdminStats> {
    return demoStore.getAdminStats(adminUserId);
  },

  async getAllUsers(adminUserId: string): Promise<Profile[]> {
    return demoStore.getAllUsers(adminUserId);
  },

  async toggleUserSuspension(adminUserId: string, targetUserId: string): Promise<Profile> {
    return demoStore.toggleUserSuspension(adminUserId, targetUserId);
  },

  async getReports(adminUserId: string): Promise<Report[]> {
    return demoStore.getReports(adminUserId);
  },

  async resolveReport(
    adminUserId: string,
    reportId: string,
    status: Report['status'],
    removeListing = false
  ): Promise<void> {
    demoStore.resolveReport(adminUserId, reportId, status, removeListing);
  },

  async getAllListingsAdmin(adminUserId: string): Promise<Listing[]> {
    return demoStore.getAllListingsAdmin(adminUserId);
  },
};
