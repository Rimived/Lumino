import type { ApiResponse } from "@/types";

/**
 * Extracts the data payload from a standardized API response.
 * The backend returns: { success, data, message, timestamp, traceId }
 */
export function extractApiData<T>(response: any): T {
  if (response && response.success !== undefined) {
    return response.data;
  }
  return response;
}

/**
 * Checks if an API response was successful.
 */
export function isApiSuccess(response: any): boolean {
  return response?.success === true;
}

/**
 * Extracts the error message from an API response.
 */
export function extractApiError(response: any): string {
  if (response && response.message) {
    return response.message;
  }
  return "An unexpected error occurred";
}
