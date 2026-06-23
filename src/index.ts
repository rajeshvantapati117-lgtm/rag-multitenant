import express from 'express';
import dotenv from 'dotenv';
import { connectDB } from './db';
import tenantRoutes from './api/tenantRoutes';
import documentRoutes from './api/documentRoutes';
import queryRoutes from './api/queryRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', async (req, res) => {
  try {
    const { pool } = await import('./db');
    await pool.query('SELECT 1');
    res.json({
      success: true,
      data: {
        status: 'healthy',
        database: 'connected',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      data: { status: 'unhealthy', database: 'disconnected' },
    });
  }
});

// Routes
app.use('/tenant', tenantRoutes);
app.use('/tenant', documentRoutes);
app.use('/tenant', queryRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// Start server
const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
};

start();

export default app;