import express from 'express';
import { join } from 'path';
import { config } from '../config/index.js';

const router = express.Router();

/**
 * Static file routes
 */
router.get('/policy', (req, res) => {
  res.sendFile(join(config.viewsDir, 'policy.html'));
});

router.get('/sitemap', (req, res) => {
  res.sendFile(join(config.rootDir, 'sitemap.xml'));
});

router.get('/terms', (req, res) => {
  res.sendFile(join(config.viewsDir, 'terms.html'));
});

/**
 * Catch-all 404 route - redirect to home
 * Uses Express 5 syntax: /*splat matches any path (except root)
 * /{*splat} would match root as well, but we handle root in homeRoutes
 */
router.get('/*splat', (req, res) => {
  res.status(404).redirect('/');
});

export { router as staticRoutes };

