// app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Header from "@components/public/Header";
import Footer from "@components/public/Footer";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../globals.css";
import ScrollToTop from "@components/public/ScrollToTop";
import ChatWidget from "@components/common/ChatWidget";
import OneSignalPushManager from "@components/common/OneSignalPushManager";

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
      <head>
        {/* OneSignal Script */}
        <script
          src="https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js"
          async
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
        window.OneSignal = window.OneSignal || [];
        OneSignal.push(function() {
          OneSignal.init({
            appId: "${process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID}",
            // OneSignal will automatically show its prompt
            promptOptions: {
              slidedown: {
                enabled: true,
                autoPrompt: true,
                timeDelay: 10,
                pageViews: 1
              }
            }
          });
        });
      `,
          }}
        />
      </head>
      <body className={inter.className}>
        <Header />
        <main className="min-h-[calc(100vh-160px)]">
          {children}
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
        <ScrollToTop />
        <ChatWidget />

        {/* OneSignal Push Manager */}
        <OneSignalPushManager />
      </body>
    </html>
  );
}
