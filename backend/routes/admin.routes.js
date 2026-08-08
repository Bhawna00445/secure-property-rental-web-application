// routes/admin.routes.js
// Register in server.js as: app.use('/api/admin', require('./routes/admin.routes'));

const express  = require('express');
const router   = express.Router();
const jwt      = require('jsonwebtoken');
const Property = require('../models/property.model');
const Owner    = require('../models/Owner');   // ← fixed: was '../models/owner.model'

// ── Middleware: verify JWT & admin role ───────────────────────────────────────
function verifyAdmin(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ message: 'No token provided' });

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'admin') return res.status(403).json({ message: 'Admins only' });
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

// ════════════════════════════════════════════════════════════════
//  OWNER ROUTES
// ════════════════════════════════════════════════════════════════

// GET /api/admin/pending-owners
router.get('/pending-owners', verifyAdmin, async (req, res) => {
  try {
    const owners = await Owner.find({ status: 'pending' }).select('-password');
    res.json(owners);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/admin/approve-owner/:id
router.put('/approve-owner/:id', verifyAdmin, async (req, res) => {
  try {
    const owner = await Owner.findByIdAndUpdate(
      req.params.id,
      { status: 'approved' },
      { new: true }
    );
    if (!owner) return res.status(404).json({ message: 'Owner not found' });
    res.json({ message: 'Owner approved', owner });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/admin/reject-owner/:id
router.put('/reject-owner/:id', verifyAdmin, async (req, res) => {
  try {
    const owner = await Owner.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected' },
      { new: true }
    );
    if (!owner) return res.status(404).json({ message: 'Owner not found' });
    res.json({ message: 'Owner rejected', owner });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE /api/admin/remove-owner/:id
router.delete('/remove-owner/:id', verifyAdmin, async (req, res) => {
  try {
    const owner = await Owner.findByIdAndDelete(req.params.id);
    if (!owner) return res.status(404).json({ message: 'Owner not found' });
    const result = await Property.deleteMany({ ownerId: req.params.id });
    res.json({ message: 'Owner and their properties removed', deletedProperties: result.deletedCount });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ════════════════════════════════════════════════════════════════
//  PROPERTY ROUTES
// ════════════════════════════════════════════════════════════════

// GET /api/admin/properties — all properties (all statuses)
router.get('/properties', verifyAdmin, async (req, res) => {
  try {
    const properties = await Property.find().sort({ createdAt: -1 });
    res.json(properties);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/admin/properties/pending
router.get('/properties/pending', verifyAdmin, async (req, res) => {
  try {
    const properties = await Property.find({ status: 'pending' }).sort({ createdAt: -1 });
    res.json(properties);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE /api/admin/remove-property/:id
router.delete('/remove-property/:id', verifyAdmin, async (req, res) => {
  try {
    const deleted = await Property.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Property not found' });
    res.json({ message: 'Property deleted', id: req.params.id });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;