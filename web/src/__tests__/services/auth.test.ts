import { describe, it, expect, vi, beforeEach } from "vitest";
import { authService } from "@/services/auth";
import { axiosInstance } from "@/services/api";

vi.mock("@/services/api", () => ({
  axiosInstance: {
    post: vi.fn(),
    put: vi.fn(),
    get: vi.fn(),
  },
}));

describe("Auth Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock localStorage
    Object.defineProperty(window, "localStorage", {
      value: {
        getItem: vi.fn(() => null),
        setItem: vi.fn(),
        removeItem: vi.fn(),
        clear: vi.fn(),
      },
      writable: true,
    });
  });

  it("login should call API and return auth response", async () => {
    const mockResponse = {
      data: {
        success: true,
        data: {
          accessToken: "access-token",
          refreshToken: "refresh-token",
          userId: 1,
          email: "john@example.com",
          fullName: "John Doe",
          roles: ["CUSTOMER"],
        },
      },
    };
    vi.mocked(axiosInstance.post).mockResolvedValue(mockResponse);

    const result = await authService.login("john@example.com", "password123");

    expect(axiosInstance.post).toHaveBeenCalledWith("/auth/login", {
      email: "john@example.com",
      password: "password123",
    });
    expect(result.accessToken).toBe("access-token");
    expect(result.refreshToken).toBe("refresh-token");
    expect(result.userId).toBe(1);
  });

  it("register should call API and return auth response", async () => {
    const mockResponse = {
      data: {
        success: true,
        data: {
          accessToken: "access-token",
          refreshToken: "refresh-token",
          userId: 1,
          email: "john@example.com",
          fullName: "John Doe",
          roles: ["CUSTOMER"],
        },
      },
    };
    vi.mocked(axiosInstance.post).mockResolvedValue(mockResponse);

    const result = await authService.register({
      firstName: "John",
      lastName: "Doe",
      email: "john@example.com",
      password: "password123",
    });

    expect(axiosInstance.post).toHaveBeenCalledWith("/auth/register", {
      firstName: "John",
      lastName: "Doe",
      email: "john@example.com",
      password: "password123",
    });
    expect(result.email).toBe("john@example.com");
  });

  it("getProfile should call API and return user profile", async () => {
    const mockResponse = {
      data: {
        success: true,
        data: {
          id: 1,
          firstName: "John",
          lastName: "Doe",
          email: "john@example.com",
          fullName: "John Doe",
          roles: ["CUSTOMER"],
        },
      },
    };
    vi.mocked(axiosInstance.get).mockResolvedValue(mockResponse);

    const result = await authService.getProfile();

    expect(axiosInstance.get).toHaveBeenCalledWith("/user/profile");
    expect(result.fullName).toBe("John Doe");
  });
});
