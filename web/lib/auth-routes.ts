export const PUBLIC_ROUTES = new Set([
  "/",
  "/login",
  "/signup",
  "/verify",
  "/forgot",
  "/reset",
  "/privacy",
  "/terms",
]);

export function safeInternalPath(path: string) {
  if (!path.startsWith("/") || path.startsWith("//") || /[\\\u0000-\u0020\u007f]/.test(path)) return "/home";
  if (new URL(path, "https://fullside.invalid").origin !== "https://fullside.invalid") return "/home";
  return path;
}

export function getAuthRouteRedirect(path: string, isLoggedIn: boolean) {
  const isPublic = PUBLIC_ROUTES.has(path);

  if (isLoggedIn && (path === "/login" || path === "/signup")) {
    return "/home";
  }

  if (!isLoggedIn && !isPublic) {
    return `/login?from=${encodeURIComponent(safeInternalPath(path))}`;
  }

  return null;
}
