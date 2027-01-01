import app from '../server/index.js';
import { ensureDatabaseSeeded } from '../server/database/seedDatabase.js';

let seeded = false;

export default async function handler(req, res) {
  if (!seeded) {
    try {
      await ensureDatabaseSeeded();
      seeded = true;
    } catch (err) {
      console.error('[WABIR Serverless Seed Error]:', err.message);
    }
  }
  return app(req, res);
}
