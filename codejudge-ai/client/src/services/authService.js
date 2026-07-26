import api from './api';

const TOKEN_KEY = 'cj_token';

const authService = {
  async register({ name, email, password }) {
    const { data } = await api.post('/auth/register', { name, email, password });
    localStorage.setItem(TOKEN_KEY, data.token);
    return data.user;
  },

  async login({ email, password }) {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem(TOKEN_KEY, data.token);
    return data.user;
  },

  async logout() {
    try {
      await api.post('/auth/logout');
    } finally {
      localStorage.removeItem(TOKEN_KEY);
    }
  },

  async getMe() {
    const { data } = await api.get('/auth/me');
    return data.user;
  },

  async updateProfile(updates) {
    const { data } = await api.put('/auth/profile', updates);
    return data.user;
  },

  async changePassword({ currentPassword, newPassword }) {
    const { data } = await api.put('/auth/password', { currentPassword, newPassword });
    localStorage.setItem(TOKEN_KEY, data.token);
    return data.user;
  },

  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  },
};

export default authService;
