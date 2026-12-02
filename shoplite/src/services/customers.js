import { table, nextId } from '../db.js';
import { paginate } from '../lib/paginate.js';
import { notFound, badRequest, conflict } from '../lib/errors.js';
import { requireFields, isEmail } from '../lib/validate.js';

export const listCustomers = ({ page, pageSize } = {}) => paginate(table('customers'), { page, pageSize });

export function getCustomer(id) {
  const customer = table('customers').find((c) => c.id === id);
  if (!customer) throw notFound('Customer');
  return customer;
}

export const findByEmail = (email) => table('customers').find((c) => c.email === email);

export function createCustomer(body) {
  requireFields(body, ['name', 'email']);
  if (!isEmail(body.email)) throw badRequest('email is not valid');
  if (findByEmail(body.email)) throw conflict('A customer with this email already exists');
  const customer = {
    id: nextId('customers', 'C'),
    name: body.name.trim(),
    email: body.email.trim(),
    city: body.city ?? null,
    pincode: body.pincode ?? null,
  };
  table('customers').push(customer);
  return customer;
}
