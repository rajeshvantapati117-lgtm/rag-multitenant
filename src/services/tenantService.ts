import { pool } from '../db';
import { v4 as uuidv4 } from 'uuid';
import { Tenant } from '../models/types';

export async function createTenant(name: string): Promise<Tenant> {
  const apiKey = `tk_${uuidv4().replace(/-/g, '')}`;
  const result = await pool.query(
    `INSERT INTO tenants (name, api_key)
     VALUES ($1, $2)
     RETURNING *`,
    [name, apiKey]
  );
  return result.rows[0];
}

export async function getTenantById(id: string): Promise<Tenant | null> {
  const result = await pool.query(
    'SELECT * FROM tenants WHERE id = $1',
    [id]
  );
  return result.rows[0] || null;
}

export async function getAllTenants(): Promise<Tenant[]> {
  const result = await pool.query('SELECT * FROM tenants ORDER BY created_at DESC');
  return result.rows;
}