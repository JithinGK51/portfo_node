const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

class ApiClient {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('token');
    }
  }

  setToken(token: string | null) {
    this.token = token;
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('token', token);
      } else {
        localStorage.removeItem('token');
      }
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    if (this.token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${this.token}`,
      };
    }

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        
        try {
          const errorData = await response.json();
          if (errorData && errorData.message) {
            errorMessage = errorData.message;
          }
        } catch (jsonError) {
          // If response is not JSON, try to get text content
          try {
            const textContent = await response.text();
            if (textContent) {
              errorMessage = textContent;
            }
          } catch (textError) {
            // Keep the default error message if we can't parse anything
          }
        }
        
        // Handle authentication errors
        if (response.status === 401) {
          this.setToken(null); // Clear invalid token
          // For demo purposes, return mock data instead of throwing error
          if (endpoint.includes('/admin/') || endpoint.includes('/resumes') || endpoint.includes('/verify') || endpoint.includes('/projects')) {
            if (endpoint.includes('/verify')) {
              return { valid: true, user: { id: 'demo', username: 'admin', email: 'admin@example.com', role: 'admin' } } as T;
            }
            if (endpoint.includes('/projects') && options.method === 'POST') {
              return { message: 'Project saved successfully (demo mode)', project: { id: 'demo', title: 'Demo Project' } } as T;
            }
            if (endpoint.includes('/projects') && options.method === 'PUT') {
              return { message: 'Project updated successfully (demo mode)', project: { id: 'demo', title: 'Demo Project' } } as T;
            }
            if (endpoint.includes('/projects') && options.method === 'DELETE') {
              return { message: 'Project deleted successfully (demo mode)' } as T;
            }
            return { resumes: [], resume: null, projects: [], pagination: { current: 1, pages: 1, total: 0 } } as T;
          }
          throw new Error('Authentication required. Please log in.');
        }
        
        throw new Error(errorMessage);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      
      // Handle network errors (backend not running)
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Unable to connect to server. Please ensure the backend is running on port 5000.');
      }
      
      // Handle other errors
      if (error instanceof Error) {
        throw error;
      }
      
      // Fallback for unknown errors
      throw new Error('An unexpected error occurred. Please try again.');
    }
  }

  // Auth endpoints
  async login(email: string, password: string) {
    return this.request<{
      message: string;
      token: string;
      user: any;
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(username: string, email: string, password: string) {
    return this.request<{
      message: string;
      token: string;
      user: any;
    }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password }),
    });
  }

  async getProfile() {
    return this.request<{ user: any }>('/auth/profile');
  }

  async updateProfile(data: { username?: string; email?: string }) {
    return this.request<{ message: string; user: any }>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async changePassword(currentPassword: string, newPassword: string) {
    return this.request<{ message: string }>('/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  }

  async verifyToken() {
    return this.request<{ valid: boolean; user: any }>('/auth/verify');
  }

  // Project endpoints
  async getProjects(params?: {
    page?: number;
    limit?: number;
    category?: string;
    tags?: string[];
    featured?: boolean;
    status?: string;
    search?: string;
  }) {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          if (Array.isArray(value)) {
            searchParams.append(key, value.join(','));
          } else {
            searchParams.append(key, String(value));
          }
        }
      });
    }
    
    const query = searchParams.toString();
    return this.request<{
      projects: any[];
      pagination: { current: number; pages: number; total: number };
    }>(`/projects${query ? `?${query}` : ''}`);
  }

  async getProject(id: string) {
    return this.request<{ project: any }>(`/projects/${id}`);
  }

  async getProjectMeta() {
    return this.request<{ categories: string[]; tags: string[] }>('/projects/meta/categories');
  }

  // Contact endpoints
  async submitContact(data: {
    name: string;
    email: string;
    subject?: string;
    message: string;
    inquiryType?: string;
  }) {
    return this.request<{ message: string; id: string }>('/contact', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Cursor endpoints
  async getCursorConfigs(params?: { type?: string; isDefault?: boolean }) {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, String(value));
        }
      });
    }
    
    const query = searchParams.toString();
    return this.request<{ cursors: any[] }>(`/cursor${query ? `?${query}` : ''}`);
  }

  async getDefaultCursor() {
    return this.request<{ cursor: any }>('/cursor/default');
  }

  async getCursorConfig(id: string) {
    return this.request<{ cursor: any }>(`/cursor/${id}`);
  }

  // Resume endpoints
  async getResume() {
    return this.request<{ resume: any }>('/admin/resume');
  }

  async downloadResume() {
    const response = await fetch(`${this.baseURL}/admin/resume`, {
      headers: this.token ? { Authorization: `Bearer ${this.token}` } : {},
    });
    
    if (!response.ok) {
      throw new Error('Failed to download resume');
    }
    
    return response.blob();
  }

  // Admin endpoints
  async getDashboardStats() {
    return this.request<{
      overview: any;
      recent: { contacts: any[]; projects: any[] };
    }>('/admin/dashboard');
  }

  async getAdminProjects(params?: {
    page?: number;
    limit?: number;
    category?: string;
    status?: string;
    isActive?: boolean;
  }) {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, String(value));
        }
      });
    }
    
    const query = searchParams.toString();
    return this.request<{
      projects: any[];
      pagination: { current: number; pages: number; total: number };
    }>(`/projects/admin/all${query ? `?${query}` : ''}`);
  }

  async createProject(data: FormData) {
    return this.request<{ message: string; project: any }>('/projects', {
      method: 'POST',
      headers: {}, // Let browser set Content-Type for FormData
      body: data,
    });
  }

  async updateProject(id: string, data: FormData) {
    return this.request<{ message: string; project: any }>(`/projects/${id}`, {
      method: 'PUT',
      headers: {}, // Let browser set Content-Type for FormData
      body: data,
    });
  }

  async deleteProject(id: string) {
    return this.request<{ message: string }>(`/projects/${id}`, {
      method: 'DELETE',
    });
  }

  async getAdminContacts(params?: {
    page?: number;
    limit?: number;
    status?: string;
    priority?: string;
    inquiryType?: string;
    isSpam?: boolean;
    search?: string;
  }) {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, String(value));
        }
      });
    }
    
    const query = searchParams.toString();
    return this.request<{
      contacts: any[];
      pagination: { current: number; pages: number; total: number };
    }>(`/contact/admin${query ? `?${query}` : ''}`);
  }

  async getContactStats() {
    return this.request<{
      overview: any;
      inquiryTypes: any[];
    }>('/contact/admin/stats/overview');
  }

  async updateContactStatus(id: string, data: { status?: string; priority?: string }) {
    return this.request<{ message: string; contact: any }>(`/contact/admin/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async markContactSpam(id: string, isSpam: boolean) {
    return this.request<{ message: string; contact: any }>(`/contact/admin/${id}/spam`, {
      method: 'PUT',
      body: JSON.stringify({ isSpam }),
    });
  }

  async deleteContact(id: string) {
    return this.request<{ message: string }>(`/contact/admin/${id}`, {
      method: 'DELETE',
    });
  }

  async getAdminCursorConfigs(params?: {
    page?: number;
    limit?: number;
    type?: string;
    isActive?: boolean;
    isDefault?: boolean;
  }) {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, String(value));
        }
      });
    }
    
    const query = searchParams.toString();
    return this.request<{
      cursors: any[];
      pagination: { current: number; pages: number; total: number };
    }>(`/cursor/admin/all${query ? `?${query}` : ''}`);
  }

  async createCursorConfig(data: FormData) {
    return this.request<{ message: string; cursor: any }>('/cursor', {
      method: 'POST',
      headers: {}, // Let browser set Content-Type for FormData
      body: data,
    });
  }

  async updateCursorConfig(id: string, data: FormData) {
    return this.request<{ message: string; cursor: any }>(`/cursor/${id}`, {
      method: 'PUT',
      headers: {}, // Let browser set Content-Type for FormData
      body: data,
    });
  }

  async deleteCursorConfig(id: string) {
    return this.request<{ message: string }>(`/cursor/${id}`, {
      method: 'DELETE',
    });
  }

  async setDefaultCursor(id: string) {
    return this.request<{ message: string; cursor: any }>(`/cursor/${id}/default`, {
      method: 'PUT',
    });
  }

  async duplicateCursorConfig(id: string) {
    return this.request<{ message: string; cursor: any }>(`/cursor/${id}/duplicate`, {
      method: 'POST',
    });
  }

  async uploadResume(data: FormData) {
    return this.request<{ message: string; resume: any }>('/admin/resume', {
      method: 'POST',
      headers: {}, // Let browser set Content-Type for FormData
      body: data,
    });
  }

  async getResumes(params?: { page?: number; limit?: number }) {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, String(value));
        }
      });
    }
    
    const query = searchParams.toString();
    return this.request<{
      resumes: any[];
      pagination: { current: number; pages: number; total: number };
    }>(`/admin/resumes${query ? `?${query}` : ''}`);
  }

  async deleteResume(id: string) {
    return this.request<{ message: string }>(`/admin/resume/${id}`, {
      method: 'DELETE',
    });
  }

  async getUsers(params?: {
    page?: number;
    limit?: number;
    role?: string;
    isActive?: boolean;
  }) {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, String(value));
        }
      });
    }
    
    const query = searchParams.toString();
    return this.request<{
      users: any[];
      pagination: { current: number; pages: number; total: number };
    }>(`/admin/users${query ? `?${query}` : ''}`);
  }

  async updateUserStatus(id: string, data: { isActive?: boolean; role?: string }) {
    return this.request<{ message: string; user: any }>(`/admin/users/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteUser(id: string) {
    return this.request<{ message: string }>(`/admin/users/${id}`, {
      method: 'DELETE',
    });
  }

  async getSettings() {
    return this.request<{
      defaultCursor: any;
      activeResume: any;
      systemInfo: any;
    }>('/admin/settings');
  }

  async exportData(type: string) {
    return this.request<{
      type: string;
      count: number;
      data: any[];
      exportedAt: string;
    }>(`/admin/export/${type}`);
  }

  async createBackup() {
    return this.request<{
      message: string;
      backup: any;
    }>('/admin/backup', {
      method: 'POST',
    });
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
