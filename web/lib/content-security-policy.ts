/** Per-response script authorization; inline styles remain necessary for Motion. */
export function contentSecurityPolicy(nonce: string, development = false, secureTransport = true) {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${development ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https://lh3.googleusercontent.com",
    "font-src 'self'",
    `connect-src 'self'${development ? " ws: wss:" : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "form-action 'self' https://accounts.google.com https://checkout.stripe.com https://connect.stripe.com https://billing.stripe.com",
    ...(!development && secureTransport ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
}
