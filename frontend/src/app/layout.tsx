import type { Metadata, Viewport } from "next";
import "./globals.css";
import { satoshi } from "@/app/fonts";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import AuthModal from "@/app/components/auth/AuthModal";
import TopBanner from "@/app/components/layout/Banner/TopBanner";
import TopNavbar from "@/app/components/layout/Navbar/TopNavbar";
import Footer from "@/app/components/layout/Footer";
import SmoothScroll from "@/app/components/layout/SmoothScroll";

export const metadata: Metadata = {
  title: "SHOP.CO",
  description: "Discover clothes that match your style.",
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={satoshi.className}>
        <SmoothScroll>
          <AuthProvider>
            <CartProvider>
              <TopBanner />
              <TopNavbar />
              {children}
              <Footer />
            </CartProvider>
            <AuthModal />
          </AuthProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}
