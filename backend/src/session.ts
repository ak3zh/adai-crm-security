// Demo sessions. In production the session comes from the login service (C2: MFA and lockout).
// What matters for C1: the company ID lives in the session, never in the request.
export type Role = 'admin' | 'manager' | 'user';

export interface Session {
  userId: string;
  companyId: string;
  role: Role;
}

const sessions = new Map<string, Session>([
  ['token-company-a', { userId: 'u-a1', companyId: 'company-a', role: 'admin' }],
  ['token-company-b', { userId: 'u-b1', companyId: 'company-b', role: 'admin' }],
]);

export function findSession(authorization: string | undefined): Session | undefined {
  if (!authorization || !authorization.startsWith('Bearer ')) return undefined;
  return sessions.get(authorization.slice('Bearer '.length));
}
