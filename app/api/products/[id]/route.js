import { NextResponse } from 'next/server';
import { updateProduct, deleteProduct } from '@/lib/db';
import { isAuthorized } from '@/lib/auth';

export async function PUT(request, { params }) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ ok: false, error: 'Not authorized' }, { status: 401 });
  }
  try {
    const data = await request.json();
    const product = await updateProduct(params.id, data);
    if (!product) {
      return NextResponse.json({ ok: false, error: 'Product not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, product });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ ok: false, error: 'Not authorized' }, { status: 401 });
  }
  try {
    await deleteProduct(params.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
