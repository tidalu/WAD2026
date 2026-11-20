import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import Database from 'better-sqlite3';
import { AppError } from '../error';
import * as users from '../repositories/userRepository';
import type { UserRow, PublicUser } from '../repositories/userRepository';

const DUMMY_HASH = bcrypt.hashSync('dummy-password', 10);

export async function register(
  input: { name: string; email: string; password: string },
): Promise<PublicUser> {
  const hash = await bcrypt.hash(input.password, 10);
  try {
    const id = users.insert({ name: input.name, email: input.email, hash, role: 'staff' });
    return users.toPublic(users.findById(id) as UserRow);
  } catch (e) {
    if (e instanceof Database.SqliteError && e.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      throw new AppError(409, 'EMAIL_TAKEN', 'Email is already registered');
    }
    throw e;
  }
}

export async function login(email: string, password: string) {
  const user = users.findByEmail(email);
  // always run bcrypt, so response time does not reveal whether the email exists
  const match = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);
  if (!user || !user.is_active || !match) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }
  const token = jwt.sign({}, process.env.JWT_SECRET as string, {
    subject: String(user.id),
    expiresIn: '1h',
  });
  return { token, user: users.toPublic(user) };
}