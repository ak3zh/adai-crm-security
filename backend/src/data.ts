import { CompanyStore, Owned } from './store';

export interface Customer extends Owned { name: string; phone: string; notes: string }
export interface Deal extends Owned { title: string; stage: string; value: number }
export interface Task extends Owned { title: string; done: boolean }

export const customers = new CompanyStore<Customer>();
export const deals = new CompanyStore<Deal>();
export const tasks = new CompanyStore<Task>();

/** Two demo companies, one record of each kind. Used by the tests and local runs. */
export function seedDemoData() {
  customers.seed([
    { id: 'cust-a', companyId: 'company-a', name: 'Aru Flowers', phone: '+7 700 000 0001', notes: '' },
    { id: 'cust-b', companyId: 'company-b', name: 'Bek Auto', phone: '+7 700 000 0002', notes: '' },
  ]);
  deals.seed([
    { id: 'deal-a', companyId: 'company-a', title: 'Spring order', stage: 'new', value: 150000 },
    { id: 'deal-b', companyId: 'company-b', title: 'Fleet service', stage: 'won', value: 900000 },
  ]);
  tasks.seed([
    { id: 'task-a', companyId: 'company-a', title: 'Call back', done: false },
    { id: 'task-b', companyId: 'company-b', title: 'Send invoice', done: false },
  ]);
}
