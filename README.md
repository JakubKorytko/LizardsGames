# LizardsGames Website

A modern, refactored website for showcasing LizardsGames projects.

## Features

- Clean, modular codebase structure
- ES6+ JavaScript modules
- Express.js server with organized routes
- Custom web components
- Responsive design
- Environment-based configuration

## Project Structure

```
├── src/                    # Source code
│   ├── config/            # Configuration files
│   ├── routes/            # Route handlers
│   ├── services/          # Business logic services
│   ├── middleware/        # Express middleware
│   └── app.js            # Express app setup
├── public/                # Static assets (renamed from static/)
│   ├── js/               # JavaScript files
│   │   ├── components/   # Custom web components
│   │   ├── utils/        # Utility functions
│   │   └── app.js        # Main application entry
│   ├── css/              # Stylesheets
│   └── gfx/              # Graphics and images
├── views/                 # Handlebars templates
│   ├── layouts/          # Layout templates
│   └── partials/         # Partial templates
├── data/                  # JSON data files
└── server.js             # Server entry point
```

## Getting Started

### Prerequisites

- Node.js >= 18.0.0
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file (copy from `.env.example`):
   ```bash
   cp .env.example .env
   ```

4. Configure environment variables in `.env`:
   ```
   PORT=3001
   NODE_ENV=development
   ```

### Running the Application

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:3001` (or the port specified in your `.env` file).

## Scripts

- `npm start` - Start the server in production mode
- `npm run dev` - Start the server in development mode with nodemon
- `npm test` - Run tests (to be implemented)

## Configuration

Configuration is managed through environment variables. See `.env.example` for available options.

## Technologies Used

- **Backend:**
  - Express.js 5.x
  - Express Handlebars
  - CORS

- **Frontend:**
  - Vanilla JavaScript (ES6+ modules)
  - Custom Web Components
  - jQuery (for legacy compatibility)
  - Particles.js

## Development

The codebase follows modern JavaScript practices:

- ES6+ modules
- Separation of concerns
- Modular architecture
- Error handling
- Environment-based configuration

## License

ISC

## Author

Jakub Korytko

