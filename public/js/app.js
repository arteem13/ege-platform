class EgePlatformApp {
  constructor() {
    this.API_BASE = '/api/v1';
    this.authToken = localStorage.getItem('authToken');
    this.currentUser = JSON.parse(localStorage.getItem('userData') || 'null');
    this.init();
  }

  init() {
    this.checkAuth();
    this.setupEventListeners();
  }

  checkAuth() {
    if (this.authToken && this.currentUser) {
      this.showAuthenticatedUI();
    } else {
      this.showLoginUI();
    }
  }

  async apiCall(endpoint, options = {}) {
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(this.authToken && { Authorization: `Bearer ${this.authToken}` }),
        ...options.headers,
      },
      ...options,
    };

    if (config.body && typeof config.body === 'object') {
      config.body = JSON.stringify(config.body);
    }

    try {
      const response = await fetch(`${this.API_BASE}${endpoint}`, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Server error');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      this.showError(error.message);
      throw error;
    }
  }

  async login(email, password) {
    try {
      const data = await this.apiCall('/auth/login', {
        method: 'POST',
        body: { email, password },
      });

      this.authToken = data.token;
      this.currentUser = data.user;

      localStorage.setItem('authToken', this.authToken);
      localStorage.setItem('userData', JSON.stringify(this.currentUser));

      this.showAuthenticatedUI();
      this.showSuccess('Login successful!');

      return data;
    } catch (error) {
      this.showError('Login failed');
      throw error;
    }
  }

  async register(userData) {
    try {
      const data = await this.apiCall('/auth/register', {
        method: 'POST',
        body: userData,
      });

      this.authToken = data.token;
      this.currentUser = data.user;

      localStorage.setItem('authToken', this.authToken);
      localStorage.setItem('userData', JSON.stringify(this.currentUser));

      this.showAuthenticatedUI();
      this.showSuccess('Registration successful!');

      return data;
    } catch (error) {
      this.showError('Registration failed');
      throw error;
    }
  }

  logout() {
    this.authToken = null;
    this.currentUser = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    this.showLoginUI();
    this.showSuccess('Logged out successfully');
  }

  // Folder methods
  async getFolders() {
    return this.apiCall('/folders');
  }

  async getFolder(folderId) {
    return this.apiCall(`/folders/${folderId}`);
  }

  async createFolder(folderData) {
    return this.apiCall('/folders', {
      method: 'POST',
      body: folderData,
    });
  }

  async createLesson(lessonData) {
    return this.apiCall('/folders/lessons', {
      method: 'POST',
      body: lessonData,
    });
  }

  async addTimecode(lessonId, timecodeData) {
    return this.apiCall(`/folders/lessons/${lessonId}/timecodes`, {
      method: 'POST',
      body: timecodeData,
    });
  }

  async makeFolderPublic(folderId) {
    return this.apiCall(`/folders/${folderId}/public`, {
      method: 'POST',
    });
  }

  // UI methods
  showAuthenticatedUI() {
    document.getElementById('loginForm')?.style.display = 'none';
    document.getElementById('mainContent')?.style.display = 'block';
    this.updateUserInfo();
  }

  showLoginUI() {
    document.getElementById('loginForm')?.style.display = 'block';
    document.getElementById('mainContent')?.style.display = 'none';
  }

  updateUserInfo() {
    const userEmail = document.getElementById('userEmail');
    const userRole = document.getElementById('userRole');
    
    if (userEmail && this.currentUser) {
      userEmail.textContent = this.currentUser.email;
    }
    if (userRole && this.currentUser) {
      userRole.textContent = this.currentUser.role === 'admin' ? 'Admin' : 'User';
    }
  }

  showError(message) {
    alert(`Error: ${message}`);
  }

  showSuccess(message) {
    alert(`Success: ${message}`);
  }

  setupEventListeners() {
    // Login form
    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn) {
      loginBtn.addEventListener('click', () => {
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        this.login(email, password);
      });
    }

    // Register form
    const registerBtn = document.getElementById('registerBtn');
    if (registerBtn) {
      registerBtn.addEventListener('click', () => {
        const email = document.getElementById('regEmail').value;
        const password = document.getElementById('regPassword').value;
        const name = document.getElementById('regName').value;
        this.register({ email, password, name });
      });
    }

    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => this.logout());
    }
  }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.app = new EgePlatformApp();
});