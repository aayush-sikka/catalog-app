import { neon } from '@neondatabase/serverless';

function getConnectionString() {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.DATABASE_URL_UNPOOLED ||
    process.env.POSTGRES_PRISMA_URL
  );
}

let sqlClient = null;
function getSql() {
  if (sqlClient) return sqlClient;
  const conn = getConnectionString();
  if (!conn) {
    throw new Error(
      'No database connection string found. Add a Postgres database to your Vercel project (Storage tab) so DATABASE_URL is set.'
    );
  }
  sqlClient = neon(conn);
  return sqlClient;
}

let initialized = false;

// Creates the products table the first time it's needed.
// Safe to call repeatedly - it only creates the table if it doesn't exist yet.
async function ensureTable() {
  if (initialized) return;
  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      price NUMERIC NOT NULL DEFAULT 0,
      image_url TEXT DEFAULT '',
      quantity INTEGER NOT NULL DEFAULT 0,
      low_stock_threshold INTEGER NOT NULL DEFAULT 3,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `;
  initialized = true;
}

export async function getAllProducts() {
  await ensureTable();
  const sql = getSql();
  const rows = await sql`SELECT * FROM products ORDER BY created_at DESC;`;
  return rows;
}

export async function getProduct(id) {
  await ensureTable();
  const sql = getSql();
  const rows = await sql`SELECT * FROM products WHERE id = ${id};`;
  return rows[0] || null;
}

export async function createProduct(data) {
  await ensureTable();
  const sql = getSql();
  const rows = await sql`
    INSERT INTO products (name, description, price, image_url, quantity, low_stock_threshold)
    VALUES (${data.name}, ${data.description || ''}, ${data.price}, ${data.image_url || ''}, ${data.quantity}, ${data.low_stock_threshold ?? 3})
    RETURNING *;
  `;
  return rows[0];
}

export async function updateProduct(id, data) {
  await ensureTable();
  const sql = getSql();
  const rows = await sql`
    UPDATE products SET
      name = ${data.name},
      description = ${data.description || ''},
      price = ${data.price},
      image_url = ${data.image_url || ''},
      quantity = ${data.quantity},
      low_stock_threshold = ${data.low_stock_threshold ?? 3}
    WHERE id = ${id}
    RETURNING *;
  `;
  return rows[0] || null;
}

export async function deleteProduct(id) {
  await ensureTable();
  const sql = getSql();
  await sql`DELETE FROM products WHERE id = ${id};`;
}
