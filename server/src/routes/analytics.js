import express from 'express';
import { allAsync, getAsync, runAsync } from '../db/init.js';

const router = express.Router();

// Get dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const schoolCount = await getAsync('SELECT COUNT(*) as count FROM schools');
    const feedbackCount = await getAsync('SELECT COUNT(*) as count FROM feedbacks');
    const totalPackages = await getAsync('SELECT SUM(packages_distributed) as total FROM sppg_locations');
    const avgRating = await getAsync('SELECT AVG(rating) as avg FROM feedbacks');
    
    res.json({
      totalSchools: schoolCount.count,
      totalFeedbacks: feedbackCount.count,
      totalPackagesDistributed: totalPackages.total || 0,
      averageRating: (avgRating.avg || 0).toFixed(1),
      nutritionAccuracy: 96,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get school statistics
router.get('/schools-by-province', async (req, res) => {
  try {
    const data = await allAsync(`
      SELECT province, COUNT(*) as count FROM schools GROUP BY province ORDER BY count DESC
    `);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get feedback by rating distribution
router.get('/feedback-ratings', async (req, res) => {
  try {
    const data = await allAsync(`
      SELECT rating, COUNT(*) as count FROM feedbacks GROUP BY rating ORDER BY rating DESC
    `);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get distribution trends (simulated)
router.get('/distribution-trend', async (req, res) => {
  try {
    const locations = await allAsync('SELECT * FROM sppg_locations');
    
    // Simulate trend data
    const trendData = [
      { date: 'Mon', distributed: 15000 },
      { date: 'Tue', distributed: 18500 },
      { date: 'Wed', distributed: 21000 },
      { date: 'Thu', distributed: 19500 },
      { date: 'Fri', distributed: 22000 },
      { date: 'Sat', distributed: 8000 },
      { date: 'Sun', distributed: 5000 }
    ];
    
    res.json(trendData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get budget analytics
router.get('/budget', async (req, res) => {
  try {
    const budgetData = {
      planned: 500000000,
      used: 425000000,
      remaining: 75000000,
      percentage: 85,
      byCategory: [
        { category: 'Makanan', amount: 350000000, percentage: 70 },
        { category: 'Logistik', amount: 50000000, percentage: 10 },
        { category: 'Administrasi', amount: 25000000, percentage: 5 }
      ]
    };
    res.json(budgetData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
