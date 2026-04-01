import { Request, Response, NextFunction } from 'express';
import { extractTokenFromHeader, verifyToken } from '../utils/jwt';
import { errorResponse } from '../utils/response';
import { IJWTPayload, UserRole } from '../types';

/**
 * Extended Request interface with user data
 * Adds authenticated user information to Express Request
 */
export interface AuthRequest extends Request {
  user?: IJWTPayload;
}

/**
 * Authentication Middleware
 * Verifies JWT token and attaches user data to request
 */
export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = extractTokenFromHeader(req.headers.authorization);

    if (!token) {
      res.status(401).json(errorResponse('Authentication required. No token provided.'));
      return;
    }

    // Verify token
    const decoded = verifyToken(token);

    // Attach user data to request
    req.user = decoded;

    next();
  } catch (error: any) {
    res.status(401).json(errorResponse(error.message || 'Authentication failed'));
  }
};

/**
 * Role Authorization Middleware Factory
 * Creates middleware to check if user has required role
 * @param roles - Array of allowed roles
 */
export const authorize = (...roles: UserRole[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json(errorResponse('Authentication required'));
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json(
        errorResponse('Access denied. You do not have permission to perform this action.')
      );
      return;
    }

    next();
  };
};

/**
 * Optional Authentication Middleware
 * Attaches user data if token is present, but doesn't require it
 */
export const optionalAuthenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = extractTokenFromHeader(req.headers.authorization);

    if (token) {
      const decoded = verifyToken(token);
      req.user = decoded;
    }

    next();
  } catch (error) {
    // Continue without authentication if token is invalid
    next();
  }
};
