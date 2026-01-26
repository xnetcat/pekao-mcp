/**
 * UUID generation utilities
 */

/**
 * Generate a UUID v4 for X-REQUEST-ID header
 */
export function generateRequestId(): string {
  return crypto.randomUUID();
}

/**
 * Generate an ISO 8601 date-time string
 */
export function generateSendDate(): string {
  return new Date().toISOString();
}
