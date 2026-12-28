import { axiosInstance } from "@/services/api";
import { extractApiData } from "@/lib/api-response";
import type { Address } from "@/types";
import type {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  UserProfileResponse,
  UserUpdateRequest,
  PasswordChangeRequest,
} from "@/types/auth";

const COOKIE_OPTIONS = {
  path: "/",
  maxAge: 60 * 60 * 24 * 7, // 7 days
  sameSite: "lax" as const,
};

function setAuthCookies(accessToken: string, refreshToken: string) {
  if (typeof window === "undefined") return;
  document.cookie = `lumina_access_token=${accessToken}; path=/; max-age=${COOKIE_OPTIONS.maxAge}; sameSite=${COOKIE_OPTIONS.sameSite}`;
  document.cookie = `lumina_refresh_token=${refreshToken}; path=/; max-age=${COOKIE_OPTIONS.maxAge}; sameSite=${COOKIE_OPTIONS.sameSite}`;
}

function clearAuthCookies() {
  if (typeof window === "undefined") return;
  document.cookie = "lumina_access_token=; path=/; max-age=0";
  document.cookie = "lumina_refresh_token=; path=/; max-age=0";
}

export const authService = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await axiosInstance.post("/auth/login", data);
    const result = response.data;

    // Handle standardized API response format
    const authData = result.success ? result.data : result;

    if (authData?.accessToken && authData?.refreshToken) {
      authClientSetTokens(authData.accessToken, authData.refreshToken);
      setAuthCookies(authData.accessToken, authData.refreshToken);
    }

    return authData;
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await axiosInstance.post("/auth/register", data);
    const result = response.data;
    const authData = result.success ? result.data : result;

    if (authData?.accessToken && authData?.refreshToken) {
      authClientSetTokens(authData.accessToken, authData.refreshToken);
      setAuthCookies(authData.accessToken, authData.refreshToken);
    }

    return authData;
  },

  refresh: async (refreshToken: string): Promise<AuthResponse> => {
    const response = await axiosInstance.post("/auth/refresh", { refreshToken });
    const result = response.data;
    const authData = result.success ? result.data : result;

    if (authData?.accessToken && authData?.refreshToken) {
      authClientSetTokens(authData.accessToken, authData.refreshToken);
      setAuthCookies(authData.accessToken, authData.refreshToken);
    }

    return authData;
  },

  getProfile: async (): Promise<UserProfileResponse> => {
    const response = await axiosInstance.get("/user/profile");
    const result = response.data;
    return result.success ? result.data : result;
  },

  updateProfile: async (data: UserUpdateRequest): Promise<UserProfileResponse> => {
    const response = await axiosInstance.put("/user/profile", data);
    const result = response.data;
    return result.success ? result.data : result;
  },

  changePassword: async (data: PasswordChangeRequest): Promise<void> => {
    await axiosInstance.put("/user/change-password", data);
  },

  logout: () => {
    authClientClearTokens();
    clearAuthCookies();
  },

  getAddresses: async (): Promise<Address[]> => {
    const response = await axiosInstance.get("/user/addresses");
    const result = response.data;
    return extractApiData(result);
  },

  addAddress: async (data: Omit<Address, "id" | "fullName" | "isDefault">): Promise<Address> => {
    const response = await axiosInstance.post("/user/addresses", data);
    const result = response.data;
    return extractApiData(result);
  },

  deleteAddress: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/user/addresses/${id}`);
  },
};

function authClientSetTokens(accessToken: string, refreshToken: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem("lumina_access_token", accessToken);
  localStorage.setItem("lumina_refresh_token", refreshToken);
}

function authClientClearTokens() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("lumina_access_token");
  localStorage.removeItem("lumina_refresh_token");
}
