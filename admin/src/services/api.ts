import axios, { AxiosInstance, InternalAxiosRequestConfig } from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

class AdminApiClient {
  private client: AxiosInstance;
  private refreshPromise: Promise<string> | null = null;
  private isRefreshing = false;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        "Content-Type": "application/json",
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = this.getAccessToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    this.client.interceptors.response.use(
      (response) => response,
      async (error: any) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
          if (!this.isRefreshing) {
            this.isRefreshing = true;
            this.refreshPromise = this.refreshAccessToken();
          }
          try {
            const newToken = await this.refreshPromise;
            originalRequest._retry = true;
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return this.client(originalRequest);
          } catch {
            this.clearTokens();
            if (typeof window !== "undefined") {
              window.location.href = "/login";
            }
          } finally {
            this.isRefreshing = false;
            this.refreshPromise = null;
          }
        }
        return Promise.reject(error);
      }
    );
  }

  private getAccessToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("lumina_admin_access_token");
  }

  private getRefreshToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("lumina_admin_refresh_token");
  }

  private async refreshAccessToken(): Promise<string> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) throw new Error("No refresh token");
    const response = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
    const data = response.data;
    if (data.success && data.data?.accessToken) {
      this.setTokens(data.data.accessToken, data.data.refreshToken);
      return data.data.accessToken;
    }
    throw new Error("Token refresh failed");
  }

  setTokens(accessToken: string, refreshToken: string) {
    if (typeof window === "undefined") return;
    localStorage.setItem("lumina_admin_access_token", accessToken);
    localStorage.setItem("lumina_admin_refresh_token", refreshToken);
  }

  clearTokens() {
    if (typeof window === "undefined") return;
    localStorage.removeItem("lumina_admin_access_token");
    localStorage.removeItem("lumina_admin_refresh_token");
  }

  isAuthenticated(): boolean {
    if (typeof window === "undefined") return false;
    return !!localStorage.getItem("lumina_admin_access_token");
  }

  getClient(): AxiosInstance {
    return this.client;
  }
}

export const adminApiClient = new AdminApiClient();
export const axiosInstance = adminApiClient.getClient();

export const queryKeys = {
  dashboard: ["dashboard"],
  stats: ["stats"],
  sales: ["sales"],
  products: ["products"],
  product: (id: number) => ["product", id],
  orders: ["orders"],
  order: (id: number) => ["order", id],
  customers: ["customers"],
  customer: (id: number) => ["customer", id],
  coupons: ["coupons"],
  coupon: (id: number) => ["coupon", id],
} as const;
