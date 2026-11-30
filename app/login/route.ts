import { NextResponse, type NextRequest } from "next/server";

/**
 * Locale-neutral sign-in entry. NextAuth's `pages.signIn` / `pages.error`
 * point here because they cannot know the visitor's locale; this route
 * forwards to the localised sign-in page, choosing Arabic when the
 * browser's Accept-Language prefers it and English otherwise. Any query
 * string (error, callbackUrl, …) is preserved.
 */
export function GET(request: NextRequest) {
  const accept = request.headers.get("accept-language") ?? "";
  const first = accept.split(",")[0]?.trim().toLowerCase() ?? "";
  const locale = first.startsWith("ar") ? "ar" : "en";

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}/login`;
  return NextResponse.redirect(url);
}
