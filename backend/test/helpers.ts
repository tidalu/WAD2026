import request from 'supertest';
import { app } from '../src/app';

export async function tokenFor(email: string): Promise<string> {
    const res = await request(app).post('/api/auth/login')
        .send({ email, password: 'Demo1234!' });
    return res.body.token as string;
}
export const as = (token: string) => ({ Authorization: 'Bearer ' + token });