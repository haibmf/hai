import { projectId, publicAnonKey } from '../../../utils/supabase/info';

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-f25f69ec`;

export class ApiClient {
  private accessToken: string | null = null;

  setAccessToken(token: string | null) {
    console.log('API - setAccessToken called with:', token ? `Token (${token.substring(0, 30)}...)` : 'null');
    this.accessToken = token;
    if (token) {
      localStorage.setItem('accessToken', token);
      console.log('API - Token saved to localStorage');
    } else {
      localStorage.removeItem('accessToken');
      console.log('API - Token removed from localStorage');
    }
  }

  getAccessToken(): string | null {
    if (!this.accessToken) {
      const storedToken = localStorage.getItem('accessToken');
      if (storedToken) {
        console.log('API - Loading token from localStorage');
        this.accessToken = storedToken;
      } else {
        console.log('API - No token found in localStorage');
      }
    }
    return this.accessToken;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const token = this.getAccessToken();
    
    console.log(`API - Request to ${endpoint}:`, {
      hasToken: !!token,
      tokenPreview: token ? `${token.substring(0, 20)}...` : 'null'
    });
    
    // For protected endpoints, ensure we have a valid token
    const isProtectedEndpoint = !endpoint.includes('/auth/signin') && !endpoint.includes('/auth/signup') && !endpoint.includes('/health');
    
    if (isProtectedEndpoint && !token) {
      console.error('No access token available for protected endpoint:', endpoint);
      throw new Error('Authentication required. Please sign in again.');
    }
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options.headers as Record<string, string>,
    };

    // Only add Authorization header if we have a token
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
      console.log(`API - Authorization header added for ${endpoint}`);
    } else {
      // For public endpoints, use the anon key
      headers['Authorization'] = `Bearer ${publicAnonKey}`;
      console.log(`API - Using anon key for ${endpoint}`);
    }

    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
      });

      console.log(`API - Response from ${endpoint}: ${response.status} ${response.statusText}`);

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`API Error [${response.status}] ${endpoint}:`, errorText);
        
        // If we get 401, clear the invalid token
        if (response.status === 401) {
          console.log('Received 401, clearing invalid token');
          this.setAccessToken(null);
        }
        
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: errorText || 'Request failed' };
        }
        
        throw new Error(errorData.error || errorData.message || `Request failed with status ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error(`Request failed for ${endpoint}:`, error);
      throw error;
    }
  }

  // Auth
  async signup(data: { email: string; password: string; name: string; location: string; sports: string[]; skillLevel: string }) {
    const result = await this.request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return result;
  }

  async signin(email: string, password: string) {
    console.log('API - Signing in user:', email);
    const result = await this.request('/auth/signin', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    console.log('API - Signin response:', { 
      hasAccessToken: !!result.accessToken,
      userId: result.userId 
    });
    if (result.accessToken) {
      console.log('API - Storing access token in localStorage');
      this.setAccessToken(result.accessToken);
      console.log('API - Token stored successfully');
    } else {
      console.error('API - No access token received from server!');
    }
    return result;
  }

  async signout() {
    this.setAccessToken(null);
  }

  // Profile
  async getProfile() {
    return this.request('/profile');
  }

  async updateProfile(updates: any) {
    return this.request('/profile', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async uploadProfilePicture(file: File) {
    const token = this.getAccessToken();
    
    console.log('Upload starting...', {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      hasToken: !!token
    });

    if (!token) {
      throw new Error('No authentication token found. Please sign in again.');
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${API_BASE}/profile/picture`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      console.log('Upload response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Upload error response:', errorText);
        
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: errorText || 'Upload failed' };
        }
        
        throw new Error(errorData.error || `Upload failed with status ${response.status}`);
      }

      const result = await response.json();
      console.log('Upload successful:', result);
      return result;
    } catch (error) {
      console.error('Upload exception:', error);
      throw error;
    }
  }

  // Discovery
  async getDiscoveryUsers() {
    return this.request('/discover');
  }

  // Swipes
  async swipe(targetUserId: string, action: 'like' | 'pass') {
    return this.request('/swipe', {
      method: 'POST',
      body: JSON.stringify({ targetUserId, action }),
    });
  }

  // Matches
  async getMatches() {
    return this.request('/matches');
  }
}

export const api = new ApiClient();