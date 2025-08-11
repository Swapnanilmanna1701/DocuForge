import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User, InsertUser, LoginCredentials } from "@shared/schema";
import { storage } from "../storage";

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_key";
const SALT_ROUNDS = 12;

export interface AuthResult {
  user: Omit<User, "passwordHash">;
  token: string;
}

export async function registerUser(userData: InsertUser): Promise<AuthResult> {
  // Check if user already exists
  const existingUser = await storage.getUserByEmail(userData.email);
  if (existingUser) {
    throw new Error("User with this email already exists");
  }

  const existingUsername = await storage.getUserByUsername(userData.username);
  if (existingUsername) {
    throw new Error("Username already taken");
  }

  // Hash password
  const passwordHash = await bcrypt.hash(userData.password, SALT_ROUNDS);

  // Create user
  const user = await storage.createUser({
    ...userData,
    passwordHash,
  });

  // Log user registration
  await storage.logUserAction({
    userId: user.id,
    action: "user_registered",
    targetType: "user",
    targetId: user.id,
    metadata: {
      email: user.email,
      username: user.username,
    },
  });

  // Generate token
  const token = generateToken(user);

  // Return user without password hash
  const { passwordHash: _, ...userWithoutPassword } = user;

  return {
    user: userWithoutPassword,
    token,
  };
}

export async function loginUser(credentials: LoginCredentials): Promise<AuthResult> {
  // Find user by email
  const user = await storage.getUserByEmail(credentials.email);
  if (!user) {
    throw new Error("Invalid email or password");
  }

  // Check password
  const isValidPassword = await bcrypt.compare(credentials.password, user.passwordHash);
  if (!isValidPassword) {
    throw new Error("Invalid email or password");
  }

  // Log user login
  await storage.logUserAction({
    userId: user.id,
    action: "user_logged_in",
    targetType: "user",
    targetId: user.id,
    metadata: {
      email: user.email,
      loginTime: new Date().toISOString(),
    },
  });

  // Generate token
  const token = generateToken(user);

  // Return user without password hash
  const { passwordHash: _, ...userWithoutPassword } = user;

  return {
    user: userWithoutPassword,
    token,
  };
}

export function generateToken(user: User): string {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      username: user.username,
    },
    JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );
}

export function verifyToken(token: string): { userId: number; email: string; username: string } {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    return {
      userId: decoded.userId,
      email: decoded.email,
      username: decoded.username,
    };
  } catch (error) {
    throw new Error("Invalid or expired token");
  }
}

export async function getUserFromToken(token: string): Promise<Omit<User, "passwordHash"> | null> {
  try {
    const decoded = verifyToken(token);
    const user = await storage.getUser(decoded.userId);
    
    if (!user) {
      return null;
    }

    const { passwordHash: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  } catch (error) {
    return null;
  }
}
