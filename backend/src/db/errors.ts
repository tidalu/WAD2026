import Database from 'better-sqlite3';

export const isSqliteError = (e: unknown, code: string): boolean =>
  e instanceof Database.SqliteError && e.code === code;

/** Matches both FK insert/update errors and ON DELETE RESTRICT trigger errors in SQLite. */
export const isForeignKeyError = (e: unknown): boolean =>
  isSqliteError(e, 'SQLITE_CONSTRAINT_FOREIGNKEY') || isSqliteError(e, 'SQLITE_CONSTRAINT_TRIGGER');