import { lineNet, lineTax, toDecimal } from './money.js';
import { dateOnly } from './dates.js';

export const HEADER = [
  'Invoice',
  'Customer',
  'Country',
  'Status',
  'Issued',
  'Due',
  'Description',
  'Quantity',
  'Currency',
  'Unit price',
  'Net',
  'Tax',
  'Gross',
];

export function buildRows(invoices, customers) {
  // First customer wins on a repeated id.
  const customersById = new Map();
  for (const customer of customers) {
    if (!customersById.has(customer.id)) customersById.set(customer.id, customer);
  }
  const rows = [];
  for (const invoice of invoices) {
    const customer = customersById.get(invoice.customerId);
    for (const line of invoice.lines) {
      const net = lineNet(line);
      const tax = lineTax(line);
      rows.push([
        invoice.number,
        customer ? customer.name : invoice.customerId,
        customer?.country ?? '',
        invoice.status,
        dateOnly(invoice.issuedAt),
        dateOnly(invoice.dueAt),
        line.description,
        line.quantity,
        invoice.currency,
        toDecimal(line.unitPrice),
        toDecimal(net),
        toDecimal(tax),
        toDecimal(net + tax),
      ]);
    }
  }
  return rows;
}
