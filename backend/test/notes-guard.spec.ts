import 'reflect-metadata';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { seedDemoData } from '../src/data';

/** I3 evidence: 12-digit ID numbers are refused in notes; ordinary notes pass. */
let app: INestApplication;
const A = 'Bearer token-company-a';

beforeAll(async () => {
  seedDemoData();
  const mod = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = mod.createNestApplication();
  await app.init();
});
afterAll(() => app.close());

describe('I3 notes guard', () => {
  it('refuses a 12-digit ID number on create', async () => {
    const res = await request(app.getHttpServer()).post('/customers').set('Authorization', A)
      .send({ name: 'X', notes: 'IIN 990101300123, call after 5' });
    expect(res.status).toBe(400);
  });

  it('refuses a 12-digit ID number on update', async () => {
    await request(app.getHttpServer()).patch('/customers/cust-a').set('Authorization', A)
      .send({ notes: '990101300123' }).expect(400);
  });

  it('accepts an ordinary note and a phone number', async () => {
    await request(app.getHttpServer()).post('/customers').set('Authorization', A)
      .send({ name: 'Y', notes: 'Prefers calls after 17:00, +7 701 123 4567' }).expect(201);
  });
});
