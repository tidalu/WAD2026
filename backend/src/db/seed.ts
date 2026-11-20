import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcrypt';
import type Database from 'better-sqlite3';
import { db as defaultDb } from './connections';

const daysAgo = (days: number): string =>
  new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);

export function seed(database: Database.Database = defaultDb): void {
  const schemaPath = path.resolve(process.cwd(), 'src/db/schema.sql');
  database.exec(fs.readFileSync(schemaPath, 'utf8'));

  const passwordHash = bcrypt.hashSync('Demo1234!', 10);
  const seedData = database.transaction(() => {
    const insertUser = database.prepare(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
    );
    const adminId = Number(insertUser.run('Alice Admin', 'admin@demo.local', passwordHash, 'admin').lastInsertRowid);
    const technicianId = Number(insertUser.run('Tom Tech', 'tech1@demo.local', passwordHash, 'technician').lastInsertRowid);
    const staffId = Number(insertUser.run('Sam Staff', 'staff1@demo.local', passwordHash, 'staff').lastInsertRowid);

    const insertType = database.prepare(
      'INSERT INTO device_types (name, inspection_interval_days) VALUES (?, ?)',
    );
    const microscopeTypeId = Number(insertType.run('Microscope', 90).lastInsertRowid);
    const centrifugeTypeId = Number(insertType.run('Centrifuge', 180).lastInsertRowid);

    const insertLocation = database.prepare('INSERT INTO locations (name) VALUES (?)');
    const labLocationId = Number(insertLocation.run('Science Lab').lastInsertRowid);
    const storageLocationId = Number(insertLocation.run('Equipment Storage').lastInsertRowid);

    const insertDevice = database.prepare(`
      INSERT INTO devices
        (name, serial_number, device_type_id, location_id, purchase_date, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const microscopeId = Number(insertDevice.run(
      'Laboratory Microscope',
      'MIC-001',
      microscopeTypeId,
      labLocationId,
      daysAgo(400),
      'in_service',
    ).lastInsertRowid);
    const centrifugeId = Number(insertDevice.run(
      'Sample Centrifuge',
      'CEN-001',
      centrifugeTypeId,
      storageLocationId,
      daysAgo(200),
      'under_repair',
    ).lastInsertRowid);

    const reportId = Number(database.prepare(`
      INSERT INTO fault_reports
        (device_id, reporter_id, description, urgency, status, created_at, comment, accepted_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      centrifugeId,
      staffId,
      'Centrifuge vibrates during operation',
      'high',
      'in_repair',
      `${daysAgo(5)}T09:00:00.000Z`,
      'Checking the rotor assembly.',
      `${daysAgo(4)}T10:00:00.000Z`,
    ).lastInsertRowid);

    database.prepare(`
      INSERT INTO work_records
        (device_id, author_id, fault_report_id, kind, performed_on, description, parts, hours)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      centrifugeId,
      technicianId,
      reportId,
      'inspection',
      daysAgo(3),
      'Inspected rotor and mounting assembly',
      null,
      1.0,
    );

    database.prepare(`
      INSERT INTO work_records
        (device_id, author_id, fault_report_id, kind, performed_on, description, parts, hours)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      microscopeId,
      adminId,
      null,
      'inspection',
      daysAgo(1),
      'Routine microscope inspection',
      null,
      0.5,
    );
  });

  seedData();
}

const entryPath = process.argv[1] ? path.resolve(process.argv[1]) : '';
const isSeedScript = entryPath.endsWith(`${path.sep}src${path.sep}db${path.sep}seed.ts`);

if (isSeedScript) {
  try {
    seed();
    console.log('Seeded. Log in with admin@demo.local / Demo1234!');
  } catch (error) {
    console.error('Database seeding failed:', error);
    process.exitCode = 1;
  }
}
