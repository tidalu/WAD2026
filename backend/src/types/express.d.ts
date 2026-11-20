import type { UserRow } from '../repositories/userRepository.ts';
declare global {
  namespace Express {
    interface Request { user?: UserRow; }
  }
}
export {};