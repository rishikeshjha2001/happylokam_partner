import AsyncStorage from '@react-native-async-storage/async-storage';

// ==========================================
// TYPES
// ==========================================

export interface PartnerSession {
  id: string;
  hlpId: string;
  name: string;
  email: string;
  phone: string;
  businessName: string;
  categories: string[];
  location: string;
  mapUrl?: string;
  status: string;
  isVerified: boolean;
  subscriptionStatus?: string;
  subscriptionEnd?: string;
  ownerName?: string;
  gstNumber?: string;
  panNumber?: string;
  bankAccount?: string;
  bankIfsc?: string;
  walletBalance: number;
  referralCode?: string;
  token: string;
}

export interface PartnerServicePackage {
  name: string;
  guests: number;
  price: number;
  description?: string;
}

export interface PartnerAddOnService {
  id: string;
  name: string;
  price: number;
  description?: string;
}

export interface VenueAmenitiesPolicy {
  categoryType?: string;
  subCategory?: string;
  tags?: string[];
  features?: string[];
  venueBookingMode?: 'PER_PLATE' | 'FULL_VENUE' | 'BOTH';
  hallIncludedWithPlates?: boolean;
  parkingType?: string; // 'Valet & Dedicated Parking' | 'Dedicated Parking Lot' | 'Street Parking' | 'No Parking'
  parkingCapacityCars?: number;
  parkingCapacityBikes?: number;
  valetAvailable?: boolean;
  centralAc?: boolean;
  powerBackup?: string; // '100% DG Generator Backup' | 'Standard Inverter' | 'None'
  bridalRoomsCount?: number;
  guestRoomsCount?: number;
  cateringPolicy?: string; // 'In-house Catering Only' | 'In-house & Outside Catering' | 'Outside Catering Allowed'
  foodType?: string; // 'Pure Veg' | 'Veg & Non-Veg' | 'Jain Food Available'
  djPolicy?: string; // 'In-house DJ Permitted' | 'Outside DJ Allowed' | 'No Loud Music'
  djCutoffTime?: string; // e.g. '11:00 PM'
  alcoholPolicy?: string; // 'Allowed (with 1-Day Permit)' | 'Not Allowed'
  outsideDecoratorAllowed?: boolean;
  stageLightingIncluded?: boolean;
  firecrackersAllowed?: boolean;
  cctvSecurity?: boolean;
  // Category-specific policies
  cuisines?: string[];
  setupTypes?: string[];
  minDiningGuests?: number;
  inclusionsCatering?: string[];
  deliverablesPhoto?: {
    albumPages?: number;
    has4kTeaser?: boolean;
    hasFullFilm?: boolean;
    hasDrone?: boolean;
    hasCandid?: boolean;
    hasRawFiles?: boolean;
  };
  teamSizePhoto?: string;
  deliveryWeeksPhoto?: number;
  soundSetupTier?: string;
  eventHoursDJ?: number;
  djInclusions?: string[];
  specialFxRates?: {
    coldPyroPrice?: number;
    dryIcePrice?: number;
    ledFloorPrice?: number;
    dholTeamPrice?: number;
  };
  floralType?: string;
  stageDimensions?: string;
  hasCustomNeonSign?: boolean;
  customNeonText?: string;
  decorInclusions?: string[];
  makeupTechnique?: string;
  isDoorstepAvailable?: boolean;
  familyMakeupRatePerPerson?: number;
  makeupInclusions?: string[];
  supportedCeremonies?: string[];
  hawanSamagriIncluded?: boolean;
  hawanSamagriPrice?: number;
  languagesTradition?: string;
  // Restro & Dining specifications
  restroSeatingCapacity?: number;
  restroMinBill?: number;
  restroHasPrivateCabin?: boolean;
  restroPrivateCabinCapacity?: number;
  restroHasAcDining?: boolean;
  restroHasRooftop?: boolean;
  restroHasOutdoorSeating?: boolean;
  restroHasBarMocktail?: boolean;
  restroHasDjSound?: boolean;
  restroCuisines?: string[];
}

export interface CelebrationPriceOverride {
  baseHallPrice?: number;
  pricePerPlateVeg?: number;
  pricePerPlateNonVeg?: number;
}

export interface CelebrationPricingMap {
  [celebrationId: string]: CelebrationPriceOverride;
}

export interface PartnerServiceItem {
  id: string;
  name: string;
  description: string;
  category: string;
  subCategory?: string;
  pricing: number;
  pricingUnit: string;
  pricingModel?: 'PER_PERSON' | 'FIXED_PACKAGE' | 'MANUAL_CUSTOM';
  pricePerPerson?: number;
  pricePerPlate?: number;
  pricePerPlateVeg?: number;
  pricePerPlateNonVeg?: number;
  baseHallPrice?: number;
  pricePerGuest?: number;
  availableCities?: string[];
  minGuests?: number;
  maxGuests?: number;
  blackoutDates?: string[];
  slotTimes?: string[];
  advanceNoticeHours?: number;
  autoAccept?: boolean;
  packages?: PartnerServicePackage[];
  capacity?: number;
  images: string[];
  documents: string[];
  features: string[];
  tags?: string[];
  location: string;
  mapUrl?: string;
  latitude?: number;
  longitude?: number;
  city: string;
  availability: string;
  status: string;
  adminRemarks?: string;
  rating: number;
  totalBookings: number;
  isActive: boolean;
  supportedCelebrations?: string[];
  celebrationPricing?: CelebrationPricingMap;
  amenitiesPolicy?: VenueAmenitiesPolicy;
  addOnServices?: PartnerAddOnService[];
  createdAt: string;
}

export interface PartnerBooking {
  id: string;
  userId: string;
  user?: { name: string; email: string; phone?: string };
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  venueId?: string;
  venue?: { name: string };
  serviceName?: string;
  celebrationType?: string;
  selectedAddOns?: { name: string; price: number }[];
  date: string;
  bookingDate?: string;
  bookingTime?: string;
  bookingDays?: number;
  guestCount?: number;
  platesCount?: number;
  vegPlatesCount?: number;
  nonVegPlatesCount?: number;
  pricePerPlateVeg?: number;
  pricePerPlateNonVeg?: number;
  pricePerGuest?: number;
  baseHallPrice?: number;
  notes?: string;
  checkInOtp?: string;
  completionOtp?: string;
  checkInStatus?: string;
  checkedInAt?: string;
  status: string;
  baseAmount: number;
  platformFee: number;
  taxAmount: number;
  totalAmount: number;
  paymentStatus?: string;
  ticketId?: string;
  ticketCode?: string;
  createdAt: string;
}

export interface DashboardStats {
  totalBookings: number;
  pendingBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  totalServices: number;
  activeServices: number;
  totalRevenue: number;
  monthlyRevenue: number;
}

// ==========================================
// STORAGE KEYS
// ==========================================

const KEYS = {
  SESSION: '@partner_session',
  SERVICES: '@partner_services',
  BOOKINGS: '@partner_bookings',
  DASHBOARD: '@partner_dashboard',
  NOTIFICATIONS: '@partner_notifications',
  DATA_VERSION: '@partner_data_version',
};

// ==========================================
// PARTNER DATABASE (AsyncStorage-backed)
// ==========================================

class PartnerDatabase {
  // ---- Session ----
  async saveSession(session: PartnerSession): Promise<void> {
    await AsyncStorage.setItem(KEYS.SESSION, JSON.stringify(session));
  }

  async getSession(): Promise<PartnerSession | null> {
    const raw = await AsyncStorage.getItem(KEYS.SESSION);
    return raw ? JSON.parse(raw) : null;
  }

  async clearSession(): Promise<void> {
    await AsyncStorage.multiRemove(Object.values(KEYS));
  }

  async isAuthenticated(): Promise<boolean> {
    const session = await this.getSession();
    return !!(session?.token);
  }

  async getToken(): Promise<string | null> {
    const session = await this.getSession();
    return session?.token || null;
  }

  // ---- Services CRUD Helpers ----
  async saveServices(services: PartnerServiceItem[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.SERVICES, JSON.stringify(services));
  }

  async getServices(): Promise<PartnerServiceItem[]> {
    const raw = await AsyncStorage.getItem(KEYS.SERVICES);
    return raw ? JSON.parse(raw) : [];
  }

  async updateService(service: PartnerServiceItem): Promise<void> {
    const existing = await this.getServices();
    const index = existing.findIndex((s) => s.id === service.id);
    if (index >= 0) {
      existing[index] = service;
    } else {
      existing.unshift(service);
    }
    await this.saveServices(existing);
  }

  async deleteService(id: string): Promise<void> {
    const existing = await this.getServices();
    const filtered = existing.filter((s) => s.id !== id);
    await this.saveServices(filtered);
  }

  // ---- Bookings ----
  async saveBookings(bookings: PartnerBooking[]): Promise<void> {
    const serialized = JSON.stringify(bookings);
    await AsyncStorage.setItem(KEYS.BOOKINGS, serialized);
    // Realtime dual-sync to user app shared storage key
    try {
      await AsyncStorage.setItem('@happylokam_partner_bookings_v2', serialized);
    } catch { }
  }

  async getBookings(): Promise<PartnerBooking[]> {
    try {
      const rawPrimary = await AsyncStorage.getItem(KEYS.BOOKINGS);
      const rawSecondary = await AsyncStorage.getItem('@happylokam_partner_bookings_v2');
      const primary: PartnerBooking[] = rawPrimary ? JSON.parse(rawPrimary) : [];
      const secondary: PartnerBooking[] = rawSecondary ? JSON.parse(rawSecondary) : [];

      // Deduplicate by booking ID, prioritizing latest updated
      const map = new Map<string, PartnerBooking>();
      [...secondary, ...primary].forEach((b) => {
        if (b && b.id) map.set(b.id, b);
      });
      return Array.from(map.values()).sort((a, b) => {
        const timeA = new Date(a.date || a.bookingDate || a.createdAt || 0).getTime();
        const timeB = new Date(b.date || b.bookingDate || b.createdAt || 0).getTime();
        return timeB - timeA;
      });
    } catch (e) {
      return [];
    }
  }

  async updateBooking(booking: PartnerBooking): Promise<void> {
    const existing = await this.getBookings();
    const index = existing.findIndex((b) => b.id === booking.id);
    if (index >= 0) {
      existing[index] = { ...existing[index], ...booking };
    } else {
      existing.unshift(booking);
    }
    await this.saveBookings(existing);
  }

  // ---- Live Dashboard Stats Computation ----
  async getLiveDashboardStats(): Promise<DashboardStats> {
    try {
      const [bookings, services] = await Promise.all([
        this.getBookings(),
        this.getServices(),
      ]);

      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth();

      let totalRevenue = 0;
      let monthlyRevenue = 0;
      let pendingBookings = 0;
      let completedBookings = 0;
      let cancelledBookings = 0;

      bookings.forEach((b) => {
        const status = (b.status || 'PENDING').toUpperCase();
        if (status === 'PENDING' || status === 'UNDER_REVIEW') pendingBookings++;
        else if (status === 'COMPLETED') completedBookings++;
        else if (status === 'CANCELLED' || status === 'REJECTED') cancelledBookings++;

        if (status !== 'CANCELLED' && status !== 'REJECTED') {
          const amt = Number(b.totalAmount) || Number(b.baseAmount) || 0;
          totalRevenue += amt;

          const bDate = new Date(b.date || b.bookingDate || b.createdAt || Date.now());
          if (bDate.getFullYear() === currentYear && bDate.getMonth() === currentMonth) {
            monthlyRevenue += amt;
          }
        }
      });

      const totalServices = services.length;
      const activeServices = services.filter((s) => s.isActive !== false).length;

      return {
        totalBookings: bookings.length,
        pendingBookings,
        completedBookings,
        cancelledBookings,
        totalServices,
        activeServices,
        totalRevenue: Math.round(totalRevenue),
        monthlyRevenue: Math.round(monthlyRevenue),
      };
    } catch {
      return {
        totalBookings: 0,
        pendingBookings: 0,
        completedBookings: 0,
        cancelledBookings: 0,
        totalServices: 0,
        activeServices: 0,
        totalRevenue: 0,
        monthlyRevenue: 0,
      };
    }
  }

  // ---- Notifications ----
  async saveNotifications(notifications: any[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  }

  async getNotifications(): Promise<any[]> {
    const raw = await AsyncStorage.getItem(KEYS.NOTIFICATIONS);
    return raw ? JSON.parse(raw) : [];
  }

  // ---- Dashboard ----
  async saveDashboard(data: any): Promise<void> {
    await AsyncStorage.setItem(KEYS.DASHBOARD, JSON.stringify(data));
  }

  async getDashboard(): Promise<any | null> {
    const raw = await AsyncStorage.getItem(KEYS.DASHBOARD);
    return raw ? JSON.parse(raw) : null;
  }

  // ---- Deep Reset & Cache Migration ----
  async resetWalletAndBookings(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([KEYS.BOOKINGS, KEYS.DASHBOARD, KEYS.SERVICES, KEYS.NOTIFICATIONS]);
      const session = await this.getSession();
      if (session) {
        session.walletBalance = 0;
        await this.saveSession(session);
      }
    } catch (e) {
      console.warn('PartnerDatabase.resetWalletAndBookings error:', e);
    }
  }

  async cleanAllPartnerData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        KEYS.BOOKINGS,
        KEYS.DASHBOARD,
        KEYS.SERVICES,
        KEYS.NOTIFICATIONS,
      ]);
      const session = await this.getSession();
      if (session) {
        session.walletBalance = 0;
        await this.saveSession(session);
      }
    } catch (e) {
      console.warn('PartnerDatabase.cleanAllPartnerData error:', e);
    }
  }

  async migrateOperationalCache(version: string): Promise<void> {
    try {
      const installedVersion = await AsyncStorage.getItem(KEYS.DATA_VERSION);
      if (installedVersion === version) return;
      await this.cleanAllPartnerData();
      await AsyncStorage.setItem(KEYS.DATA_VERSION, version);
    } catch (e) {
      console.warn('PartnerDatabase.migrateOperationalCache error:', e);
    }
  }

  // ---- Clean Cache ----
  async cleanCache(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        KEYS.SERVICES,
        KEYS.BOOKINGS,
        KEYS.DASHBOARD,
        KEYS.NOTIFICATIONS,
      ]);
    } catch (e) {
      console.warn('PartnerDatabase.cleanCache error:', e);
    }
  }
  // ---- Change Account Password ----
  async changePassword(currentPassword: string, newPassword: string): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const session = await this.getSession();
      const token = session?.token || '';
      const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://happylokam.com/api/v1';
      const res = await fetch(`${API_URL}/partners/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      return data;
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error updating password' };
    }
  }
  // ---- Biometric Settings ----
  async isBiometricEnabled(): Promise<boolean> {
    try {
      const val = await AsyncStorage.getItem('@happylokam_partner_biometric_enabled');
      return val === 'true';
    } catch {
      return false;
    }
  }

  async setBiometricEnabled(enabled: boolean): Promise<void> {
    try {
      await AsyncStorage.setItem('@happylokam_partner_biometric_enabled', enabled ? 'true' : 'false');
    } catch { }
  }
}

export default new PartnerDatabase();
