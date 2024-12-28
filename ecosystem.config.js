module.exports = {
  apps: [{
    name: 'belief-system',
    script: './dist/index.js',
    instances: 'max',
    exec_mode: 'cluster',
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    wait_ready: true,
    kill_timeout: 3000,
    listen_timeout: 10000,
    max_restarts: 10,
    restart_delay: 4000,
    error_file: 'logs/pm2/error.log',
    out_file: 'logs/pm2/out.log',
    merge_logs: true,
    time: true
  }]
}; 