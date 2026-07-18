import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'thangam_secret_developer_key_2026';

export interface UserPayload {
  id: string;
  name: string;
  phone: string;
}

/**
 * Generate a JSON Web Token for the authenticated user session.
 * Token expires in 7 days.
 */
export const generateToken = (payload: UserPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
};

/**
 * Verify a JWT and decode its payload.
 */
export const verifyToken = (token: string): UserPayload => {
  return jwt.verify(token, JWT_SECRET) as UserPayload;
};

/**
 * Express Middleware to protect secure API endpoints.
 * Extracts the token from the 'Authorization' bearer header.
 */
export const authenticateToken = (req: any, res: any, next: () => void): void => {
  const authHeader = req.headers['authorization'];
  // Expecting format: 'Bearer <TOKEN>'
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({ 
      success: false, 
      error: "Access Denied: Missing authentication token in request headers." 
    });
    return;
  }

  try {
    const decoded = verifyToken(token);
    req.user = decoded; // Attach user payload to request
    next();
  } catch (err: any) {
    console.error('[Auth Middleware] Invalid token verification failed:', err.message);
    res.status(403).json({ 
      success: false, 
      error: "Access Forbidden: Token is invalid, expired, or tampered with." 
    });
  }
};
