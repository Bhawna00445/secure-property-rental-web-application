const mongoose = require('mongoose');

const ownerSchema = new mongoose.Schema({
  name:      { type: String, required: true },
  email:     { type: String, required: true, unique: true },
  password:  { type: String, required: true },
  licenseNo: { type: String, required: true },
  // 'pending' = awaiting admin approval, 'approved' = can log in, 'rejected' = denied
  status:    { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('Owner', ownerSchema);