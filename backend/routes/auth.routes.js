// routes/auth.routes.js
// Make sure dotenv.config() is called in server.js BEFORE this file is required.

const express = require('express');
const router  = express.Router();
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');

// ── Model imports — adjust paths to match your folder structure ──────────────
// If your models folder is at the root level: require('./models/User')
// If this file is inside a routes/ folder:    require('../models/User')
const User  = require('../models/User');
const Admin = require('../models/Admin');
const Owner = require('../models/Owner');

// ════════════════════════════════════════════════════════════════
//  UNIFIED LOGIN
// ════════════════════════════════════════════════════════════════
router.post('/login', async (req, res) => {
  try {
    const { email, password, adminCode } = req.body;
    console.log('Login attempt for:', email);

    if (!email || !password)
      return res.status(400).json({ message: 'Email and password are required' });

    // ── Admin path (only when adminCode is sent) ──────────────────
    if (adminCode) {
      const admin = await Admin.findOne({ email });
      if (!admin)
        return res.status(401).json({ message: 'No admin account found with this email' });

      if (adminCode !== admin.adminCode)
        return res.status(401).json({ message: 'Invalid admin secret key' });

      const isMatch = await bcrypt.compare(password, admin.password);
      if (!isMatch)
        return res.status(401).json({ message: 'Incorrect password' });

      const token = jwt.sign(
        { id: admin._id, role: 'admin', name: admin.name, email: admin.email },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
      );
      return res.json({ token, role: 'admin', name: admin.name });
    }

    // ── Owner path ────────────────────────────────────────────────
    const owner = await Owner.findOne({ email });
    if (owner) {
      const isMatch = await bcrypt.compare(password, owner.password);
      if (!isMatch)
        return res.status(401).json({ message: 'Incorrect password' });

      // Block login if admin hasn't approved this owner yet
      if (owner.status === 'pending')
        return res.status(403).json({ message: 'Your account is awaiting admin approval.' });

      if (owner.status === 'rejected')
        return res.status(403).json({ message: 'Your account has been rejected. Contact support.' });

      const token = jwt.sign(
        { id: owner._id, role: 'owner', name: owner.name, email: owner.email },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
      );
      return res.json({ token, role: 'owner', name: owner.name });
    }

    // ── User path ─────────────────────────────────────────────────
    const user = await User.findOne({ email });
    if (user) {
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch)
        return res.status(401).json({ message: 'Incorrect password' });

      const token = jwt.sign(
        { id: user._id, role: 'user', name: user.name, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
      );
      return res.json({ token, role: 'user', name: user.name });
    }

    // No account found in any collection
    return res.status(404).json({ message: 'No account found with this email' });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// ════════════════════════════════════════════════════════════════
//  REGISTER — USER
// ════════════════════════════════════════════════════════════════
router.post('/user/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: 'Name, email and password are required' });

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'An account with this email already exists' });

    const hashed = await bcrypt.hash(password, 10);
    await new User({ name, email, password: hashed }).save();

    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    console.error('User register error:', err);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// ════════════════════════════════════════════════════════════════
//  REGISTER — OWNER
// ════════════════════════════════════════════════════════════════
router.post('/owner/register', async (req, res) => {
  try {
    const { email, password, name, licenseNo } = req.body;

    if (!name || !email || !password || !licenseNo)
      return res.status(400).json({ message: 'Name, email, password and license number are required' });

    const existing = await Owner.findOne({ email });
    if (existing) return res.status(400).json({ message: 'An account with this email already exists' });

    const hashed = await bcrypt.hash(password, 10);
    // status defaults to 'pending' — admin must approve before owner can log in
    await new Owner({ name, email, password: hashed, licenseNo }).save();

    res.status(201).json({ message: 'Owner registered successfully. Please wait for admin approval before logging in.' });
  } catch (err) {
    console.error('Owner register error:', err);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// ════════════════════════════════════════════════════════════════
//  REGISTER — ADMIN  (keep this private / remove in production)
// ════════════════════════════════════════════════════════════════
router.post('/admin/register', async (req, res) => {
  try {
    const { email, password, name, adminCode } = req.body;

    if (!name || !email || !password || !adminCode)
      return res.status(400).json({ message: 'All fields including admin secret key are required' });

    const existing = await Admin.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Admin account already exists' });

    const hashed = await bcrypt.hash(password, 10);
    await new Admin({ name, email, password: hashed, adminCode }).save();

    res.status(201).json({ message: 'Admin registered successfully' });
  } catch (err) {
    console.error('Admin register error:', err);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

module.exports = router;