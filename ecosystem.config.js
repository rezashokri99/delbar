module.exports = {
  apps: [
    {
      name: 'delbar-api',
      cwd: __dirname + '/services/api',
      script: 'dist/main.js',
      env: {
        NODE_ENV: 'production',
      },
      autorestart: true,
      watch: false,
      max_restarts: 10,
    },
  ],
};
