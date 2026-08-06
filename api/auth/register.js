import { getDbClient } from '../_lib/db.js';
import bcrypt from 'bcryptjs';

const client = getDbClient();

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { full_name, email, password, studio_name, phone_number } = req.body;
    if (!full_name || !email || !password) {
      return res.status(400).json({ error: 'Full name, email, and password are required' });
    }

    // Check if email already exists
    const existing = await client.execute({
      sql: 'SELECT id FROM pg_users WHERE email = ? LIMIT 1',
      args: [email]
    });

    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // Insert user
    const id = 'user-' + Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
    await client.execute({
      sql: "INSERT INTO pg_users (id, email, password, full_name, studio_name, phone_number, project_limit, created_at) VALUES (?, ?, ?, ?, ?, ?, 2, datetime('now'))",
      args: [id, email, password_hash, full_name, studio_name || '', phone_number || '']
    });

    return res.status(200).json({ message: 'Registration successful', userId: id });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e.message });
  }
}
