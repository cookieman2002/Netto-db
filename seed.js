require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const seedUsers = [
  { username: 'admin',    password: 'hello',      role: 'admin',    name: 'Admin User' },
  { username: 'manager',  password: 'manager123', role: 'manager',  name: 'Store Manager' },
  { username: 'employee', password: 'emp123',     role: 'employee', name: 'Regular Employee' },
];

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteMany({}); // fresh start (optional)

  for (const u of seedUsers) {
    const hash = await bcrypt.hash(u.password, 10);
    await User.create({ ...u, password: hash });
  }

  console.log('Seeded users ✅');
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});