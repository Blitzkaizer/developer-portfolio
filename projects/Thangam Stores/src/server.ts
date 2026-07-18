import express from 'express';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import { registerCartRoutes } from './routes/cartRoutes';
import { registerWhatsAppRoutes } from './routes/whatsappRoutes';
import { registerAuthRoutes } from './routes/authRoutes';
import { registerAddressRoutes } from './routes/addressRoutes';

// Load environment variables from .env
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Custom CORS middleware to support local development port variations
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// Middleware configurations
// IMPORTANT: Twilio webhook payloads are sent as application/x-www-form-urlencoded
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

// Log incoming API calls
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Expose a basic health check endpoint
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'UP', message: 'Thangam Microservice is healthy.' });
});

// Register existing Recommendation API routes
registerCartRoutes(app);

// Register new Twilio WhatsApp Webhook and Developer routes
registerWhatsAppRoutes(app);

// Register Authentication & Session routes
registerAuthRoutes(app);

// Register Geospatial Location & Address Management routes
registerAddressRoutes(app);

// Start the server
app.listen(PORT, () => {
  console.log(`===================================================`);
  console.log(`🚀 Thangam Backend Microservice running on Port: ${PORT}`);
  console.log(`🔗 Health Check: http://localhost:${PORT}/health`);
  console.log(`🔗 Recommendations: http://localhost:${PORT}/api/v1/cart/suggestions?user_id=123`);
  console.log(`🔗 Twilio Webhook (Status): http://localhost:${PORT}/api/v1/whatsapp/webhook/status`);
  console.log(`🔗 Twilio Webhook (Incoming): http://localhost:${PORT}/api/v1/whatsapp/webhook/incoming`);
  console.log(`===================================================`);
});
