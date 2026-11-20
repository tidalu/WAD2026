import 'dotenv/config';
import Database from 'better-sqlite3';

export const db = new Database(process.env.DB_PATH || 'data.db', { verbose: console.log });   
db.pragma('foreign_keys = ON'); 