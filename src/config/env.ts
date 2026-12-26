import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

// 1. Load local .env if present
dotenv.config();

// 2. Local fallback: load shared LinkedInBot/.env when running locally
const sharedEnvPath = path.resolve(__dirname, '../../../LinkedInBot/.env');
if (!process.env.CI && fs.existsSync(sharedEnvPath)) {
  dotenv.config({ path: sharedEnvPath, override: false });
}

export const env = {
  baseUrl: process.env.APEX_BASE_URL || 'http://127.0.0.1:4173',
  username: process.env.APEX_USERNAME || 'QA_AUTOMATION',
  password: process.env.APEX_PASSWORD || 'ApexDemo2026!'
};
