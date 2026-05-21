import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
});

// Injecter le token JWT automatiquement
API.interceptors.request.use(cfg => {
  const token = localStorage.getItem('sgis_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// Gérer les erreurs 401 globalement
API.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('sgis_token');
      localStorage.removeItem('sgis_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  login:    data => API.post('/auth/login', data),
  register: data => API.post('/auth/register', data),
  me:       ()   => API.get('/auth/me'),
};

// ── Candidature ───────────────────────────────────────────────────────────────
export const candidatureAPI = {
  soumettre:  formData => API.post('/candidatures/soumettre', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  monDossier: ()       => API.get('/candidatures/mon-dossier'),
  liste:      params   => API.get('/candidatures/', { params }),
  detail:     id       => API.get(`/candidatures/${id}`),
};

// ── RH ───────────────────────────────────────────────────────────────────────
export const rhAPI = {
  dashboard: ()                       => API.get('/rh/dashboard'),
  decision:  (id, data)               => API.put(`/rh/decision/${id}`, data),
  affecter:  (id, encadrant_id)       => API.put(`/rh/affecter/${id}`, { encadrant_id }),
  badge:     id                       => API.post(`/rh/badge/${id}`),
  stats:     ()                       => API.get('/rh/stats'),
};

// ── Encadrant ────────────────────────────────────────────────────────────────
export const encadrantAPI = {
  liste:         ()          => API.get('/encadrants/'),
  mesStag:       ()          => API.get('/encadrants/mes-stagiaires'),
  evaluer:       (id, data)  => API.post(`/encadrants/evaluer/${id}`, data),
  validerRapport:(id)        => API.put(`/encadrants/valider-rapport/${id}`),
};

// ── Stagiaire ─────────────────────────────────────────────────────────────────
export const stagiaireAPI = {
  profil:       ()     => API.get('/stagiaires/profil'),
  evaluations:  ()     => API.get('/stagiaires/evaluations'),
  notifications:()     => API.get('/stagiaires/notifications'),
  lireNotifs:   ()     => API.put('/stagiaires/notifications/lire'),
};

export default API;
