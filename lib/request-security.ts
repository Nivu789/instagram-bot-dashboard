import "server-only";

export function isTrustedOrigin(request: Request) {
  const allowedOrigin = process.env.APP_ORIGIN;
  const requestOrigin = request.headers.get("origin");

  if (!allowedOrigin || !requestOrigin) {
    return false;
  }

  return requestOrigin === allowedOrigin;
}