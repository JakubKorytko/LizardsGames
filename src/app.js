import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { create } from 'express-handlebars';
import { routes } from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import { config } from './config/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(config.publicDir));

// View engine setup
app.set('views', config.viewsDir);
app.engine('hbs', create({
  defaultLayout: 'main',
  extname: '.hbs',
  layoutsDir: path.join(config.viewsDir, 'layouts'),
  partialsDir: path.join(config.viewsDir, 'partials')
}).engine);
app.set('view engine', 'hbs');

// Routes
app.use(routes);

// Error handling middleware (must be last)
app.use(errorHandler);

export default app;

