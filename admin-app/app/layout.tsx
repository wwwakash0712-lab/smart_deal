import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Smart Deal Admin",
  description: "Private Smart Deal administration portal",
  robots: { index: false, follow: false }
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}