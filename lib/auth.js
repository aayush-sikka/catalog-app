// Checks the "x-admin-password" header on a request against the
// ADMIN_PASSWORD environment variable. Used to protect admin-only
// API routes (creating, editing, deleting products).
export function isAuthorized(request) {
  const provided = request.headers.get('x-admin-password');
  const actual = process.env.ADMIN_PASSWORD;
  if (!actual) return false;
  return provided === actual;
}
