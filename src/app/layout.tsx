import type { Metadata, Viewport } from "next";
import "antd/dist/reset.css";
import "./globals.css";
import AntdProvider from "@/components/AntdProvider";

export const metadata: Metadata = {
  title: "TableCRM — оформление заказа",
  description: "Мобильная форма оформления заказа",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-screen bg-slate-50 antialiased">
        <AntdProvider>{children}</AntdProvider>
      </body>
    </html>
  );
}
