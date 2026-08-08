const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  homeName:    { type: String, required: true },
  src:         { type: String },
  description: { type: String },
  price:       { type: String },
  location:    { type: String },
  bedrooms:    { type: Number },
  bathrooms:   { type: Number },
  type:        { type: String },
  ownerId:     { type: mongoose.Schema.Types.ObjectId, ref: 'Owner' },
  ownerName:   { type: String },
  ownerEmail:  { type: String },
  // 'pending' = waiting for admin approval, 'approved' = live, 'rejected' = denied
  status:      { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('Property', propertySchema);