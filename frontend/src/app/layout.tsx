import type { Metadata } from "next";
import { Shell } from "@/components/Store";
import "./globals.css";

export const metadata: Metadata = {
  title: "SHOP.CO",
  description: "Discover clothes that match your style.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
