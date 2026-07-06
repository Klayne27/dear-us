import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

dotenv.config();

const requiredVars = [
  'MONGODB_URI', 'USER1_USERNAME', 'USER1_PASSWORD', 'USER2_USERNAME', 'USER2_PASSWORD',
];

for (const key of requiredVars) {
  if (!process.env[key]) {
    console.error(`Missing required env variable: ${key}`);
    process.exit(1);
  }
}

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');

    const users = [
      {
        username: process.env.USER1_USERNAME.toLowerCase().trim(),
        password: process.env.USER1_PASSWORD,
        name: process.env.USER1_NAME || 'Partner One',
      },
      {
        username: process.env.USER2_USERNAME.toLowerCase().trim(),
        password: process.env.USER2_PASSWORD,
        name: process.env.USER2_NAME || 'Partner Two',
      },
    ];

    for (const userData of users) {
      const existing = await User.findOne({ username: userData.username });
      if (existing) {
        console.log(`User "${userData.username}" already exists. Skipping.`);
        continue;
      }

      const salt = await bcrypt.genSalt(12);
      const hashedPassword = await bcrypt.hash(userData.password, salt);

      await User.create({
        username: userData.username,
        password: hashedPassword,
        name: userData.name,
      });

      console.log(`Created user: ${userData.username}`);
    }

    console.log('Seeding complete! 💗');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seed();
