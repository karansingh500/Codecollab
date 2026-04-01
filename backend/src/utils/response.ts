import { IAPIResponse } from '../types';

/**
 * API Response Utilities
 * Standardized response formatters for consistent API responses
 */

/**
 * Creates a successful API response
 * @param data - The response data payload
 * @param message - Optional success message
 */
export const successResponse = <T>(data: T, message?: string): IAPIResponse<T> => {
  return {
    success: true,
    message: message || 'Success',
    data,
  };
};

/**
 * Creates an error API response
 * @param message - Error message
 * @param errors - Optional array of detailed errors
 */
export const errorResponse = (message: string, errors?: any[]): IAPIResponse => {
  return {
    success: false,
    message,
    errors,
  };
};

/**
 * Creates a validation error response
 * @param errors - Array of validation errors
 */
export const validationErrorResponse = (errors: any[]): IAPIResponse => {
  return {
    success: false,
    message: 'Validation failed',
    errors,
  };
};
