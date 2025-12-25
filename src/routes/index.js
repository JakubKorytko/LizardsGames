import express from 'express';
import { homeRoutes } from './homeRoutes.js';
import { gameRoutes } from './gameRoutes.js';
import { clickerRoutes } from './clickerRoutes.js';
import { staticRoutes } from './staticRoutes.js';

const router = express.Router();

router.use('/', homeRoutes);
router.use('/', gameRoutes);
router.use('/clicker', clickerRoutes);
router.use('/', staticRoutes);

export { router as routes };

