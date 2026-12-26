import jwt from 'jsonwebtoken';
import { AUTH_COOKIE_NAME, getJwtSecret } from '../middleware/authMiddleware.js';

function getCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 24 * 60 * 60 * 1000, // 1 day
    path: '/',
  };
}

function getConfiguredAdmin() {
  const email = (process.env.ADMIN_EMAIL || 'Homeseleven07@gmail.com')
    .trim()
    .toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'HomesEleven@123';
  return { email, password };
}

export async function login(req, res, next) {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const configured = getConfiguredAdmin();
    if (email !== configured.email || password !== configured.password) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { sub: 'admin-local', email: configured.email, role: 'superadmin' },
      getJwtSecret(),
      { expiresIn: '1d' }
    );

    res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());

    return res.status(200).json({
      admin: {
        id: 'admin-local',
        email: configured.email,
        role: 'superadmin',
      },
    });
  } catch (error) {
    return next(error);
  }
}

export function logout(req, res) {
  res.clearCookie(AUTH_COOKIE_NAME, {
    ...getCookieOptions(),
    maxAge: 0,
  });
  return res.status(200).json({ message: 'Logged out successfully.' });
}

export function getMe(req, res) {
  return res.status(200).json({
    admin: {
      id: req.admin._id,
      email: req.admin.email,
      role: req.admin.role,
    },
  });
}
