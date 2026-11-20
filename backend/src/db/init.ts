import fs from 'node:fs';
import path from 'node:path';
import { db } from './connections';

const scriptPath = process.argv[1];
if (!scriptPath) {
  throw new Error('Unable to determine database initializer path');
}

const schemaPath = path.join(path.dirname(path.resolve(scriptPath)), 'schema.sql');
db.exec(fs.readFileSync(schemaPath, 'utf8'));
console.log('Schema created');
