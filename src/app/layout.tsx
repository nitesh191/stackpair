import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: "StackPair — Find Your Dev Match",
  description:
    "Swipe, connect, and collaborate with developers who share your stack. The dating app for coders.",
  keywords: [
    "developer",
    "networking",
    "coding",
    "collaboration",
    "pair programming",
    "tech",
  ],
  openGraph: {
    title: "StackPair — Find Your Dev Match",
    description: "Swipe, connect, and collaborate with developers who share your stack.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <head>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link
            rel="preconnect"
            href="https://fonts.gstatic.com"
            crossOrigin="anonymous"
          />
          <link
            href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Outfit:wght@400;500;600;700;800&display=swap"
            rel="stylesheet"
          />
        </head>
        <body>{children}</body>
      </html>
    </ClerkProvider>
  );
}
