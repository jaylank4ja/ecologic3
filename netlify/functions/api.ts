import express from 'express';
import serverless from 'serverless-http';
import { apiRouter } from '../../src/server-app';

const app = express();
app.use(express.json());

// Cross-origin and routing support
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, PATCH, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'X-Requested-With,content-type,Authorization,x-stripe-secret-key,x-stripe-publishable-key,x-supabase-url,x-supabase-anon-key,x-supabase-service-role-key');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Since redirects will forward /api/* to /.netlify/functions/api/*,
// mount at both '/api' and '/' to safely handle all forwarded paths
app.use('/api', apiRouter);
app.use('/', apiRouter);

export const handler = serverless(app);
