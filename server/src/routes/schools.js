import express from 'express';
import { allAsync, getAsync, runAsync } from '../db/init.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Get all schools for monitoring
router.get('/schools', async (req, res) => {
  try {
    const schools = await allAsync('SELECT * FROM schools ORDER BY created_at DESC');
    res.json(schools);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single school
router.get('/schools/:id', async (req, res) => {
  try {
    const school = await getAsync('SELECT * FROM schools WHERE id = ?', [req.params.id]);
    if (!school) return res.status(404).json({ error: 'School not found' });
    res.json(school);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new school
router.post('/schools', async (req, res) => {
  try {
    const { name, province, menu, nutritionScore, distribution_status } = req.body;
    const id = uuidv4();
    
    await runAsync(
      `INSERT INTO schools (id, name, province, menu, nutritionScore, distribution_status) VALUES (?, ?, ?, ?, ?, ?)`,
      [id, name, province, menu, nutritionScore || 96, distribution_status || 'Active']
    );
    
    const school = await getAsync('SELECT * FROM schools WHERE id = ?', [id]);
    res.status(201).json(school);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update school
router.put('/schools/:id', async (req, res) => {
  try {
    const { name, province, menu, nutritionScore, distribution_status } = req.body;
    
    await runAsync(
      `UPDATE schools SET name = ?, province = ?, menu = ?, nutritionScore = ?, distribution_status = ? WHERE id = ?`,
      [name, province, menu, nutritionScore, distribution_status, req.params.id]
    );
    
    const school = await getAsync('SELECT * FROM schools WHERE id = ?', [req.params.id]);
    res.json(school);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete school
router.delete('/schools/:id', async (req, res) => {
  try {
    await runAsync('DELETE FROM schools WHERE id = ?', [req.params.id]);
    res.json({ message: 'School deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
