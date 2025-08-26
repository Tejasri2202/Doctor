import "../../globals.css";
import type { ReactNode } from "react";

export default function DashboardLoginLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
