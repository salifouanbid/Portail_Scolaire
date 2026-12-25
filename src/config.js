const path = require('path');
require('dotenv').config({ quiet: true });

const root = path.join(__dirname, '..');
const isProd = process.env.NODE_ENV === 'production';
const isVercel = process.env.VERCEL === '1' || Boolean(process.env.VERCEL_ENV);

const databaseUrl = String(process.env.DATABASE_URL || '').trim();

// Vercel utilise un système de fichiers éphémère : SQLite dans /tmp ferait
// disparaître les données à la prochaine instance/redéploiement. En production,
// on refuse donc de démarrer sans base PostgreSQL persistante au lieu de donner
// l'impression trompeuse que l'application fonctionne normalement.
if (isVercel && isProd && !databaseUrl) {
  throw new Error('DATABASE_URL est obligatoire sur Vercel en production : configurez une base PostgreSQL persistante.');
}

const config = {
  root,
  isProd,
  port: parseInt(process.env.PORT || '3000', 10),
  // Nombre de proxys devant l'application (Nginx = 1). Cloudflare + Nginx = 2. 0 = aucun (accès direct).
  trustProxy: parseInt(process.env.TRUST_PROXY || (isProd ? '1' : '0'), 10),
  appUrl: (process.env.APP_URL || `http://localhost:${process.env.PORT || 3000}`).replace(/\/$/, ''),
  jwtSecret: process.env.JWT_SECRET || '',
  // Vercel monte /var/task en lecture seule et son disque n'est pas persistant.
  // Ce repli évite le crash de démarrage en attendant la bascule PostgreSQL.
  dbPath: process.env.DB_PATH || (isVercel ? '/tmp/portail.db' : path.resolve(root, './data/portail.db')),
  dbDriver: process.env.DB_DRIVER || 'auto',
  databaseUrl,
  databaseProvider: process.env.DB_PROVIDER || (process.env.DATABASE_URL ? 'postgres' : 'sqlite'),
  uploadDir: process.env.UPLOAD_DIR || (isVercel ? '/tmp/portail-uploads' : path.resolve(root, './uploads')),
  cookieSecure:
    process.env.COOKIE_SECURE !== undefined ? process.env.COOKIE_SECURE === 'true' : isProd,
  superadmin: {
    username: (process.env.SUPERADMIN_USERNAME || 'superadmin').toLowerCase(),
    password: process.env.SUPERADMIN_PASSWORD || '',
  },
  whatsapp: {
    accessToken: process.env.WHATSAPP_ACCESS_TOKEN || '',
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
    businessNumber: process.env.WHATSAPP_BUSINESS_NUMBER || '',
  },
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || 'Portail Scolaire <no-reply@localhost>',
  },
};

if (!config.jwtSecret) {
  if (isProd) {
    console.error('\n[ERREUR] JWT_SECRET est obligatoire en production (voir .env.example).\n');
    process.exit(1);
  }
  config.jwtSecret = 'dev-only-secret-change-me';
  console.warn('[avertissement] JWT_SECRET absent : secret de développement utilisé (OK en local uniquement).');
}

module.exports = config;
