import { axiosInstance } from "@/services/api";

/**
 * Tests the connection to the backend API.
 * Returns true if the backend is reachable and responding.
 */
export async function testBackendConnection(): Promise<{
  connected: boolean;
  status: number | null;
  message: string;
}> {
  try {
    const response = await axiosInstance.get("/products", {
      params: { page: 0, size: 1 },
    });
    return {
      connected: true,
      status: response.status,
      message: "Backend is reachable",
    };
  } catch (error: any) {
    return {
      connected: false,
      status: error.response?.status || null,
      message: error.message || "Failed to connect to backend",
    };
  }
}

/**
 * Validates the frontend environment configuration.
 */
export function validateEnvironment(): {
  valid: boolean;
  issues: string[];
} {
  const issues: string[] = [];

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    issues.push("NEXT_PUBLIC_API_URL is not set");
  } else if (!apiUrl.startsWith("http")) {
    issues.push("NEXT_PUBLIC_API_URL must be a valid HTTP URL");
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (!siteUrl) {
    issues.push("NEXT_PUBLIC_SITE_URL is not set");
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}
