import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000',
});

api.interceptors.request.use((config) => {
  const user = localStorage.getItem('user');
  if (user) {
    const token = JSON.parse(user).token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

const register = (organizationName, name, email, password) =>
  api.post('/api/auth/register', { organizationName, name, email, password });

const login = (email, password) => api.post('/api/auth/login', { email, password });

const getServices = () => api.get('/api/services');

const createService = (serviceData) => api.post('/api/services', serviceData);

const updateService = (id, serviceData) => api.put(`/api/services/${id}`, serviceData);

const deleteService = (id) => api.delete(`/api/services/${id}`);

const getIncidents = () => api.get('/api/incidents');

const getIncidentById = (id) => api.get(`/api/incidents/${id}`);

const createIncident = (incidentData) => api.post('/api/incidents', incidentData);

const updateIncident = (id, incidentData) => api.put(`/api/incidents/${id}`, incidentData);

const deleteIncident = (id) => api.delete(`/api/incidents/${id}`);

const inviteUser = (email, name, role) => api.post('/api/auth/invite', { email, name, role });

export default {
  register,
  login,
  inviteUser,
  getServices,
  createService,
  updateService,
  deleteService,
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident,
};
