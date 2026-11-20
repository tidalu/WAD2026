import { db } from '../db/connections';

export type Role = 'staff' | 'technician' | 'admin';
export interface UserRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: Role;
  is_active: 0 | 1;
}
export type PublicUser = Omit<UserRow, 'password_hash'>;

export const findById = (id: number) =>
  db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined;

export const findByEmail = (email: string) =>
  db.prepare('SELECT * FROM users WHERE email = ?').get(email) as UserRow | undefined;

export const findAll = () =>
  db.prepare('SELECT * FROM users ORDER BY id').all() as UserRow[];

export function insert(u: { name: string; email: string; hash: string; role: Role }): number {
  const info = db.prepare(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
  ).run(u.name, u.email, u.hash, u.role);
  return Number(info.lastInsertRowid);
}

export function toPublic(u: UserRow): PublicUser {
  const { password_hash, ...rest } = u;   // the hash never leaves the backend
  return rest;
}


export const updateProfile = (id: number, name: string, email: string) =>
  db.prepare('UPDATE users SET name = ?, email = ? WHERE id = ?').run(name, email, id);

export const setPasswordHash = (id: number, hash: string) =>
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, id);

export const listAll = () =>
  db.prepare('SELECT * FROM users ORDER BY name').all() as UserRow[];

export const setRole = (id: number, role: Role) =>
  db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);

export const setActive = (id: number, active: boolean) =>
  db.prepare('UPDATE users SET is_active = ? WHERE id = ?').run(active ? 1 : 0, id);