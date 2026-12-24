import axios from 'axios';
import type {
  AuthResponse,
  AvailabilityResponse,
  BatchReport,
  Hotel,
  HotelierStats,
  NotificationItem,
  Offer,
  RegisterResponse,
  Reservation,
  Role,
  User,
} from '../types';

export const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('atlasstay_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  register: (payload: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    city?: string;
    role: Role;
  }) => api.post<RegisterResponse>('/auth/register', payload).then((r) => r.data),
  verifyEmail: (payload: { email: string; code: string }) =>
    api.post<AuthResponse>('/auth/verify-email', payload).then((r) => r.data),
  resendVerification: (email: string) =>
    api.post<RegisterResponse>('/auth/resend-verification', { email }).then((r) => r.data),
  login: (payload: { email: string; password: string }) =>
    api.post<AuthResponse>('/auth/login', payload).then((r) => r.data),
  forgotPassword: (email: string) =>
    api.post<RegisterResponse>('/auth/forgot-password', { email }).then((r) => r.data),
  resetPassword: (payload: { email: string; code: string; newPassword: string }) =>
    api.post<{ message: string }>('/auth/reset-password', payload).then((r) => r.data),
};

export const clientApi = {
  getProfile: () => api.get<User>('/clients/me').then((r) => r.data),
  updateProfile: (payload: {
    firstName: string;
    lastName: string;
    phone?: string;
    city?: string;
  }) => api.put<User>('/clients/me', payload).then((r) => r.data),
  getMyReservations: () => api.get<Reservation[]>('/reservations/my').then((r) => r.data),
};

export const notificationApi = {
  getMine: () => api.get<NotificationItem[]>('/notifications/me').then((r) => r.data),
  getUnreadCount: () =>
    api.get<{ count: number }>('/notifications/me/unread-count').then((r) => r.data.count),
  markRead: (id: number) => api.put<NotificationItem>(`/notifications/${id}/read`).then((r) => r.data),
  markAllRead: () => api.put('/notifications/me/read-all'),
};

export const hotelApi = {
  search: (params: {
    city?: string;
    region?: string;
    minStars?: number;
    minPrice?: number;
    maxPrice?: number;
    minRooms?: number;
  }) => api.get<Hotel[]>('/hotels/search', { params }).then((r) => r.data),
  getById: (id: number) => api.get<Hotel>(`/hotels/${id}`).then((r) => r.data),
  getMyHotels: () => api.get<Hotel[]>('/hotels/my-hotels').then((r) => r.data),
  create: (payload: Omit<Hotel, 'id' | 'ownerId' | 'createdAt'>) =>
    api.post<Hotel>('/hotels', payload).then((r) => r.data),
  update: (id: number, payload: Omit<Hotel, 'id' | 'ownerId' | 'createdAt'>) =>
    api.put<Hotel>(`/hotels/${id}`, payload).then((r) => r.data),
  remove: (id: number) => api.delete(`/hotels/${id}`),
  checkAvailability: (id: number, checkIn: string, checkOut: string, rooms: number) =>
    api
      .get<AvailabilityResponse>(`/hotels/${id}/availability`, {
        params: { checkIn, checkOut, rooms },
      })
      .then((r) => r.data),
  getStats: () => api.get<HotelierStats>('/hotels/stats/me').then((r) => r.data),
};

export const offerApi = {
  listActive: (params?: {
    hotelId?: number;
    city?: string;
    region?: string;
    minStars?: number;
    maxPrice?: number;
  }) => api.get<Offer[]>('/offers', { params }).then((r) => r.data),
  getMyOffers: () => api.get<Offer[]>('/offers/my-offers').then((r) => r.data),
  create: (
    hotelId: number,
    payload: {
      title: string;
      description: string;
      originalPrice: number;
      discountedPrice: number;
      startDate: string;
      expirationDate: string;
    }
  ) => api.post<Offer>(`/offers/hotel/${hotelId}`, payload).then((r) => r.data),
  update: (
    id: number,
    payload: {
      title: string;
      description: string;
      originalPrice: number;
      discountedPrice: number;
      startDate: string;
      expirationDate: string;
      status?: 'ACTIVE' | 'EXPIRED' | 'ARCHIVED';
    }
  ) => api.put<Offer>(`/offers/${id}`, payload).then((r) => r.data),
  remove: (id: number) => api.delete(`/offers/${id}`),
  recordView: (id: number) => api.post<Offer>(`/offers/${id}/view`).then((r) => r.data),
};

export const reservationApi = {
  create: (payload: {
    hotelId: number;
    offerId?: number | null;
    checkInDate: string;
    checkOutDate: string;
    guests: number;
    rooms: number;
    specialRequests?: string;
  }) => api.post<Reservation>('/reservations', payload).then((r) => r.data),
  update: (
    id: number,
    payload: {
      checkInDate: string;
      checkOutDate: string;
      guests: number;
      specialRequests?: string;
    }
  ) => api.put<Reservation>(`/reservations/${id}`, payload).then((r) => r.data),
  cancel: (id: number) => api.put<Reservation>(`/reservations/${id}/cancel`).then((r) => r.data),
  getMine: () => api.get<Reservation[]>('/reservations/my').then((r) => r.data),
  getByHotel: (hotelId: number) =>
    api.get<Reservation[]>(`/reservations/hotel/${hotelId}`).then((r) => r.data),
};

export const batchApi = {
  expireOffers: () =>
    api
      .post<{ job: string; status: string; expiredCount: number }>('/hotels/batch/expire-offers')
      .then((r) => r.data),
  generateReport: () =>
    api
      .post<{ job: string; status: string; latestReport: BatchReport }>('/hotels/batch/generate-report')
      .then((r) => r.data),
  getReports: () => api.get<BatchReport[]>('/hotels/batch/reports').then((r) => r.data),
};
