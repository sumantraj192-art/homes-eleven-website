import jwt from 'jsonwebtoken';
import { Admin } from '../models/Admin.js';

export const AUTH_COOKIE_NAME = 'he_token';

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not configured.');
  }
  return secret;
}

export async function protect(req, res, next) {
  try {
    let token = req.cookies?.[AUTH_COOKIE_NAME];

    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.slice(7).trim();
    }

    if (!token) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const admin = await Admin.findById(decoded.sub).select('-passwordHash');

    if (!admin) {
      return res.status(401).json({ error: 'Admin account no longer exists.' });
    }

    req.admin = admin;
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Invalid or expired authentication token.' });
    }
    return next(error);
  }
}
