import { NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';

export interface Owned {
  id: string;
  companyId: string;
}

/**
 * In-memory stand-in for a PostgreSQL table where company_id is NOT NULL.
 * Every read and write is filtered by the caller's company. A record of another
 * company is answered exactly like a record that does not exist: 404.
 */
export class CompanyStore<T extends Owned> {
  private rows = new Map<string, T>();

  seed(rows: T[]) {
    for (const r of rows) {
      if (!r.companyId) throw new Error('company_id is required');
      this.rows.set(r.id, r);
    }
  }

  list(companyId: string): T[] {
    return [...this.rows.values()].filter((r) => r.companyId === companyId);
  }

  get(companyId: string, id: string): T {
    const row = this.rows.get(id);
    if (!row || row.companyId !== companyId) throw new NotFoundException();
    return row;
  }

  create(companyId: string, data: Omit<T, 'id' | 'companyId'>): T {
    // Any companyId sent in the body is ignored: it is spread first, then overwritten.
    const row = { ...(data as object), id: randomUUID(), companyId } as T;
    this.rows.set(row.id, row);
    return row;
  }

  update(companyId: string, id: string, data: Partial<T>): T {
    const row = this.get(companyId, id);
    const updated = { ...row, ...data, id: row.id, companyId: row.companyId } as T;
    this.rows.set(id, updated);
    return updated;
  }

  remove(companyId: string, id: string): void {
    this.get(companyId, id);
    this.rows.delete(id);
  }
}
