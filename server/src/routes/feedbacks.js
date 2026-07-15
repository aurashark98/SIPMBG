import express from 'express';
import { allAsync, getAsync, runAsync } from '../db/init.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Get all feedbacks
router.get('/', async (req, res) => {
  try {
    const feedbacks = await allAsync('SELECT * FROM feedbacks ORDER BY created_at DESC');
    res.json(feedbacks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single feedback
router.get('/:id', async (req, res) => {
  try {
    const feedback = await getAsync('SELECT * FROM feedbacks WHERE id = ?', [req.params.id]);
    if (!feedback) return res.status(404).json({ error: 'Feedback not found' });
    res.json(feedback);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new feedback
router.post('/', async (req, res) => {
  try {
    const { nama, peran, sekolah, rating, komentar, foto } = req.body;
    
    // Validation
    if (!nama || !peran || !sekolah || !rating || !komentar) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const id = uuidv4();
    await runAsync(
      `INSERT INTO feedbacks (id, nama, peran, sekolah, rating, komentar, foto) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, nama, peran, sekolah, rating, komentar, foto || null]
    );
    
    const feedback = await getAsync('SELECT * FROM feedbacks WHERE id = ?', [id]);
    res.status(201).json(feedback);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update feedback (add response)
router.put('/:id', async (req, res) => {
  try {
    const { balasan } = req.body;
    
    await runAsync(
      `UPDATE feedbacks SET balasan = ? WHERE id = ?`,
      [balasan, req.params.id]
    );
    
    const feedback = await getAsync('SELECT * FROM feedbacks WHERE id = ?', [req.params.id]);
    res.json(feedback);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete feedback
router.delete('/:id', async (req, res) => {
  try {
    await runAsync('DELETE FROM feedbacks WHERE id = ?', [req.params.id]);
    res.json({ message: 'Feedback deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
