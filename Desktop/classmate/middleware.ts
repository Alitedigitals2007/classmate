import { auth } from "@/lib/auth";

export default auth((req) => {
  if (!req.auth) {
    const newUrl = new URL("/login", req.url);
    newUrl.searchParams.set("callbackUrl", req.url);
    return Response.redirect(newUrl);
  }
});

export const config = {
  matcher: ["/dashboard/:path*", "/api/subscribe", "/api/report"],
};