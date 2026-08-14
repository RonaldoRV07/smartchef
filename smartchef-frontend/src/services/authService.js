const API_URL = 'http://localhost:5000/api/auth';
const API_2FA_URL = 'http://localhost:5000/api/2fa';

export const authService = {
  // REGISTER
  async register(userData) {
    const response = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });
    return await response.json();
  },

  // LOGIN
  async login(credentials) {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });
    return await response.json();
  },

  // LOGIN con 2FA
  async loginWith2FA(credentials) {
    const response = await fetch(`${API_2FA_URL}/verify-login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });
    return await response.json();
  },

  // LOGOUT
  logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    window.location.href = '/';
  },

  // Verificar si el usuario está autenticado
  isAuthenticated() {
    return !!localStorage.getItem('authToken');
  },

  // Obtener token del localStorage
  getToken() {
    return localStorage.getItem('authToken');
  },

  // Obtener datos del usuario
  getUser() {
    const userData = localStorage.getItem('user');
    return userData ? JSON.parse(userData) : null;
  },

  // Guardar datos de usuario después del login
  saveUserData(token, user) {
    localStorage.setItem('authToken', token);
    localStorage.setItem('user', JSON.stringify(user));
  },

  // === FUNCIONES 2FA ===

  // Obtener estado de 2FA
  async get2FAStatus() {
    const token = this.getToken();
    const response = await fetch(`${API_2FA_URL}/status`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await response.json();
  },

  // Configurar 2FA
  async setup2FA() {
    const token = this.getToken();
    const response = await fetch(`${API_2FA_URL}/setup`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await response.json();
  },

  // Verificar 2FA
  async verify2FA(verificationToken) {
    const token = this.getToken();
    const response = await fetch(`${API_2FA_URL}/verify`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token: verificationToken }),
    });
    return await response.json();
  },

  // Deshabilitar 2FA
  async disable2FA(password, verificationToken) {
    const token = this.getToken();
    const response = await fetch(`${API_2FA_URL}/disable`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ password, token: verificationToken }),
    });
    return await response.json();
  }
};