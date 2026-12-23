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
    const tech1Id = Number(insertUser.run('Tom Tech', 'tech1@demo.local', passwordHash, 'technician').lastInsertRowid);
    const tech2Id = Number(insertUser.run('Tara Tech', 'tech2@demo.local', passwordHash, 'technician').lastInsertRowid);
    const staff1Id = Number(insertUser.run('Sam Staff', 'staff1@demo.local', passwordHash, 'staff').lastInsertRowid);
    const staff2Id = Number(insertUser.run('Sara Staff', 'staff2@demo.local', passwordHash, 'staff').lastInsertRowid);
    const staff3Id = Number(insertUser.run('Simon Staff', 'staff3@demo.local', passwordHash, 'staff').lastInsertRowid);
    const staff4Id = Number(insertUser.run('Sofia Staff', 'staff4@demo.local', passwordHash, 'staff').lastInsertRowid);

    const insertType = database.prepare(
      'INSERT INTO device_types (name, inspection_interval_days) VALUES (?, ?)',
    );
    const microscopeTypeId = Number(insertType.run('Microscope', 90).lastInsertRowid);
    const centrifugeTypeId = Number(insertType.run('Centrifuge', 180).lastInsertRowid);
    const oscilloscopeTypeId = Number(insertType.run('Oscilloscope', 365).lastInsertRowid);
    const printerTypeId = Number(insertType.run('3D Printer', 60).lastInsertRowid);

    const insertLocation = database.prepare('INSERT INTO locations (name) VALUES (?)');
    const labId = Number(insertLocation.run('Science Lab').lastInsertRowid);
    const storageId = Number(insertLocation.run('Equipment Storage').lastInsertRowid);
    const workshopId = Number(insertLocation.run('Electronics Workshop').lastInsertRowid);

    const insertDevice = database.prepare(`
      INSERT INTO devices
        (name, serial_number, device_type_id, location_id, purchase_date, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const d1 = Number(insertDevice.run('Laboratory Microscope', 'MIC-001', microscopeTypeId, labId, daysAgo(400), 'in_service').lastInsertRowid);
    const d2 = Number(insertDevice.run('Sample Centrifuge', 'CEN-001', centrifugeTypeId, storageId, daysAgo(200), 'under_repair').lastInsertRowid);
    const d3 = Number(insertDevice.run('Stereo Microscope', 'MIC-002', microscopeTypeId, labId, daysAgo(300), 'in_service').lastInsertRowid);
    const d4 = Number(insertDevice.run('Fluorescence Microscope', 'MIC-003', microscopeTypeId, labId, daysAgo(150), 'in_service').lastInsertRowid); // overdue (never inspected, >90d)
    const d5 = Number(insertDevice.run('Micro Centrifuge', 'CEN-002', centrifugeTypeId, labId, daysAgo(250), 'in_service').lastInsertRowid); // overdue (last inspection 210d ago)
    const d6 = Number(insertDevice.run('Refrigerated Centrifuge', 'CEN-003', centrifugeTypeId, storageId, daysAgo(60), 'in_service').lastInsertRowid);
    const d7 = Number(insertDevice.run('Digital Oscilloscope A', 'OSC-001', oscilloscopeTypeId, workshopId, daysAgo(500), 'in_service').lastInsertRowid); // overdue (never inspected, >365d)
    const d8 = Number(insertDevice.run('Digital Oscilloscope B', 'OSC-002', oscilloscopeTypeId, workshopId, daysAgo(120), 'in_service').lastInsertRowid);
    const d9 = Number(insertDevice.run('Mixed-Signal Oscilloscope', 'OSC-003', oscilloscopeTypeId, workshopId, daysAgo(420), 'under_repair').lastInsertRowid);
    const d10 = Number(insertDevice.run('Prusa 3D Printer #1', 'PRT-001', printerTypeId, workshopId, daysAgo(140), 'in_service').lastInsertRowid); // overdue (never inspected, >60d)
    const d11 = Number(insertDevice.run('Prusa 3D Printer #2', 'PRT-002', printerTypeId, workshopId, daysAgo(90), 'in_service').lastInsertRowid);
    const d12 = Number(insertDevice.run('Resin 3D Printer', 'PRT-003', printerTypeId, workshopId, daysAgo(200), 'withdrawn').lastInsertRowid);
    const d13 = Number(insertDevice.run('Inverted Microscope', 'MIC-004', microscopeTypeId, storageId, daysAgo(30), 'in_service').lastInsertRowid);
    const d14 = Number(insertDevice.run('Benchtop Centrifuge', 'CEN-004', centrifugeTypeId, labId, daysAgo(220), 'in_service').lastInsertRowid); // overdue (never inspected, >180d)
    const d15 = Number(insertDevice.run('Portable Oscilloscope', 'OSC-004', oscilloscopeTypeId, storageId, daysAgo(40), 'in_service').lastInsertRowid);

    const insertReport = database.prepare(`
      INSERT INTO fault_reports
        (device_id, reporter_id, description, urgency, status, created_at, comment, accepted_at, resolved_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    // 1. in_repair
    const r1 = Number(insertReport.run(
      d2, staff1Id, 'Centrifuge vibrates during operation', 'high', 'in_repair',
      `${daysAgo(5)}T09:00:00.000Z`, 'Checking the rotor assembly.', `${daysAgo(4)}T10:00:00.000Z`, null,
    ).lastInsertRowid);

    // 2. reported
    insertReport.run(
      d4, staff2Id, 'Objective lens has a slight smudge inside', 'medium', 'reported',
      `${daysAgo(2)}T11:30:00.000Z`, null, null, null,
    );

    // 3. accepted
    insertReport.run(
      d9, staff3Id, 'Channel 2 probe connector is loose', 'high', 'accepted',
      `${daysAgo(3)}T14:00:00.000Z`, 'Ordered replacement BNC jack.', `${daysAgo(2)}T08:30:00.000Z`, null,
    );

    // 4. resolved
    const r4 = Number(insertReport.run(
      d11, staff4Id, 'Extruder nozzle clogged during print', 'low', 'resolved',
      `${daysAgo(12)}T10:00:00.000Z`, 'Replaced 0.4mm brass nozzle and recalibrated.', `${daysAgo(11)}T09:00:00.000Z`, `${daysAgo(10)}T15:00:00.000Z`,
    ).lastInsertRowid);

    // 5. rejected
    insertReport.run(
      d12, staff1Id, 'Print bed heater not warming up', 'medium', 'rejected',
      `${daysAgo(15)}T16:00:00.000Z`, 'Device is scheduled for retirement and withdrawn.', null, null,
    );

    const insertWork = database.prepare(`
      INSERT INTO work_records
        (device_id, author_id, fault_report_id, kind, performed_on, description, parts, hours)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertWork.run(d2, tech1Id, r1, 'inspection', daysAgo(3), 'Inspected rotor and mounting assembly', null, 1.0);
    insertWork.run(d1, adminId, null, 'inspection', daysAgo(1), 'Routine microscope inspection', null, 0.5);
    insertWork.run(d3, tech1Id, null, 'inspection', daysAgo(20), 'Cleaned optics and checked stage alignment', 'Lens tissue', 0.5);
    insertWork.run(d5, tech2Id, null, 'inspection', daysAgo(210), 'Annual centrifuge speed check', null, 1.0);
    insertWork.run(d8, tech2Id, null, 'inspection', daysAgo(30), 'Verified probe calibration', null, 0.75);
    insertWork.run(d11, tech1Id, r4, 'repair', daysAgo(10), 'Replaced clogged nozzle and ran test cube', '0.4mm brass nozzle', 1.5);
    insertWork.run(d11, tech1Id, null, 'inspection', daysAgo(10), 'Post-repair safety and belt tension check', null, 0.5);
    insertWork.run(d12, tech2Id, null, 'inspection', daysAgo(45), 'Decommissioning inspection', null, 0.5);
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
