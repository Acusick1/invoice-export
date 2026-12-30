import { lineNet, lineTax, toDecimal } from './money.js';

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

// Same date rule as the --from/--to filter: the date as written, no time zone shift.
const dateOnly = (timestamp) => String(timestamp).slice(0, 10);

export function buildRows(invoices, customers) {
  // First customer wins on a repeated id, as a find() over the list would.
  const byId = new Map();
  for (const customer of customers) {
    if (!byId.has(customer.id)) byId.set(customer.id, customer);
  }
  const rows = [];
  for (const invoice of invoices) {
    const customer = byId.get(invoice.customerId);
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
