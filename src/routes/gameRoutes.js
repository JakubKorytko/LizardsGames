import express from 'express';
import { join } from 'path';
import { config } from '../config/index.js';

const router = express.Router();

/**
 * Game redirect routes
 */
router.get('/chameleon', (req, res) => {
  res.redirect('https://gamejolt.com/games/chameleon/665590');
});

router.get('/fnaf_clicker', (req, res) => {
  res.redirect('https://gamejolt.com/games/fnaf_clicker/659705');
});

router.get('/cows_revenge', (req, res) => {
  res.redirect('https://gamejolt.com/games/cows_revenge/638185');
});

router.get('/fnaf/scores', (req, res) => {
  res.redirect('https://gamejolt.com/games/fnaf_clicker/659705/scores/668097/best');
});

export { router as gameRoutes };

