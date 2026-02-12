export const environment = {
  production: false,
  demo: true,
  apiUrl: 'https://demo-api.example.com/api', // Esta URL no se usará en modo demo
  googleClientId: '', // Not required in demo mode
  appName: 'SMS Web Application - DEMO',
  version: '1.0.0-demo',
  demoCredentials: {
    user: {
      email: 'demo@usuario.com',
      password: 'demo123'
    },
    admin: {
      email: 'admin@demo.com',
      password: 'admin123'
    }
  }
};
