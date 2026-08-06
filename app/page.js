import { getAllProducts } from '@/lib/db';

export const dynamic = 'force-dynamic';

function stockInfo(product) {
  const qty = Number(product.quantity);
  const threshold = Number(product.low_stock_threshold ?? 3);
  if (qty <= 0) return { label: 'Out of stock', className: 'stock-out', orderable: false };
  if (qty <= threshold) return { label: `Only ${qty} left`, className: 'stock-low', orderable: true };
  return { label: 'In stock', className: 'stock-ok', orderable: true };
}

function formatPrice(price) {
  const n = Number(price);
  return `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

export default async function CatalogPage() {
  let products = [];
  let loadError = null;

  try {
    products = await getAllProducts();
  } catch (err) {
    loadError = String(err);
  }

  const shopName = process.env.SHOP_NAME || 'My Shop';
  const whatsappNumber = process.env.WHATSAPP_NUMBER || '';
  const callNumber = process.env.CALL_NUMBER || '';

  return (
    <>
      <header className="site-header">
        <h1 className="shop-name">{shopName}</h1>
        <p className="shop-tagline">Browse the catalog below. Order by WhatsApp or a call.</p>
      </header>

      <main className="catalog-wrap">
        {loadError && (
          <div className="empty-state">
            <h2>Catalog isn&apos;t connected yet</h2>
            <p>Set up the database and environment variables, then refresh this page.</p>
          </div>
        )}

        {!loadError && products.length === 0 && (
          <div className="empty-state">
            <h2>No products yet</h2>
            <p>Go to <a href="/admin">/admin</a> to add your first item.</p>
          </div>
        )}

        {!loadError && products.length > 0 && (
          <div className="catalog-grid">
            {products.map((product) => {
              const stock = stockInfo(product);
              const message = encodeURIComponent(
                `Hi ${shopName}, I'd like to order: ${product.name} (${formatPrice(product.price)})`
              );
              const waLink = whatsappNumber
                ? `https://wa.me/${whatsappNumber}?text=${message}`
                : null;
              const telLink = callNumber ? `tel:${callNumber.replace(/\s+/g, '')}` : null;

              return (
                <div className="card" key={product.id}>
                  {product.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={product.image_url} alt={product.name} className="card-image" />
                  ) : (
                    <div className="card-image-placeholder">{product.name.charAt(0).toUpperCase()}</div>
                  )}
                  <div className="card-body">
                    <h3 className="card-name">{product.name}</h3>
                    {product.description && <p className="card-desc">{product.description}</p>}
                    <div className="card-row">
                      <span className="price-tag">{formatPrice(product.price)}</span>
                      <span className={`stock-badge ${stock.className}`}>{stock.label}</span>
                    </div>
                    <div className="order-row">
                      <a
                        href={stock.orderable && waLink ? waLink : undefined}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`btn btn-whatsapp ${!stock.orderable || !waLink ? 'disabled' : ''}`}
                      >
                        WhatsApp
                      </a>
                      <a
                        href={stock.orderable && telLink ? telLink : undefined}
                        className={`btn btn-call ${!stock.orderable || !telLink ? 'disabled' : ''}`}
                      >
                        Call
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
