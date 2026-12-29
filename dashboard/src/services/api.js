import axios from 'axios';

let csrfToken = null;

export function setCsrfToken(token) {
  csrfToken = token || null;
}

const MUTATION_METHODS = new Set(['post', 'put', 'patch', 'delete']);

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : '/api',
  withCredentials: true,
  timeout: 15_000,
});

// Attach CSRF token on state-changing requests
api.interceptors.request.use((config) => {
  const method = (config.method || 'get').toLowerCase();
  if (MUTATION_METHODS.has(method) && csrfToken) {
    config.headers = config.headers || {};
    config.headers['X-CSRF-Token'] = csrfToken;
  }
  return config;
});

// Redirect to login on 401 — include error param so LoginPage never bounces back to /servers in a loop
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (
      err.response?.status === 401 &&
      window.location.pathname !== '/login' &&
      window.location.pathname !== '/'
    ) {
      window.location.href = '/login?error=session_expired';
    }
    return Promise.reject(err);
  }
);

export function unwrapData(response) {
  const body = response?.data;
  // Guard against SPA HTML fallbacks (e.g., Vercel returning index.html with 200 OK when VITE_API_URL is unset)
  if (typeof body === 'string') return null;
  if (body && typeof body === 'object' && body.success === true && 'data' in body) {
    return body.data;
  }
  return body && typeof body === 'object' ? body : null;
}

const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const isLocalhost = typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname);
export const isApiConfigured = Boolean(rawApiUrl) || isLocalhost;

const authBase = rawApiUrl;

// Auth
export const authApi = {
  me: () => axios.get(`${authBase}/auth/me`, { withCredentials: true }),
  logout: () =>
    axios.post(
      `${authBase}/auth/logout`,
      {},
      {
        withCredentials: true,
        headers: csrfToken ? { 'X-CSRF-Token': csrfToken } : {},
      }
    ),
  loginUrl: `${authBase}/auth/discord`,
};

// Guilds & Overview
export const guildsApi = {
  list: () => api.get('/guilds'),
  get: (guildId) => api.get(`/guilds/${guildId}`),
  status: (guildId) => api.get(`/guilds/${guildId}/status`),
  overview: (guildId) => api.get(`/guilds/${guildId}/overview`),
  stats: (guildId) => api.get(`/guilds/${guildId}/stats`),
  getSettings: (guildId) => api.get(`/guilds/${guildId}/settings`),
  updateSettings: (guildId, data) => api.patch(`/guilds/${guildId}/settings`, data),
  analytics: (guildId, range = '7d') => api.get(`/guilds/${guildId}/analytics`, { params: { range } }),
  logs: (guildId, params) => api.get(`/guilds/${guildId}/logs`, { params }),
};

// Gaming
export const gamingApi = {
  getSettings: (guildId) => api.get(`/guilds/${guildId}/gaming`),
  updateSettings: (guildId, data) => api.patch(`/guilds/${guildId}/gaming`, data),
  leaderboard: (guildId, params) => api.get(`/guilds/${guildId}/leaderboard`, { params }),
  players: (guildId, params) => api.get(`/guilds/${guildId}/players`, { params }),
  gameHistory: (guildId, params) => api.get(`/guilds/${guildId}/game-history`, { params }),
};

// Moderation & AutoMod
export const moderationApi = {
  getSettings: (guildId) => api.get(`/guilds/${guildId}/moderation`),
  updateSettings: (guildId, data) => api.patch(`/guilds/${guildId}/moderation`, data),
  getAutomod: (guildId) => api.get(`/guilds/${guildId}/automod`),
  updateAutomod: (guildId, data) => api.patch(`/guilds/${guildId}/automod`, data),
  logs: (guildId, params) => api.get(`/guilds/${guildId}/moderation/logs`, { params }),
  warnings: (guildId, params) => api.get(`/guilds/${guildId}/moderation/warnings`, { params }),
};

// Economy
export const economyApi = {
  getSettings: (guildId) => api.get(`/guilds/${guildId}/economy`),
  updateSettings: (guildId, data) => api.patch(`/guilds/${guildId}/economy`, data),
  transactions: (guildId, params) => api.get(`/guilds/${guildId}/transactions`, { params }),
  shop: (guildId) => api.get(`/guilds/${guildId}/shop`),
  wallets: (guildId, params) => api.get(`/guilds/${guildId}/economy/wallets`, { params }),
  adjustBalance: (guildId, userId, data) => api.patch(`/guilds/${guildId}/economy/wallets/${userId}`, data),
};

// Community (Tickets, Giveaways, Polls, Suggestions, Events)
export const ticketsApi = {
  list: (guildId, params) => api.get(`/guilds/${guildId}/tickets`, { params }),
  getSettings: (guildId) => api.get(`/guilds/${guildId}/tickets/settings`),
  updateSettings: (guildId, data) => api.patch(`/guilds/${guildId}/tickets/settings`, data),
  createCategory: (guildId, data) => api.post(`/guilds/${guildId}/tickets/categories`, data),
  update: (guildId, ticketId, data) => api.patch(`/guilds/${guildId}/tickets/${ticketId}`, data),
};

export const giveawaysApi = {
  list: (guildId, params) => api.get(`/guilds/${guildId}/giveaways`, { params }),
  update: (guildId, giveawayId, data) => api.patch(`/guilds/${guildId}/giveaways/${giveawayId}`, data),
};

export const communityApi = {
  polls: (guildId, params) => api.get(`/guilds/${guildId}/polls`, { params }),
  createPoll: (guildId, data) => api.post(`/guilds/${guildId}/polls`, data),
  suggestions: (guildId, params) => api.get(`/guilds/${guildId}/suggestions`, { params }),
  reviewSuggestion: (guildId, suggestionId, data) =>
    api.patch(`/guilds/${guildId}/suggestions/${suggestionId}`, data),
  events: (guildId) => api.get(`/guilds/${guildId}/events`),
  createEvent: (guildId, data) => api.post(`/guilds/${guildId}/events`, data),
};

export default api;
