import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import LiveNotification from "@/components/LiveNotification";

export const metadata: Metadata = {
  title: "Sree Nookambika Family Dhaba | Smart QR Dining",
  description: "Experience premium in-restaurant ordering at Sree Nookambika Family Dhaba. Scan the QR code, select your table, browse, order and track your meal in real-time.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col bg-stone-950 text-stone-100 selection:bg-orange-500 selection:text-white">
        <Navbar />
        <main className="flex-grow flex flex-col">{children}</main>
        <LiveNotification />
      </body>
    </html>
  );
}
