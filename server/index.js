import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import inventoryRoutes from './routes/inventoryRoutes.js';
import { ensureDatabaseSeeded } from './database/seedDatabase.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use('/api', inventoryRoutes);

app.use((err, _req, res, _next) => {
  console.error('[WABIR API Error]:', err);
  res.status(500).json({ ok: false, message: 'Terjadi kesalahan pada server.' });
});

// Jalankan server standalone jika bukan di lingkungan Vercel Serverless
if (!process.env.VERCEL) {
  ensureDatabaseSeeded()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server Toko WABIR berjalan pada http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('[WABIR DB Startup Error]:', err.message);
      process.exit(1);
    });
}

export default app;
