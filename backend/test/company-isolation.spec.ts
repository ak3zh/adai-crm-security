import 'reflect-metadata';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { writeFileSync } from 'fs';
import { AppModule } from '../src/app.module';
import { seedDemoData } from '../src/data';

/**
 * C1 evidence. For every endpoint: one allowed request (own company's record)
 * and one denied request (another company's record, or a forged companyId).
 * The last test proves every registered route is in this table, and writes
 * KPI K1 (endpoints covered by a passing denied test) to k1-report.json.
 */
const A = 'Bearer token-company-a';

type Case = { method: 'get' | 'post' | 'patch' | 'delete'; path: string; allowed: () => request.Test; denied: () => request.Test; deniedStatus: number };

let app: INestApplication;
const server = () => app.getHttpServer();

const resources = [
  { name: 'customers', own: 'cust-a', other: 'cust-b', body: { name: 'New', phone: '+7 700 000 0009' } },
  { name: 'deals', own: 'deal-a', other: 'deal-b', body: { title: 'New deal', value: 1000 } },
  { name: 'tasks', own: 'task-a', other: 'task-b', body: { title: 'New task' } },
];

const cases: Case[] = resources.flatMap((r) => [
  {
    method: 'get', path: `/${r.name}`,
    allowed: () => request(server()).get(`/${r.name}`).set('Authorization', A),
    // denied: the list never contains another company's record, even if asked by query
    denied: () => request(server()).get(`/${r.name}?companyId=company-b`).set('Authorization', A),
    deniedStatus: 200,
  },
  {
    method: 'get', path: `/${r.name}/:id`,
    allowed: () => request(server()).get(`/${r.name}/${r.own}`).set('Authorization', A),
    denied: () => request(server()).get(`/${r.name}/${r.other}`).set('Authorization', A),
    deniedStatus: 404,
  },
  {
    method: 'post', path: `/${r.name}`,
    allowed: () => request(server()).post(`/${r.name}`).set('Authorization', A).send(r.body),
    // denied: a forged companyId in the body is ignored
    denied: () => request(server()).post(`/${r.name}`).set('Authorization', A).send({ ...r.body, companyId: 'company-b' }),
    deniedStatus: 201,
  },
  {
    method: 'patch', path: `/${r.name}/:id`,
    allowed: () => request(server()).patch(`/${r.name}/${r.own}`).set('Authorization', A).send(r.body),
    denied: () => request(server()).patch(`/${r.name}/${r.other}`).set('Authorization', A).send(r.body),
    deniedStatus: 404,
  },
  {
    method: 'delete', path: `/${r.name}/:id`,
    allowed: () => request(server()).delete(`/${r.name}/${r.own}`).set('Authorization', A),
    denied: () => request(server()).delete(`/${r.name}/${r.other}`).set('Authorization', A),
    deniedStatus: 404,
  },
]);

const passedDenied = new Set<string>();

beforeAll(async () => {
  seedDemoData();
  const mod = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = mod.createNestApplication();
  await app.init();
});

afterAll(async () => {
  await app.close();
});

describe('C1 company isolation — every endpoint', () => {
  it('refuses a request with no session', async () => {
    await request(server()).get('/customers').expect(401);
  });

  for (const c of cases) {
    const key = `${c.method.toUpperCase()} ${c.path}`;

    it(`${key} — denied for another company`, async () => {
      const res = await c.denied();
      expect(res.status).toBe(c.deniedStatus);
      if (c.deniedStatus === 200) {
        expect(res.body.every((row: { companyId: string }) => row.companyId === 'company-a')).toBe(true);
      }
      if (c.deniedStatus === 201) {
        expect(res.body.companyId).toBe('company-a');
      }
      passedDenied.add(key);
    });

    it(`${key} — allowed for own company`, async () => {
      const res = await c.allowed();
      expect([200, 201, 204]).toContain(res.status);
    });
  }

  it('company B still sees its own records after company A tried to change them', async () => {
    const res = await request(server()).get('/customers/cust-b').set('Authorization', 'Bearer token-company-b');
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Bek Auto');
  });
});

describe('K1 — every registered route is covered', () => {
  it('has a passing denied test for each protected route', () => {
    const instance = app.getHttpAdapter().getInstance();
    const stack = (instance.router ?? instance._router).stack as any[];
    const routes: string[] = stack
      .filter((l) => l.route)
      .flatMap((l) => Object.keys(l.route.methods).map((m) => `${m.toUpperCase()} ${l.route.path}`))
      .filter((r) => !r.endsWith('/health'));

    const uncovered = routes.filter((r) => !passedDenied.has(r));
    const k1 = Math.round(((routes.length - uncovered.length) / routes.length) * 100);
    writeFileSync('k1-report.json', JSON.stringify({ routes: routes.length, covered: routes.length - uncovered.length, k1, uncovered }, null, 2));
    expect(uncovered).toEqual([]);
  });
});
