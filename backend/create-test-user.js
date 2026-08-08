const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Admin = require('./models/Admin');
const Owner = require('./models/Owner');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const hashed = await bcrypt.hash('test1234', 10);

  await User.create({ email: 'user@test.com', password: hashed });
  await Admin.create({ email: 'admin@test.com', password: hashed, adminCode: 'ADMIN123' });
  await Owner.create({ email: 'owner@test.com', password: hashed, licenseNo: 'LIC123' });

  console.log('✅ Test accounts created!');
  mongoose.disconnect();
});