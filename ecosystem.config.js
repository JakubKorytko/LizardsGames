/**
 * PM2 ecosystem configuration
 * Run with: pm2 start ecosystem.config.js
 */
module.exports = {
  apps: [{
    name: 'LizardsGames',
    script: './server.js',
    instances: 1,
    exec_mode: 'fork',
    watch: false,
    ignore_watch: ['public', 'node_modules', 'data'],
    watch_options: {
      followSymlinks: false
    },
    env: {
      NODE_ENV: 'production',
      PORT: 3001
    },
    error_file: './logs/pm2-error.log',
    out_file: './logs/pm2-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    autorestart: true,
    max_memory_restart: '1G'
  }]
};

