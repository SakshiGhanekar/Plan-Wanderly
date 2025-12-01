import type { Metadata } from "next";
import { Toaster } from 'sonner';
import { Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat" });

export const metadata: Metadata = {
  title: "PlanWanderly",
  description: "Developed by Sakshi Ghanekar",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${montserrat.variable} antialiased font-[Montserrat]`}
      >
          {children}
          <Toaster richColors position='top-center'/>
      </body>
    </html>
  );
}
