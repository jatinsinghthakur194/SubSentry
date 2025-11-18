import { projectId, publicAnonKey } from './supabase/info.tsx';
import { Subscription } from '../App';

// Use environment variable if available, otherwise construct from projectId
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || `https://${projectId}.supabase.co`;
const BASE_URL = `${supabaseUrl}/functions/v1/make-server-17478342`;

export class ApiClient {
  private accessToken: string | null = null;

  setAccessToken(token: string | null) {
    this.accessToken = token;
    if (token) {
      localStorage.setItem('subsentry_access_token', token);
    } else {
      localStorage.removeItem('subsentry_access_token');
    }
  }

  getAccessToken(): string | null {
    if (!this.accessToken) {
      this.accessToken = localStorage.getItem('subsentry_access_token');
    }
    return this.accessToken;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const token = this.getAccessToken();
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token || publicAnonKey}`,
      ...options.headers,
    };

    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Request failed' }));
        console.error(`API Error on ${endpoint}:`, error, 'Status:', response.status);
        throw new Error(error.error || error.message || `Request failed with status ${response.status}`);
      }

      return response.json();
    } catch (error: any) {
      console.error(`Network error on ${endpoint}:`, error);
      if (error.message) {
        throw error;
      }
      throw new Error('Network error. Please check your connection and try again.');
    }
  }

  async signup(email: string, password: string, name: string) {
    return this.request('/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
  }

  async getSubscriptions(): Promise<{ subscriptions: Subscription[] }> {
    return this.request('/subscriptions', {
      method: 'GET',
    });
  }

  async createSubscription(subscription: Subscription): Promise<{ subscription: Subscription }> {
    return this.request('/subscriptions', {
      method: 'POST',
      body: JSON.stringify(subscription),
    });
  }

  async updateSubscription(subscription: Subscription): Promise<{ subscription: Subscription }> {
    return this.request(`/subscriptions/${subscription.id}`, {
      method: 'PUT',
      body: JSON.stringify(subscription),
    });
  }

  async deleteSubscription(id: string): Promise<{ success: boolean }> {
    return this.request(`/subscriptions/${id}`, {
      method: 'DELETE',
    });
  }

  async deleteAccount(): Promise<{ success: boolean; message: string }> {
    return this.request('/account', {
      method: 'DELETE',
    });
  }
}

export const apiClient = new ApiClient();
