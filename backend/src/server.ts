import path from 'path';
import dotenv from 'dotenv';
// Load .env before any module reads process.env
dotenv.config({ path: path.resolve(__dirname, '../.env') });

import express from 'express';
import cors from 'cors';
import { getPersonasForPayload } from './agents/personas';
import { runDebate } from './agents/engine';
import { IdeaPayload, IdeaCategory } from './types';

const app = express();
const port = process.env.PORT || 3001;

// Middlewares
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));
app.use(express.json());

// Get available personas
app.get('/api/personas', (req, res) => {
  const category = (req.query.category as IdeaCategory) || 'GENERAL';
  const techStack = (req.query.techStack as string) || '';
  const targetAudience = (req.query.targetAudience as string) || '';

  const personas = getPersonasForPayload(category, techStack, targetAudience);

  const personaList = Object.entries(personas).map(([role, def]) => ({
    role,
    name: def.name,
    avatar: def.avatar,
    color: def.color,
    roleDescription: def.roleDescription,
    focus: def.focus
  }));
  res.json(personaList);
});

// Run adversarial debate (streams via event-stream)
app.post('/api/debate', async (req, res) => {
  const payload: IdeaPayload = req.body;

  if (!payload.title || !payload.description || !payload.selectedPersonas) {
    return res.status(400).json({ error: 'Missing required fields in payload.' });
  }

  // Set streaming headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders(); // Establish stream

  // Callback to push events to client
  const sendEvent = (event: string, data: any) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  try {
    await runDebate(payload, (event, data) => {
      sendEvent(event, data);
    });
  } catch (err: any) {
    console.error('Server error in debate routing:', err);
    sendEvent('error', { message: 'Internal server error.' });
  } finally {
    res.end();
  }
});

// Start Server
app.listen(port, () => {
  console.log(`[server]: AI Debate Partner API running at http://localhost:${port}`);
});
