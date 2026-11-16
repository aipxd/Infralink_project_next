import { withAuth } from "next-auth/middleware";

export default withAuth;

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/bookings/:path*", "/approvals/:path*"],
};