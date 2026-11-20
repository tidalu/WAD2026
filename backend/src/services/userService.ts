import bcrypt from 'bcrypt';
import Database from 'better-sqlite3';
import { AppError } from '../error';
import * as users from '../repositories/userRepository';
import type { Role, UserRow, PublicUser } from '../repositories/userRepository';

export function updateProfile(id: number, name: string, email: string): PublicUser {
  try {
    users.updateProfile(id, name, email);
  } catch (e) {
    if (e instanceof Database.SqliteError && e.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      throw new AppError(409, 'EMAIL_TAKEN', 'Email is already registered');
    }
    throw e;
  }
  return users.toPublic(users.findById(id) as UserRow);
}

export async function changePassword(id: number, current: string, next: string): Promise<void> {
  const user = users.findById(id) as UserRow;
  if (!(await bcrypt.compare(current, user.password_hash))) {
    // 400, not 401: the user is still authenticated, they just typed the wrong password
    throw new AppError(400, 'WRONG_PASSWORD', 'Current password is incorrect');
  }
  users.setPasswordHash(id, await bcrypt.hash(next, 10));
}

// Blocking self-changes also protects the last admin: the actor is always an active
// admin, so if they cannot touch themselves, at least one admin always remains.
function assertCanChange(actor: UserRow, targetId: number): void {
  if (actor.id === targetId) {
    throw new AppError(400, 'SELF_CHANGE', 'You cannot change your own role or status');
  }
  if (!users.findById(targetId)) throw new AppError(404, 'NOT_FOUND', 'User not found');
}

export function changeRole(actor: UserRow, id: number, role: Role): PublicUser {
  assertCanChange(actor, id);
  users.setRole(id, role);
  return users.toPublic(users.findById(id) as UserRow);
}

export function setActive(actor: UserRow, id: number, active: boolean): PublicUser {
  assertCanChange(actor, id);
  users.setActive(id, active);
  return users.toPublic(users.findById(id) as UserRow);
}