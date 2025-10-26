import "../../globals.css";
import type { ReactNode } from "react";

export default function DashboardLoginLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/favicon.svg" />
      </head>
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
