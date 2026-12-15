import 'dotenv/config';
import mongoose from 'mongoose';
import { seedDefaultPackages } from './seedPackages.ts';

const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/donor_registry';

async function runSeed() {
  try {
    console.log(`Connecting to MongoDB at ${MONGODB_URI}...`);
    await mongoose.connect(MONGODB_URI);
    const count = await seedDefaultPackages();
    console.log(`Successfully seeded ${count} sample packages (Starter, Standard, Premium).`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('MongoDB seed failed:', err);
    process.exit(1);
  }
}

runSeed();
