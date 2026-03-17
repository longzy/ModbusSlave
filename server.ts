import express from 'express';
import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import swaggerUi from 'swagger-ui-express';
import * as dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

import { ModbusServer } from './server/slave/ModbusServer';
import { SimulationEngine } from './server/slave/SimulationEngine';
import { SocketHandler } from './server/api/SocketHandler';
import { slaveManager } from './server/slave/SlaveManager';
import { swaggerDocument } from './server/api/swagger';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new SocketServer(httpServer, {
    cors: { origin: "*", methods: ["GET", "POST"] }
  });

  const PORT = process.env.WEB_PORT ? parseInt(process.env.WEB_PORT) : 3000;
  const MODBUS_PORT = 5020;

  // Initialize Modules
  const socketHandler = new SocketHandler(io);
  const broadcast = () => socketHandler.broadcastUpdate();

  const modbusServer = new ModbusServer(broadcast);
  socketHandler.setModbusServer(modbusServer);
  
  const simulationEngine = new SimulationEngine(
    broadcast,
    (slaveId, message) => {
      io.emit('script-log', { slaveId, message, timestamp: new Date().toISOString() });
    }
  );
  simulationEngine.start();

  // --- REST API for Headless / Automated Testing ---
  app.use(express.json());
  
  // Swagger UI
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

  // Get all slaves data
  app.get('/api/slaves', (req, res) => {
    res.json(slaveManager.getAllSlaves());
  });

  // Get specific slave
  app.get('/api/slaves/:unitId', (req, res) => {
    const slave = slaveManager.getSlave(parseInt(req.params.unitId));
    if (!slave) return res.status(404).json({ error: 'Slave not found' });
    res.json(slave);
  });

  // Write to registers
  app.post('/api/slaves/:unitId/registers', (req, res) => {
    const { address, value } = req.body;
    slaveManager.updateRegister(parseInt(req.params.unitId), 'holding', address, value);
    broadcast();
    res.json({ success: true });
  });

  app.post('/api/slaves/:unitId/input-registers', (req, res) => {
    const { address, value } = req.body;
    slaveManager.updateRegister(parseInt(req.params.unitId), 'input', address, value);
    broadcast();
    res.json({ success: true });
  });

  // Write to coils
  app.post('/api/slaves/:unitId/coils', (req, res) => {
    const { address, value } = req.body;
    slaveManager.updateRegister(parseInt(req.params.unitId), 'coil', address, value);
    broadcast();
    res.json({ success: true });
  });

  app.post('/api/slaves/:unitId/discrete-inputs', (req, res) => {
    const { address, value } = req.body;
    slaveManager.updateRegister(parseInt(req.params.unitId), 'discrete', address, value);
    broadcast();
    res.json({ success: true });
  });

  // --- Simulation API ---
  app.post('/api/slaves/:unitId/simulation/start', (req, res) => {
    slaveManager.toggleSimulation(parseInt(req.params.unitId), true);
    broadcast();
    res.json({ success: true });
  });

  app.post('/api/slaves/:unitId/simulation/stop', (req, res) => {
    slaveManager.toggleSimulation(parseInt(req.params.unitId), false);
    broadcast();
    res.json({ success: true });
  });

  app.post('/api/slaves/:unitId/rules', (req, res) => {
    slaveManager.updateRules(parseInt(req.params.unitId), req.body);
    broadcast();
    res.json({ success: true });
  });

  app.get('/api/slaves/:unitId/logs', (req, res) => {
    res.json(simulationEngine.getLogs(parseInt(req.params.unitId)));
  });

  // --- Snapshots API ---
  app.post('/api/slaves/:unitId/snapshots', (req, res) => {
    const { name } = req.body;
    const snapshot = slaveManager.createSnapshot(parseInt(req.params.unitId), name);
    if (!snapshot) return res.status(404).json({ error: 'Slave not found' });
    broadcast();
    res.json(snapshot);
  });

  app.post('/api/slaves/:unitId/snapshots/:snapshotId/apply', (req, res) => {
    slaveManager.applySnapshot(parseInt(req.params.unitId), req.params.snapshotId);
    broadcast();
    res.json({ success: true });
  });

  app.delete('/api/slaves/:unitId/snapshots/:snapshotId', (req, res) => {
    slaveManager.deleteSnapshot(parseInt(req.params.unitId), req.params.snapshotId);
    broadcast();
    res.json({ success: true });
  });

  // Get/Update Config
  app.get('/api/config', (req, res) => res.json(slaveManager.getConfig()));
  app.post('/api/config', (req, res) => {
    slaveManager.updateConfig(req.body);
    modbusServer.restart();
    broadcast();
    res.json({ success: true });
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    
    // SPA Fallback for development
    app.get('*', async (req, res, next) => {
      const url = req.originalUrl;
      if (url.startsWith('/api')) return next();
      
      try {
        const fs = await import('fs/promises');
        let template = await fs.readFile(path.resolve(__dirname, 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Web Server running on http://localhost:${PORT}`);
  });
}

startServer();
