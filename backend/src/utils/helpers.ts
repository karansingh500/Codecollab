import crypto from 'crypto';

/**
 * Utility Functions
 * Common helper functions used across the application
 */

/**
 * Generates a unique session ID
 * Format: 6-character alphanumeric code (uppercase)
 * Example: ABC123
 */
export const generateSessionId = (): string => {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';

  // Use crypto for secure random generation
  const randomBytes = crypto.randomBytes(6);

  for (let i = 0; i < 6; i++) {
    result += characters.charAt(randomBytes[i] % characters.length);
  }

  return result;
};

/**
 * Validates email format
 * @param email - Email address to validate
 * @returns true if valid email format
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Sanitizes user input to prevent injection attacks
 * @param input - User input string
 * @returns Sanitized string
 */
export const sanitizeInput = (input: string): string => {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove angle brackets
    .substring(0, 1000); // Limit length
};

/**
 * Delays execution for specified milliseconds
 * @param ms - Milliseconds to delay
 */
export const delay = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

/**
 * Validates session ID format
 * @param sessionId - Session ID to validate
 * @returns true if valid format
 */
export const isValidSessionId = (sessionId: string): boolean => {
  const sessionIdRegex = /^[A-Z0-9]{6}$/;
  return sessionIdRegex.test(sessionId);
};
