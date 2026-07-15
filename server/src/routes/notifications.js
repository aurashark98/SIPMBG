import express from 'express';
import { allAsync, getAsync, runAsync } from '../db/init.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Get all notifications
router.get('/', async (req, res) => {
  try {
    const notifications = await allAsync('SELECT * FROM notifications ORDER BY created_at DESC LIMIT 10');
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single notification
router.get('/:id', async (req, res) => {
  try {
    const notification = await getAsync('SELECT * FROM notifications WHERE id = ?', [req.params.id]);
    if (!notification) return res.status(404).json({ error: 'Notification not found' });
    res.json(notification);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new notification
router.post('/', async (req, res) => {
  try {
    const { type, title, message, icon } = req.body;
    const id = uuidv4();
    
    await runAsync(
      `INSERT INTO notifications (id, type, title, message, icon) VALUES (?, ?, ?, ?, ?)`,
      [id, type, title, message, icon]
    );
    
    const notification = await getAsync('SELECT * FROM notifications WHERE id = ?', [id]);
    res.status(201).json(notification);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mark notification as read
router.put('/:id/read', async (req, res) => {
  try {
    await runAsync(
      `UPDATE notifications SET isRead = 1 WHERE id = ?`,
      [req.params.id]
    );
    
    const notification = await getAsync('SELECT * FROM notifications WHERE id = ?', [req.params.id]);
    res.json(notification);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete notification
router.delete('/:id', async (req, res) => {
  try {
    await runAsync('DELETE FROM notifications WHERE id = ?', [req.params.id]);
    res.json({ message: 'Notification deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
