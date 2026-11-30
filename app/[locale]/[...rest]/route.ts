import { isLocale } from "@/lib/i18n";
import { type NextRequest } from "next/server";

/**
 * Unmatched paths under a locale are served the branded 404 page with a real
 * 404 status. A page component calling `notFound()` here used to work, but
 * under Cache Components the thrown boundary blocked metadata prerendering;
 * `connection()` fixed the build but streamed a 200. Reusing the rendered page
 * from a route handler keeps both the localized artwork and the right status.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ locale: string; rest: string[] }> },
) {
  const { locale } = await params;
  const safeLocale = isLocale(locale) ? locale : "en";
  const target = new URL(`/${safeLocale}/not-found-page`, request.nextUrl.origin);
  const html = await fetch(target, {
    headers: { "x-lobly-404": "1" },
    cache: "no-store",
  }).then((response) => response.text());

  return new Response(html, {
    status: 404,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
