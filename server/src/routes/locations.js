import express from 'express';
import { allAsync, getAsync, runAsync } from '../db/init.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Get all SPPG locations
router.get('/', async (req, res) => {
  try {
    const locations = await allAsync('SELECT * FROM sppg_locations ORDER BY created_at DESC');
    res.json(locations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single location
router.get('/:id', async (req, res) => {
  try {
    const location = await getAsync('SELECT * FROM sppg_locations WHERE id = ?', [req.params.id]);
    if (!location) return res.status(404).json({ error: 'Location not found' });
    res.json(location);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new location
router.post('/', async (req, res) => {
  try {
    const { name, province, lat, lng, status, packages_distributed } = req.body;
    const id = uuidv4();
    
    await runAsync(
      `INSERT INTO sppg_locations (id, name, province, lat, lng, status, packages_distributed) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, name, province, lat, lng, status || 'Active', packages_distributed || 0]
    );
    
    const location = await getAsync('SELECT * FROM sppg_locations WHERE id = ?', [id]);
    res.status(201).json(location);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update location
router.put('/:id', async (req, res) => {
  try {
    const { name, province, lat, lng, status, packages_distributed } = req.body;
    
    await runAsync(
      `UPDATE sppg_locations SET name = ?, province = ?, lat = ?, lng = ?, status = ?, packages_distributed = ? WHERE id = ?`,
      [name, province, lat, lng, status, packages_distributed, req.params.id]
    );
    
    const location = await getAsync('SELECT * FROM sppg_locations WHERE id = ?', [req.params.id]);
    res.json(location);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete location
router.delete('/:id', async (req, res) => {
  try {
    await runAsync('DELETE FROM sppg_locations WHERE id = ?', [req.params.id]);
    res.json({ message: 'Location deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
