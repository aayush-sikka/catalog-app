import { NextResponse } from 'next/server';
import { getAllProducts, createProduct } from '@/lib/db';
import { isAuthorized } from '@/lib/auth';

export async function GET() {
  try {
    const products = await getAllProducts();
    return NextResponse.json({ ok: true, products });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}

export async function POST(request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ ok: false, error: 'Not authorized' }, { status: 401 });
  }
  try {
    const data = await request.json();
    if (!data.name || data.price === undefined || data.quantity === undefined) {
      return NextResponse.json({ ok: false, error: 'Name, price and quantity are required' }, { status: 400 });
    }
    const product = await createProduct(data);
    return NextResponse.json({ ok: true, product });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
