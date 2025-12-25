import express from 'express';
import cors from 'cors';
import { formatClickerScore } from '../services/clickerService.js';

const router = express.Router();

/**
 * POST endpoint for clicker game highscore submission
 */
router.post('/highscore', cors(), (req, res, next) => {
  try {
    const data = typeof req.body.data === 'string' 
      ? JSON.parse(req.body.data) 
      : req.body.data;
    
    const formattedScore = formatClickerScore(data);
    console.log(formattedScore);
    res.json({ status: 'ok', message: 'Score received' });
  } catch (error) {
    console.error('Error processing clicker score:', error);
    res.status(400).json({ 
      status: 'error', 
      message: 'Invalid score data format' 
    });
  }
});

export { router as clickerRoutes };

