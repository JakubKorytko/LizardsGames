import express from 'express';
import { getSiteData } from '../services/dataService.js';

const router = express.Router();

/**
 * Home page route
 */
router.get('/', async (req, res, next) => {
  try {
    const data = await getSiteData();
    res.render('home', data);
  } catch (error) {
    next(error);
  }
});

export { router as homeRoutes };

