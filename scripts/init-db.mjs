import fs from 'fs';
import path from 'path';
import pg from 'pg';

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

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('Missing DATABASE_URL in .env.local');
  process.exit(1);
}

const client = new pg.Client({
  connectionString,
  ssl: { rejectUnauthorized: false }
});

const schemaSQL = `
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  index_label TEXT NOT NULL,
  name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  chocolate TEXT NOT NULL,
  notes TEXT NOT NULL,
  base_price INTEGER NOT NULL,
  is_light BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  customer_email TEXT,
  total_amount INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'placed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  item_id TEXT NOT NULL,
  name TEXT NOT NULL,
  subtitle TEXT,
  unit_price INTEGER NOT NULL,
  qty INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS winter_boxes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  size_id TEXT NOT NULL,
  size_name TEXT NOT NULL,
  bonbon_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  wrap_id TEXT NOT NULL,
  recipient TEXT,
  message TEXT,
  price INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`;

const seedProducts = [
  {
    id: 'polar-night',
    index_label: '01',
    name: 'Polar Night',
    tagline: 'DARKEST NIGHT, DEEPEST COCOA.',
    description:
      '72% dark chocolate snapped open over a blackcurrant and juniper ganache. Inky, tart and a little piney, made for the longest night of the year.',
    chocolate: '72% dark · Tumaco',
    notes: 'Blackcurrant · juniper · cacao nib',
    base_price: 450,
    is_light: false
  },
  {
    id: 'lingonberry-frost',
    index_label: '02',
    name: 'Lingonberry Frost',
    tagline: 'TART, BRIGHT, A LITTLE WILD.',
    description:
      'Ruby chocolate over a jewel-bright lingonberry jelly and a white chocolate cream, finished with a hoar-frost of crystal sugar.',
    chocolate: 'Ruby · 47%',
    notes: 'Lingonberry · white cream · frost sugar',
    base_price: 420,
    is_light: false
  },
  {
    id: 'cardamom-gold',
    index_label: '03',
    name: 'Cardamom Gold',
    tagline: 'A SATURDAY BUN, IN A BAR.',
    description:
      'Caramelised blond chocolate holding a slow-cooked brown-butter cardamom caramel and the crunch of pearl sugar.',
    chocolate: 'Blond · 35%',
    notes: 'Brown butter · cardamom · pearl sugar',
    base_price: 480,
    is_light: false
  },
  {
    id: 'spruce-sea-salt',
    index_label: '04',
    name: 'Spruce & Sea Salt',
    tagline: 'A WALK IN THE FOREST, SALTED.',
    description:
      '40% milk chocolate with hazelnut praline and whole roasted hazelnuts, finished with spruce tips and flakes of sea salt.',
    chocolate: 'Milk · 40%',
    notes: 'Hazelnut praline · spruce tip · sea salt',
    base_price: 460,
    is_light: false
  },
  {
    id: 'bilberry-dusk',
    index_label: '05',
    name: 'Bilberry Dusk',
    tagline: 'THE VIOLET HOUR, IN CHOCOLATE.',
    description:
      'White chocolate marbled with wild bilberry, broken open over a glossy bilberry compote. Soft, jammy and deeply violet.',
    chocolate: 'White · 33%',
    notes: 'Wild bilberry · violet · vanilla',
    base_price: 440,
    is_light: false
  },
  {
    id: 'first-snow',
    index_label: '06',
    name: 'First Snow',
    tagline: 'QUIET. SOFT. AND VERY WHITE.',
    description:
      'Vanilla white chocolate with a toasted-meringue crunch, dusted with a drift of sugar snow. The first night it settles.',
    chocolate: 'White · vanilla',
    notes: 'Toasted meringue · vanilla · sugar snow',
    base_price: 500,
    is_light: true
  }
];

async function run() {
  await client.connect();
  console.log('Connected to Supabase PostgreSQL');
  await client.query(schemaSQL);
  console.log('Schema tables ensured');

  for (const p of seedProducts) {
    await client.query(
      `INSERT INTO products (id, index_label, name, tagline, description, chocolate, notes, base_price, is_light)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name,
         tagline = EXCLUDED.tagline,
         description = EXCLUDED.description,
         chocolate = EXCLUDED.chocolate,
         notes = EXCLUDED.notes,
         base_price = EXCLUDED.base_price,
         is_light = EXCLUDED.is_light`,
      [
        p.id,
        p.index_label,
        p.name,
        p.tagline,
        p.description,
        p.chocolate,
        p.notes,
        p.base_price,
        p.is_light
      ]
    );
  }
  console.log('Seeded 6 Vinterlys products');

  const res = await client.query(
    `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name`
  );
  console.log('Public tables:', res.rows.map((r) => r.table_name));
  await client.end();
}

run().catch((err) => {
  console.error('DB init failed:', err);
  process.exit(1);
});
