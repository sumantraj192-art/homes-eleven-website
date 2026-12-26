import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db.js';
import { Admin } from '../models/Admin.js';

const BCRYPT_COST = 12;

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';

  if (!email || !password) {
    throw new Error(
      'ADMIN_EMAIL and ADMIN_PASSWORD must be set in server/.env before running seedAdmin.'
    );
  }

  if (password.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters long.');
  }

  await connectDB();

  const existing = await Admin.findOne({ email });
  if (existing) {
    console.log(`[seedAdmin] Admin already exists for ${email} — skipping.`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  await Admin.create({
    email,
    passwordHash,
    role: 'superadmin',
  });

  console.log(`[seedAdmin] Created admin account for ${email}.`);
}

seedAdmin()
  .catch((error) => {
    console.error('[seedAdmin] Failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDB();
  });
