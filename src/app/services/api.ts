const API_BASE_URL = 'http://localhost:5000/api';

export const apiClient = {
  // Schools
  schools: {
    getAll: () => fetch(`${API_BASE_URL}/schools`).then(r => r.json()),
    getById: (id) => fetch(`${API_BASE_URL}/schools/${id}`).then(r => r.json()),
    create: (data) => fetch(`${API_BASE_URL}/schools`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(r => r.json()),
    update: (id, data) => fetch(`${API_BASE_URL}/schools/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(r => r.json()),
    delete: (id) => fetch(`${API_BASE_URL}/schools/${id}`, { method: 'DELETE' }).then(r => r.json()),
  },

  // Feedbacks
  feedbacks: {
    getAll: () => fetch(`${API_BASE_URL}/feedbacks`).then(r => r.json()),
    getById: (id) => fetch(`${API_BASE_URL}/feedbacks/${id}`).then(r => r.json()),
    create: (data) => fetch(`${API_BASE_URL}/feedbacks`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(r => r.json()),
    update: (id, data) => fetch(`${API_BASE_URL}/feedbacks/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(r => r.json()),
    delete: (id) => fetch(`${API_BASE_URL}/feedbacks/${id}`, { method: 'DELETE' }).then(r => r.json()),
  },

  // Locations
  locations: {
    getAll: () => fetch(`${API_BASE_URL}/locations`).then(r => r.json()),
    getById: (id) => fetch(`${API_BASE_URL}/locations/${id}`).then(r => r.json()),
    create: (data) => fetch(`${API_BASE_URL}/locations`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(r => r.json()),
    update: (id, data) => fetch(`${API_BASE_URL}/locations/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(r => r.json()),
    delete: (id) => fetch(`${API_BASE_URL}/locations/${id}`, { method: 'DELETE' }).then(r => r.json()),
  },

  // Notifications
  notifications: {
    getAll: () => fetch(`${API_BASE_URL}/notifications`).then(r => r.json()),
    getById: (id) => fetch(`${API_BASE_URL}/notifications/${id}`).then(r => r.json()),
    create: (data) => fetch(`${API_BASE_URL}/notifications`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(r => r.json()),
    markAsRead: (id) => fetch(`${API_BASE_URL}/notifications/${id}/read`, { method: 'PUT' }).then(r => r.json()),
    delete: (id) => fetch(`${API_BASE_URL}/notifications/${id}`, { method: 'DELETE' }).then(r => r.json()),
  },

  // Analytics
  analytics: {
    getStats: () => fetch(`${API_BASE_URL}/analytics/stats`).then(r => r.json()),
    getSchoolsByProvince: () => fetch(`${API_BASE_URL}/analytics/schools-by-province`).then(r => r.json()),
    getFeedbackRatings: () => fetch(`${API_BASE_URL}/analytics/feedback-ratings`).then(r => r.json()),
    getDistributionTrend: () => fetch(`${API_BASE_URL}/analytics/distribution-trend`).then(r => r.json()),
    getBudget: () => fetch(`${API_BASE_URL}/analytics/budget`).then(r => r.json()),
  },

  // Health check
  health: () => fetch(`${API_BASE_URL}/health`).then(r => r.json()),
};

// Auth
apiClient.auth = {
  register: (data: any) => fetch(`${API_BASE_URL}/users/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(r => r.json()),
  login: (data: any) => fetch(`${API_BASE_URL}/users/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(r => r.json()),
};
