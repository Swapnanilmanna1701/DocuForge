const TOKEN_KEY = "aspir_auth_token";

export function setAuthToken(token: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(TOKEN_KEY, token);
  }
}

export function getAuthToken(): string | null {
  if (typeof window !== "undefined") {
    return localStorage.getItem(TOKEN_KEY);
  }
  return null;
}

export function removeAuthToken(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function isAuthenticated(): boolean {
  return !!getAuthToken();
}

// Add auth header to requests
export function getAuthHeaders(): Record<string, string> {
  const token = getAuthToken();
  if (token) {
    return {
      "Authorization": `Bearer ${token}`,
    };
  }
  return {};
}

// Utility to check if a token is expired
export function isTokenExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Date.now() / 1000;
    return payload.exp < currentTime;
  } catch (error) {
    return true; // If we can't parse the token, consider it expired
  }
}

// Auto-refresh token functionality
export function shouldRefreshToken(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Date.now() / 1000;
    const timeUntilExpiry = payload.exp - currentTime;
    // Refresh if token expires in less than 1 hour
    return timeUntilExpiry < 3600;
  } catch (error) {
    return false;
  }
}

// Format user display name
export function formatUserName(user: { fullName?: string; username: string }): string {
  return user.fullName || user.username;
}

// Get user initials for avatar
export function getUserInitials(user: { fullName?: string; username: string }): string {
  if (user.fullName) {
    return user.fullName
      .split(" ")
      .map(name => name.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }
  return user.username.charAt(0).toUpperCase();
}

// Validate email format
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Validate password strength
export function validatePassword(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  
  if (password.length < 8) {
    errors.push("Password must be at least 8 characters long");
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push("Password must contain at least one uppercase letter");
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push("Password must contain at least one lowercase letter");
  }
  
  if (!/\d/.test(password)) {
    errors.push("Password must contain at least one number");
  }
  
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push("Password must contain at least one special character");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// Generate a secure random password
export function generateSecurePassword(length: number = 12): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()";
  let password = "";
  
  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return password;
}

// Handle auth errors consistently
export function handleAuthError(error: any): string {
  if (error.message?.includes("401")) {
    return "Invalid email or password";
  }
  if (error.message?.includes("403")) {
    return "Access denied. Please check your permissions.";
  }
  if (error.message?.includes("429")) {
    return "Too many attempts. Please try again later.";
  }
  if (error.message?.includes("network")) {
    return "Network error. Please check your connection.";
  }
  
  return error.message || "An unexpected error occurred";
}

// Session management
export function getSessionInfo() {
  const token = getAuthToken();
  if (!token) {
    return null;
  }

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return {
      userId: payload.userId,
      email: payload.email,
      username: payload.username,
      expiresAt: new Date(payload.exp * 1000),
      issuedAt: new Date(payload.iat * 1000),
    };
  } catch (error) {
    return null;
  }
}

// Clear all user data on logout
export function clearAllUserData(): void {
  removeAuthToken();
  
  // Clear other localStorage items if any
  if (typeof window !== "undefined") {
    // Remove any cached user preferences
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith("aspir_")) {
        localStorage.removeItem(key);
      }
    });
  }
}
