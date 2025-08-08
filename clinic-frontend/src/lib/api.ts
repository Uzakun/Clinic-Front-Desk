import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api',
});


// Add auth token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export default api;

// Auth API
export const authAPI = {
  login: (credentials: { username: string; password: string }) =>
    api.post('/auth/login', credentials),
  register: (userData: { username: string; email: string; password: string }) =>
    api.post('/auth/register', userData),
  setup: () => api.post('/auth/setup'),
};

// Doctors API
export const doctorsAPI = {
  getAll: () => api.get('/doctors'),
  seed: () => api.post('/doctors/seed'),
};

// Queue API
export const queueAPI = {
  getAll: () => api.get('/queue'),
  getActive: () => api.get('/queue/active'),
  getStats: () => api.get('/queue/stats'),
  addToQueue: (data: { patientName: string; priority?: string }) =>
    api.post('/queue', data),
  updateStatus: (id: number, status: string) =>
    api.patch(`/queue/${id}/status`, { status }),
  updatePriority: (id: number, priority: string) =>
    api.patch(`/queue/${id}/priority`, { priority }),  
  remove: (id: number) => api.delete(`/queue/${id}`),
};

// Appointments API
export const appointmentsAPI = {
  getAll: () => api.get('/appointments'),
  getStats: () => api.get('/appointments/stats'),
  create: (data: any) => api.post('/appointments', data),
  updateStatus: (id: number, status: string) =>
    api.patch(`/appointments/${id}`, { status }),
  cancel: (id: number) => api.patch(`/appointments/${id}/cancel`),
  complete: (id: number) => api.patch(`/appointments/${id}/complete`),
};