import type { Metadata } from "next";
import { Parkinsans } from "next/font/google";
import "./globals.css";

const parkinsans = Parkinsans({
  weight: ['300', '400', '500', '600', '700'],
  subsets: ["latin"],
  variable: "--font-parkinsans",
});

export const metadata: Metadata = {
  title: "Product Discovery | Lenny's Lightning Round",
  description: "Discover products recommended by the best product leaders",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${parkinsans.variable} font-parkinsans antialiased bg-white`}
        style={{ fontFamily: 'var(--font-parkinsans), sans-serif' }}
      >
        {children}
      </body>
    </html>
  );
}
