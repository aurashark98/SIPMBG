import express from 'express';
import { getAsync, runAsync } from '../db/init.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Ensure password column exists (adds if missing)
async function ensurePasswordColumn() {
  try {
    // Try to add column; if it exists, SQLite will error — ignore it
    await runAsync('ALTER TABLE users ADD COLUMN password TEXT');
  } catch (err) {
    // ignore error (likely column already exists)
  }
}

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, role, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Missing required fields' });

    await ensurePasswordColumn();

    const existing = await getAsync('SELECT * FROM users WHERE email = ?', [email]);
    if (existing) return res.status(409).json({ error: 'Email already registered' });

    const id = uuidv4();
    await runAsync('INSERT INTO users (id, name, email, role, password) VALUES (?, ?, ?, ?, ?)', [id, name, email, role || 'user', password]);
    const user = await getAsync('SELECT id, name, email, role, created_at FROM users WHERE id = ?', [id]);
    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Missing email or password' });

    await ensurePasswordColumn();

    const user = await getAsync('SELECT id, name, email, role, created_at FROM users WHERE email = ? AND password = ?', [email, password]);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    // NOTE: For production, replace with proper JWT/session
    res.json({ user, token: `dev-token-${user.id}` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
