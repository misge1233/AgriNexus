import express from 'express';
import pool from '../database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get women farmers statistics for incentive program
router.get('/women-farmers-stats', authenticateToken, async (req, res) => {
  try {
    // Get total women farmers count
    const womenFarmersCount = await pool.query(
      'SELECT COUNT(*) as count FROM users WHERE sex = $1 AND is_active = true',
      ['Female']
    );

    // Get women farmers by region (location)
    const womenByRegion = await pool.query(
      `SELECT location, COUNT(*) as count 
       FROM users 
       WHERE sex = $1 AND is_active = true AND location IS NOT NULL 
       GROUP BY location 
       ORDER BY count DESC 
       LIMIT 10`,
      ['Female']
    );

    // Get recent women farmers (last 30 days)
    const recentWomenFarmers = await pool.query(
      `SELECT COUNT(*) as count 
       FROM users 
       WHERE sex = $1 AND is_active = true 
       AND created_at >= NOW() - INTERVAL '30 days'`,
      ['Female']
    );

    // Get women farmers activity (last login in last 7 days)
    const activeWomenFarmers = await pool.query(
      `SELECT COUNT(*) as count 
       FROM users 
       WHERE sex = $1 AND is_active = true 
       AND last_login >= NOW() - INTERVAL '7 days'`,
      ['Female']
    );

    // Get women farmers by primary crop
    const womenByCrop = await pool.query(
      `SELECT primary_crop, COUNT(*) as count 
       FROM users 
       WHERE sex = $1 AND is_active = true AND primary_crop IS NOT NULL 
       GROUP BY primary_crop 
       ORDER BY count DESC 
       LIMIT 10`,
      ['Female']
    );

    res.json({
      success: true,
      data: {
        totalWomenFarmers: parseInt(womenFarmersCount.rows[0].count),
        womenByRegion: womenByRegion.rows,
        recentWomenFarmers: parseInt(recentWomenFarmers.rows[0].count),
        activeWomenFarmers: parseInt(activeWomenFarmers.rows[0].count),
        womenByCrop: womenByCrop.rows
      }
    });
  } catch (error) {
    console.error('Error fetching women farmers stats:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch women farmers statistics' 
    });
  }
});

// Get user's incentive program eligibility and progress
router.get('/user-incentive-status', authenticateToken, async (req, res) => {
  try {
    // Get user's sex and basic info
    const userResult = await pool.query(
      'SELECT sex, created_at, last_login FROM users WHERE id = $1',
      [req.user.userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'User not found' 
      });
    }

    const user = userResult.rows[0];
    const isEligible = user.sex === 'Female';
    
    let incentiveData = {
      isEligible,
      programStatus: isEligible ? 'Eligible' : 'Not Eligible',
      memberSince: user.created_at,
      lastActivity: user.last_login
    };

    if (isEligible) {
      // Get user's activity count (fertilizer recommendations, weather queries, etc.)
      const activityCount = await pool.query(
        `SELECT 
          (SELECT COUNT(*) FROM fertilizer_recommendations WHERE user_id = $1) as fertilizer_queries,
          (SELECT COUNT(*) FROM weather_queries WHERE user_id = $1) as weather_queries,
          (SELECT COUNT(*) FROM crop_health_analyses WHERE user_id = $1) as crop_analyses`,
        [req.user.userId]
      );

      const activity = activityCount.rows[0];
      const totalActivities = parseInt(activity.fertilizer_queries) + 
                            parseInt(activity.weather_queries) + 
                            parseInt(activity.crop_analyses);

      incentiveData = {
        ...incentiveData,
        totalActivities,
        fertilizerQueries: parseInt(activity.fertilizer_queries),
        weatherQueries: parseInt(activity.weather_queries),
        cropAnalyses: parseInt(activity.crop_analyses),
        progressLevel: totalActivities >= 10 ? 'Advanced' : 
                     totalActivities >= 5 ? 'Intermediate' : 'Beginner',
        nextMilestone: totalActivities >= 10 ? 'Community Leader' : 
                      totalActivities >= 5 ? 'Advanced Farmer' : 'Active Farmer'
      };
    }

    res.json({
      success: true,
      data: incentiveData
    });
  } catch (error) {
    console.error('Error fetching user incentive status:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch incentive status' 
    });
  }
});

export default router;
