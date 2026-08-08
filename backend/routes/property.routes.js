const express = require('express');
const router  = express.Router();
const Property = require('../models/property.model');
const jwt = require('jsonwebtoken');

// ── Auth middleware ───────────────────────────────────────────────
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role))
      return res.status(403).json({ message: 'Forbidden' });
    next();
  };
}

// ── Public: Get all APPROVED properties (home page) ──────────────
router.get('/', async (req, res) => {
  try {
    const properties = await Property.find({ status: 'approved' });
    res.json(properties);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Owner: Get their own properties (all statuses) ───────────────
router.get('/my', authMiddleware, requireRole('owner'), async (req, res) => {
  try {
    const properties = await Property.find({ ownerId: req.user.id });
    res.json(properties);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Admin: Get all PENDING properties ────────────────────────────
router.get('/pending', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const properties = await Property.find({ status: 'pending' });
    res.json(properties);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Admin: Get ALL properties ─────────────────────────────────────
router.get('/all', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const properties = await Property.find();
    res.json(properties);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Admin: Approve a property ────────────────────────────────────
router.put('/:id/approve', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const property = await Property.findByIdAndUpdate(
      req.params.id,
      { status: 'approved' },
      { new: true }
    );
    if (!property) return res.status(404).json({ message: 'Property not found' });
    res.json({ message: 'Property approved', property });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Admin: Reject a property ─────────────────────────────────────
router.put('/:id/reject', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const property = await Property.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected' },
      { new: true }
    );
    if (!property) return res.status(404).json({ message: 'Property not found' });
    res.json({ message: 'Property rejected', property });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Owner: Add a property (goes to pending) ───────────────────────
router.post('/', authMiddleware, requireRole('owner'), async (req, res) => {
  try {
    const property = new Property({
      ...req.body,
      ownerId:    req.user.id,
      ownerName:  req.user.name  || '',
      ownerEmail: req.user.email || '',
      status: 'pending'
    });
    await property.save();
    res.status(201).json(property);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ── Owner/Admin: Get single property ──────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found' });
    res.json(property);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Owner/Admin: Update property ─────────────────────────────────
router.put('/:id', authMiddleware, requireRole('owner', 'admin'), async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found' });

    // Owners can only update their own properties
    if (req.user.role === 'owner' && property.ownerId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden: you do not own this property' });
    }

    const updated = await Property.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ── Owner/Admin: Delete property ─────────────────────────────────
router.delete('/:id', authMiddleware, requireRole('owner', 'admin'), async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found' });

    // Owners can only delete their own properties
    if (req.user.role === 'owner' && property.ownerId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden: you do not own this property' });
    }

    await Property.findByIdAndDelete(req.params.id);
    res.json({ message: 'Property deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;