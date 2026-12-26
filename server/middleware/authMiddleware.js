import jwt from 'jsonwebtoken';

export const AUTH_COOKIE_NAME = 'he_token';

export function getJwtSecret() {
  return process.env.JWT_SECRET || 'homes-eleven-local-dev-secret-change-in-prod';
}

export function protect(req, res, next) {
  try {
    let token = req.cookies?.[AUTH_COOKIE_NAME];

    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.slice(7).trim();
    }

    if (!token) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    req.admin = {
      _id: decoded.sub,
      email: decoded.email,
      role: decoded.role || 'superadmin',
    };

    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Invalid or expired authentication token.' });
    }
    return next(error);
  }
}
