import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/User.js';

dotenv.config();

const [nameArg, emailArg, passwordArg] = process.argv.slice(2);

const createOrPromoteAdmin = async () => {
  await connectDB();

  const name = nameArg || process.env.ADMIN_NAME || 'QuizMaster Admin';
  const email = (emailArg || process.env.ADMIN_EMAIL || '').toLowerCase().trim();
  const password = passwordArg || process.env.ADMIN_PASSWORD || 'Admin123!';

  if (!email) {
    throw new Error(
      'Admin email is required. Usage: npm run create-admin -- "Admin Name" "admin@example.com" "StrongPassword123"'
    );
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    existingUser.name = name || existingUser.name;
    existingUser.role = 'admin';

    if (passwordArg || process.env.ADMIN_PASSWORD) {
      existingUser.password = password;
    }

    await existingUser.save();

    console.log(`Existing user promoted to admin: ${existingUser.email}`);
    process.exit(0);
  }

  const admin = await User.create({
    name,
    email,
    password,
    role: 'admin',
  });

  console.log(`Admin created successfully: ${admin.email}`);
  process.exit(0);
};

createOrPromoteAdmin().catch((error) => {
  console.error(`Create admin error: ${error.message}`);
  process.exit(1);
});
