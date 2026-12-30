import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exportInvoices } from '../src/export.js';

const customers = [{ id: 'c1', name: 'Vellmar, Dorn & Co', country: 'DE' }];
const invoice = (extra = {}) => ({
  number: 'INV-1',
  customerId: 'c1',
  status: 'sent',
  currency: 'EUR',
  issuedAt: '2026-11-02T00:00:00.000Z',
  dueAt: '2026-12-02T00:00:00.000Z',
  lines: [{ description: 'Cabling', quantity: 3, unitPrice: 180, taxRate: 0.2 }],
  ...extra,
});

const dataLines = (csv) => csv.trim().split('\r\n').slice(1);

test('writes one row per line with amounts to 2dp', () => {
  const [row] = dataLines(exportInvoices([invoice()], customers));
  assert.ok(row.endsWith('Cabling,3,1.80,5.40,1.08,6.48,EUR'), row);
});

test('quotes names that contain commas', () => {
  const [row] = dataLines(exportInvoices([invoice()], customers));
  assert.ok(row.includes('"Vellmar, Dorn & Co"'));
});

test('leaves drafts out', () => {
  const csv = exportInvoices([invoice({ status: 'draft' })], customers);
  assert.equal(dataLines(csv).length, 0);
});

test('refuses an invoice with no lines', () => {
  assert.throws(() => exportInvoices([invoice({ lines: [] })], customers), /no lines/);
});

test('adds currency as the last column so existing columns keep their place', () => {
  const [header] = exportInvoices([invoice()], customers).split('\r\n');
  assert.ok(header.endsWith('Quantity,Unit price,Net,Tax,Gross,Currency'), header);
});

test('prints issue and due dates as plain dates', () => {
  const [row] = dataLines(exportInvoices([invoice()], customers));
  assert.ok(row.includes(',sent,2026-11-02,2026-12-02,Cabling,'), row);
});

test('exports a large dump quickly', () => {
  const count = 50_000;
  const manyCustomers = Array.from({ length: count }, (_, i) => ({
    id: `c${i}`,
    name: `Customer ${i}`,
    country: 'GB',
  }));
  const manyInvoices = Array.from({ length: count }, (_, i) =>
    invoice({ number: `INV-${i}`, customerId: `c${i}` }),
  );
  const started = performance.now();
  const rows = dataLines(exportInvoices(manyInvoices, manyCustomers));
  const elapsed = performance.now() - started;
  assert.equal(rows.length, count);
  assert.ok(rows[count - 1].startsWith(`INV-${count - 1},Customer ${count - 1},GB,`), rows[count - 1]);
  assert.ok(elapsed < 1000, `took ${Math.round(elapsed)}ms`);
});

test('leaves a missing due date blank and keeps a non-ISO date whole', () => {
  const odd = invoice({ issuedAt: 'Nov 2, 2026', dueAt: null });
  const [row] = dataLines(exportInvoices([odd], customers));
  assert.ok(row.includes(',sent,"Nov 2, 2026",,Cabling,'), row);
});
