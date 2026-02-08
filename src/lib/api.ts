// API client using Fetch API
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export interface ApiError {
  message: string;
  statusCode?: number;
}

class ApiClient {
  private getAuthToken(): string | null {
    return localStorage.getItem('token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<T> {
    const token = this.getAuthToken();
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error: ApiError = await response.json().catch(() => ({
        message: response.statusText,
      }));
      error.statusCode = response.status;
      throw error;
    }

    return response.json();
  }

  // Auth
  async register(data: { name: string; email: string; password: string }) {
    return this.request<{ user: any; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async login(data: { email: string; password: string }) {
    return this.request<{ user: any; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getProfile() {
    return this.request<any>('/users/me');
  }

  // Auctions
  async getAuctions(filters?: {
    status?: string;
    category?: string;
    search?: string;
  }) {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.category) params.append('category', filters.category);
    if (filters?.search) params.append('search', filters.search);

    const query = params.toString();
    return this.request<any[]>(`/auctions${query ? `?${query}` : ''}`);
  }

  async getFeaturedAuctions() {
    return this.request<any[]>('/auctions/featured');
  }

  async getEndingSoonAuctions() {
    return this.request<any[]>('/auctions/ending-soon');
  }

  async getAuction(id: string) {
    return this.request<any>(`/auctions/${id}`);
  }

  async createAuction(data: {
    title: string;
    description: string;
    images: File[];
    category: string;
    startingPrice: number;
    minIncrement: number;
    durationHours: number;
  }) {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    formData.append('category', data.category);
    formData.append('startingPrice', data.startingPrice.toString());
    formData.append('minIncrement', data.minIncrement.toString());
    formData.append('durationHours', data.durationHours.toString());

    data.images.forEach((file) => {
      formData.append('images', file);
    });

    const token = this.getAuthToken();
    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/auctions`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      const error: ApiError = await response.json().catch(() => ({
        message: response.statusText,
      }));
      error.statusCode = response.status;
      throw error;
    }

    return response.json();
  }

  async getMySellingAuctions() {
    return this.request<any[]>('/auctions/me/selling');
  }

  async getMyBiddingAuctions() {
    return this.request<any[]>('/auctions/me/bidding');
  }

  // Bids
  async createBid(auctionId: string, amount: number) {
    return this.request<any>(`/bids/auction/${auctionId}`, {
      method: 'POST',
      body: JSON.stringify({ amount }),
    });
  }

  async getAuctionBids(auctionId: string) {
    return this.request<any[]>(`/bids/auction/${auctionId}`);
  }
}

export const api = new ApiClient();
