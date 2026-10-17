import type { ReactNode } from "react";

/**
 * Root layout required by Next.js App Router.
 * No marketing or app pages yet — API-only bootstrap.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
