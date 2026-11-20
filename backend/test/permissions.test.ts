import './setup';                       
import test from 'node:test';
import assert from 'node:assert';
import request from 'supertest';
import { db } from '../src/db/connections';
import { seed } from '../src/db/seed';
import { app } from '../src/app';

seed(db);

type Who = 'none' | 'staff' | 'technician' | 'admin';
const EMAIL = {
  staff: 'staff1@demo.local',
  technician: 'tech1@demo.local',
  admin: 'admin@demo.local',
};

const cases: { method: 'get' | 'post'; path: string; expect: Record<Who, number> }[] = [
  { method: 'get',  path: '/api/me',      expect: { none: 401, staff: 200, technician: 200, admin: 200 } },
  { method: 'get',  path: '/api/users',   expect: { none: 401, staff: 403, technician: 403, admin: 200 } },
  // 400 on POST: the role check passed and validation then rejected the empty body
  { method: 'post', path: '/api/devices', expect: { none: 401, staff: 403, technician: 400, admin: 400 } },
];

async function tokenFor(who: Who): Promise<string | null> {
  if (who === 'none') return null;
  const res = await request(app).post('/api/auth/login')
    .send({ email: EMAIL[who], password: 'Demo1234!' });
  return res.body.token;
}

for (const c of cases) {
  for (const who of Object.keys(c.expect) as Who[]) {
    test(c.method + ' ' + c.path + ' as ' + who, async () => {
      const token = await tokenFor(who);
      const req = request(app)[c.method](c.path);
      if (token) req.set('Authorization', 'Bearer ' + token);
      const res = await req;
      assert.strictEqual(res.status, c.expect[who]);
    });
  }
}