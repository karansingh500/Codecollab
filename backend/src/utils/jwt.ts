import jwt from 'jsonwebtoken';
import config from '../config';
import { IJWTPayload } from '../types';

/**
 * JWT Utilities
 * Handles token generation and verification for authentication
 */

/**
 * Generates a JWT token for authenticated users
 * @param payload - User data to encode in the token
 * @returns Signed JWT token string
 */
export const generateToken = (payload: IJWTPayload): string => {
  try {
    const token = jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn as any,
    });
    return token;
  } catch (error) {
    throw new Error('Token generation failed');
  }
};

/**
 * Verifies and decodes a JWT token
 * @param token - JWT token string to verify
 * @returns Decoded payload if valid
 * @throws Error if token is invalid or expired
 */
export const verifyToken = (token: string): IJWTPayload => {
  try {
    const decoded = jwt.verify(token, config.jwt.secret) as IJWTPayload;
    return decoded;
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Token has expired');
    } else if (error.name === 'JsonWebTokenError') {
      throw new Error('Invalid token');
    } else {
      throw new Error('Token verification failed');
    }
  }
};

/**
 * Extracts token from Authorization header
 * @param authHeader - Authorization header value
 * @returns Token string or null
 */
export const extractTokenFromHeader = (authHeader: string | undefined): string | null => {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.substring(7); // Remove 'Bearer ' prefix
  return token;
};
