import type { Config, Context } from "@netlify/edge-functions";

function cspFor(): string {
  return [
    "default-src 'self'",
    "script-src 'sha256-mrSQJ5WUcqNT4swX+sLc17X9AdqC85iZESclgvJJsVM=' 'sha256-KwTQPLfVIoTVSmF3Du18l0m9GI4R+HxP/0BV5nHoQdc='",
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data: https:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "frame-src 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
}

export default async (_request: Request, context: Context): Promise<Response> => {
  const response = await context.next();
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("text/html")) return response;

  const headers = new Headers(response.headers);

  headers.set("Content-Security-Policy", cspFor());
  headers.set("Cache-Control", "no-store");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
};

export const config: Config = { path: "/" };
