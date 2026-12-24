export type Role = 'CLIENT' | 'HOTELIER' | 'ADMIN';

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  city?: string;
  role: Role;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface RegisterResponse {
  message: string;
  email: string;
  emailVerified: boolean;
  devVerificationCode?: string | null;
}

export interface Hotel {
  id: number;
  name: string;
  city: string;
  region: string;
  address: string;
  description: string;
  stars: number;
  pricePerNight: number;
  totalRooms: number;
  availableRooms: number;
  imageUrl?: string;
  amenities?: string;
  ownerId: number;
  createdAt?: string;
}

export interface Offer {
  id: number;
  hotelId: number;
  hotelName: string;
  hotelCity: string;
  hotelRegion: string;
  hotelStars: number;
  hotelImageUrl?: string;
  title: string;
  description: string;
  originalPrice: number;
  discountedPrice: number;
  startDate: string;
  expirationDate: string;
  status: 'ACTIVE' | 'EXPIRED' | 'ARCHIVED';
  viewsCount: number;
  bookingsCount: number;
  createdAt?: string;
}

export interface AvailabilityResponse {
  available: boolean;
  availableRooms: number;
  pricePerNight: number;
  hotelName: string;
  city: string;
}

export interface Reservation {
  id: number;
  clientId: number;
  clientEmail: string;
  hotelId: number;
  hotelName: string;
  hotelCity: string;
  offerId?: number | null;
  checkInDate: string;
  checkOutDate: string;
  guests: number;
  rooms: number;
  unitPricePerNight: number;
  totalPrice: number;
  status: 'CONFIRMED' | 'MODIFIED' | 'CANCELLED';
  specialRequests?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: 'NEW_OFFER' | 'RESERVATION_CONFIRMED' | 'RESERVATION_UPDATED' | 'RESERVATION_CANCELLED';
  referenceId?: number;
  read: boolean;
  createdAt: string;
}

export interface HotelierStats {
  totalHotels: number;
  totalOffers: number;
  activeOffers: number;
  expiredOffers: number;
  totalViews: number;
  totalBookings: number;
  conversionRate: number;
  offers: Offer[];
}

export interface BatchReport {
  id: number;
  reportDate: string;
  totalOffers: number;
  activeOffers: number;
  expiredOffers: number;
  totalViews: number;
  totalBookings: number;
  conversionRate: number;
  summary: string;
}
