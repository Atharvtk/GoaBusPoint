import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import stopRoutes from './src/routes/stopRoutes.js';

dotenv.config();
const app = express();

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', app: 'GoaBusPoint API' });
});

app.use('/api/stops', stopRoutes);

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`GoaBusPoint API running on http://localhost:${port}`));
