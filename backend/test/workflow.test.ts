// test/workflow.test.ts   (tests create their own data through the API,
// so they do not depend on seeded ids)
import './setup';                       // must be the first import
import test from 'node:test';
import assert from 'node:assert';
import request from 'supertest';
import { db } from '../src/db/connections';
import { seed } from '../src/db/seed';
import { app } from '../src/app';
import { tokenFor, as } from './helpers';

seed(db);

async function newDevice(admin: string, serial: string, purchaseDate = '2024-01-01'): Promise<number> {
    const res = await request(app).post('/api/devices').set(as(admin)).send({
        name: 'Test device', serialNumber: serial, deviceTypeId: 1, locationId: 1, purchaseDate,
    });
    assert.strictEqual(res.status, 201);
    return res.body.id as number;
}

async function report(staff: string, deviceId: number): Promise<number> {
    const res = await request(app).post('/api/fault-reports').set(as(staff))
        .send({ deviceId, description: 'It broke', urgency: 'high' });
    assert.strictEqual(res.status, 201);
    return res.body.id as number;
}

const move = (token: string, id: number, status: string, comment?: string) =>
    request(app).patch('/api/fault-reports/' + id + '/status').set(as(token)).send({ status, comment });

async function deviceStatus(token: string, id: number): Promise<string> {
    const res = await request(app).get('/api/devices/' + id).set(as(token));
    return res.body.status as string;
}

test('device stays under repair until the last active report is resolved', async () => {
    const admin = await tokenFor('admin@demo.local');
    const tech = await tokenFor('tech1@demo.local');
    const staff = await tokenFor('staff1@demo.local');
    const device = await newDevice(admin, 'WF-001');
    const r1 = await report(staff, device);
    const r2 = await report(staff, device);

    for (const id of [r1, r2]) {
        assert.strictEqual((await move(tech, id, 'accepted')).status, 200);
        assert.strictEqual((await move(tech, id, 'in_repair')).status, 200);
    }
    assert.strictEqual((await move(tech, r1, 'resolved', 'fixed')).status, 200);
    assert.strictEqual(await deviceStatus(tech, device), 'under_repair');   // r2 is still active
    assert.strictEqual((await move(tech, r2, 'resolved', 'fixed')).status, 200);
    assert.strictEqual(await deviceStatus(tech, device), 'in_service');
});

test('illegal transitions and missing comments are refused', async () => {
    const admin = await tokenFor('admin@demo.local');
    const tech = await tokenFor('tech1@demo.local');
    const staff = await tokenFor('staff1@demo.local');
    const id = await report(staff, await newDevice(admin, 'WF-002'));

    assert.strictEqual((await move(tech, id, 'resolved', 'done')).status, 409);   // never accepted
    assert.strictEqual((await move(tech, id, 'rejected')).status, 400);           // comment required
});

test('a device with history cannot be deleted, one without can', async () => {
    const admin = await tokenFor('admin@demo.local');
    const staff = await tokenFor('staff1@demo.local');
    const used = await newDevice(admin, 'DEL-001');
    await report(staff, used);
    const fresh = await newDevice(admin, 'DEL-002');

    const blocked = await request(app).delete('/api/devices/' + used).set(as(admin));
    assert.strictEqual(blocked.status, 409);
    assert.strictEqual(blocked.body.error.code, 'HAS_HISTORY');
    assert.strictEqual((await request(app).delete('/api/devices/' + fresh).set(as(admin))).status, 204);

    const inUse = await request(app).delete('/api/device-types/1').set(as(admin));
    assert.strictEqual(inUse.status, 409);   // the new devices use type 1
});

test('withdrawn devices cannot be reported but keep their history', async () => {
    const admin = await tokenFor('admin@demo.local');
    const staff = await tokenFor('staff1@demo.local');
    const device = await newDevice(admin, 'WD-001');
    await report(staff, device);                       // history exists, so it cannot be deleted

    const withdraw = await request(app).post('/api/devices/' + device + '/withdraw').set(as(admin));
    assert.strictEqual(withdraw.status, 200);
    const again = await request(app).post('/api/fault-reports').set(as(staff))
        .send({ deviceId: device, description: 'x', urgency: 'low' });
    assert.strictEqual(again.status, 409);
    const history = await request(app).get('/api/devices/' + device + '/history').set(as(staff));
    assert.strictEqual(history.status, 200);
    assert.ok(history.body.length >= 1);
});

test('a never-inspected device is due from its purchase date, inspecting clears it', async () => {
    const admin = await tokenFor('admin@demo.local');
    const tech = await tokenFor('tech1@demo.local');
    const device = await newDevice(admin, 'INS-001', '2020-01-01');
    const ids = async () => (await request(app).get('/api/devices/inspections/due').set(as(tech)))
        .body.map((d: { id: number }) => d.id);

    assert.ok((await ids()).includes(device));
    const today = new Date().toISOString().slice(0, 10);
    const rec = await request(app).post('/api/devices/' + device + '/work-records').set(as(tech))
        .send({ kind: 'inspection', performedOn: today, description: 'checked', hours: 1 });
    assert.strictEqual(rec.status, 201);
    assert.ok(!(await ids()).includes(device));
});