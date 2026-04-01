import { User } from '../models';
import { IJWTPayload, UserRole } from '../types';
import { generateToken } from '../utils/jwt';

/**
 * Authentication Service
 * Handles business logic for user authentication and registration
 */

/**
 * Register a new user
 * @param email - User email
 * @param password - User password (plain text, will be hashed)
 * @param name - User full name
 * @param role - User role (INTERVIEWER or CANDIDATE)
 * @returns Object containing user data and JWT token
 */
export const registerUser = async (
  email: string,
  password: string,
  name: string,
  role: UserRole
) => {
  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new Error('Email already registered');
  }

  // Create new user
  const user = new User({
    email,
    password,
    name,
    role,
  });

  await user.save();

  // Generate JWT token
  const payload: IJWTPayload = {
    userId: user._id.toString(),
    email: user.email,
    role: user.role,
  };

  const token = generateToken(payload);

  // Return user data (password excluded by toJSON method)
  return {
    user: user.toJSON(),
    token,
  };
};

/**
 * Login existing user
 * @param email - User email
 * @param password - User password (plain text)
 * @returns Object containing user data and JWT token
 */
export const loginUser = async (email: string, password: string) => {
  // Find user with password field included
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    throw new Error('Invalid email or password');
  }

  // Verify password
  const isPasswordValid = await user.comparePassword(password);

  if (!isPasswordValid) {
    throw new Error('Invalid email or password');
  }

  // Generate JWT token
  const payload: IJWTPayload = {
    userId: user._id.toString(),
    email: user.email,
    role: user.role,
  };

  const token = generateToken(payload);

  // Return user data (password excluded by toJSON method)
  return {
    user: user.toJSON(),
    token,
  };
};

/**
 * Get user profile by ID
 * @param userId - User ID
 * @returns User data
 */
export const getUserProfile = async (userId: string) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new Error('User not found');
  }

  return user.toJSON();
};
