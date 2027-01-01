import fs from 'fs';
import path from 'path';
import pg from 'pg';
import bcrypt from 'bcryptjs';

const envPath = path.join(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
  const raw = fs.readFileSync(envPath, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

const dummyUsers = [
  {
    name: 'Vinterlys Admin',
    email: 'admin@vinterlys.com',
    password: 'Admin@123',
    role: 'admin'
  },
  {
    name: 'Vinterlys Staff',
    email: 'staff@vinterlys.com',
    password: 'Staff@123',
    role: 'staff'
  },
  {
    name: 'Vinterlys User',
    email: 'user@vinterlys.com',
    password: 'User@123',
    role: 'user'
  }
];

async function run() {
  await client.connect();
  console.log('Connected to Supabase PostgreSQL');

  // Ensure default role is 'user' and migrate any legacy 'customer' rows
  await client.query(`ALTER TABLE users ALTER COLUMN role SET DEFAULT 'user'`);
  await client.query(`UPDATE users SET role = 'user' WHERE role = 'customer'`);
  await client.query(`ALTER TABLE orders ALTER COLUMN status SET DEFAULT 'pending'`);

  // Seed dummy users for all 3 roles
  const userIds = {};
  for (const u of dummyUsers) {
    const hash = await bcrypt.hash(u.password, 10);
    const res = await client.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO UPDATE SET
         name = EXCLUDED.name,
         password_hash = EXCLUDED.password_hash,
         role = EXCLUDED.role,
         updated_at = NOW()
       RETURNING id, name, email, role`,
      [u.name, u.email, hash, u.role]
    );
    userIds[u.role] = res.rows[0].id;
    console.log('Seeded user:', res.rows[0]);
  }

  // Ensure there are sample orders to manage in Admin & Staff dashboards
  const existingOrders = await client.query(`SELECT COUNT(*)::int AS cnt FROM orders`);
  if (existingOrders.rows[0].cnt < 2) {
    const sample1 = await client.query(
      `INSERT INTO orders (user_id, customer_email, total_amount, status)
       VALUES ($1, $2, $3, 'pending')
       RETURNING id`,
      [userIds.user, 'user@vinterlys.com', 900]
    );
    await client.query(
      `INSERT INTO order_items (order_id, item_id, name, subtitle, unit_price, qty)
       VALUES ($1, 'polar-night-50 g', 'Polar Night', '50 g · 72% dark · Tumaco', 450, 2)`,
      [sample1.rows[0].id]
    );

    const sample2 = await client.query(
      `INSERT INTO orders (user_id, customer_email, total_amount, status)
       VALUES ($1, $2, $3, 'accepted')
       RETURNING id`,
      [userIds.user, 'user@vinterlys.com', 1040]
    );
    await client.query(
      `INSERT INTO order_items (order_id, item_id, name, subtitle, unit_price, qty)
       VALUES ($1, 'winter-box-dozen', 'Winter Box · Dozen', '12 bonbons · Polar Night wrap', 1040, 1)`,
      [sample2.rows[0].id]
    );
    console.log('Seeded 2 sample orders');
  }

  await client.end();
}

run().catch((err) => {
  console.error('Seed roles failed:', err);
  process.exit(1);
});
