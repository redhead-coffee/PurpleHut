import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PurpleHut — Your utility workspace",
  description: "A local-first toolbox for developers, researchers and curious minds."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
