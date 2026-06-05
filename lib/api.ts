import axios from 'axios';
import { BASE_URL } from '../constants/Api';
import { useAuthStore } from '../store/authStore';

// Create axios instance
const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor – attach JWT
apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor – handle 401 (auto logout)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

// ── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  login: (email: string, password: string) =>
    apiClient.post('/auth/login', { email, password }),
  getMe: () => apiClient.get('/auth/me'),
  updateProfile: (data: { first_name?: string; last_name?: string; phone?: string }) =>
    apiClient.put('/auth/me', data),
  changePassword: (currentPassword: string, newPassword: string) =>
    apiClient.put('/auth/change-password', { currentPassword, newPassword }),
};

// ── Dashboard ───────────────────────────────────────────────────────────────
export const dashboardAPI = {
  getOverview: () => apiClient.get('/dashboard/overview'),
};

// ── Billing ─────────────────────────────────────────────────────────────────
export const billingAPI = {
  getSummary: () => apiClient.get('/billing/summary'),
  getAll: (params?: any) => apiClient.get('/billing', { params }),
  getById: (id: string) => apiClient.get(`/billing/${id}`),
  getPayments: (billId: string) => apiClient.get(`/billing/${billId}/payments`),
};

// ── Complaints ──────────────────────────────────────────────────────────────
export const complaintAPI = {
  getAll: () => apiClient.get('/complaints'),
  create: (data: { title: string; description: string; category: string; priority: string }) =>
    apiClient.post('/complaints', data),
};

// ── Notices ─────────────────────────────────────────────────────────────────
export const noticeAPI = {
  getAll: () => apiClient.get('/notices'),
  markRead: (noticeId: string) => apiClient.post('/notice-reads', { notice_id: noticeId }),
};

// ── Visitors ─────────────────────────────────────────────────────────────────
export const visitorAPI = {
  getAll: (params?: any) => apiClient.get('/visitors', { params }),
  create: (data: any) => apiClient.post('/visitors', data),
};

// ── Facilities ───────────────────────────────────────────────────────────────
export const facilityAPI = {
  getAll: () => apiClient.get('/facilities'),
  book: (id: string, data: any) => apiClient.post(`/facilities/${id}/bookings`, data),
  getBookings: (id: string) => apiClient.get(`/facilities/${id}/bookings`),
  getMyBookings: () => apiClient.get('/facilities/bookings/my'),
};

// ── Vehicles ─────────────────────────────────────────────────────────────────
export const vehicleAPI = {
  getAll: () => apiClient.get('/vehicles'),
  create: (data: any) => apiClient.post('/vehicles', data),
  update: (id: string, data: any) => apiClient.put(`/vehicles/${id}`, data),
  delete: (id: string) => apiClient.delete(`/vehicles/${id}`),
};

// ── Messages ─────────────────────────────────────────────────────────────────
export const messageAPI = {
  getAll: () => apiClient.get('/messages'),
  send: (data: { content: string }) => apiClient.post('/messages', data),
};

// ── Meetings ─────────────────────────────────────────────────────────────────
export const meetingAPI = {
  getAll: () => apiClient.get('/meetings'),
  getById: (id: string) => apiClient.get(`/meetings/${id}`),
};

// ── Vendors ──────────────────────────────────────────────────────────────────
export const vendorAPI = {
  getAll: () => apiClient.get('/vendors'),
};

// ── SOS ──────────────────────────────────────────────────────────────────────
export const sosAPI = {
  getAll: () => apiClient.get('/sos'),
  trigger: (data: { message: string; location?: string }) => apiClient.post('/sos', data),
};

// ── Emergency Contacts ───────────────────────────────────────────────────────
export const emergencyContactAPI = {
  getAll: () => apiClient.get('/emergency-contacts'),
};

// ── Notifications ────────────────────────────────────────────────────────────
export const notificationAPI = {
  getAll: () => apiClient.get('/notifications'),
  markRead: (id: string) => apiClient.put(`/notifications/${id}/read`),
};

// ── Scrollers ────────────────────────────────────────────────────────────────
export const scrollerAPI = {
  getActive: () => apiClient.get('/scrollers/active'),
};

export default apiClient;
