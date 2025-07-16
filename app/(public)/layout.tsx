import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Header from "@components/public/Header";
import Footer from "@components/public/Footer";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../globals.css";
import AuthProvider from "@components/auth-provider";
const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Dr Bridge - Healthcare Portal",
  description: "Find and book appointments with top healthcare specialists",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          {" "}
          <Header />
          <main className="min-h-[calc(100vh-160px)]">
            {children}{" "}
            <ToastContainer
              position="top-center"
              autoClose={3000}
              hideProgressBar={false}
              newestOnTop={false}
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
              theme="colored"
            />
          </main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
