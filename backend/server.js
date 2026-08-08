// server.js  — dotenv MUST be the very first line
require('dotenv').config();

const express    = require('express');
const mongoose   = require('mongoose');
const cors       = require('cors');

const app = express();

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: 'http://localhost:4200', credentials: true }));
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',       require('./routes/auth.routes'));
app.use('/api/admin',      require('./routes/admin.routes'));
app.use('/api/properties', require('./routes/property.routes'));

// ── MongoDB connection ────────────────────────────────────────────────────────
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(8080, () => console.log('🚀 Server running on http://localhost:8080'));
  })
  .catch(err => console.error('❌ MongoDB connection error:', err));