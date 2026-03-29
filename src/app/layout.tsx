import type { Metadata } from "next";
import "./globals.css";
import SessionProvider from "@/components/providers/SessionProvider";

export const metadata: Metadata = {
  title: "Adam Kowalski — IT Support Specialist | Helpdesk | IT Administrator",
  description:
    "Professional portfolio of an experienced IT Support Specialist. Helpdesk, system administration, network infrastructure, Microsoft 365, Active Directory.",
  keywords: [
    "IT Support",
    "Helpdesk",
    "IT Administrator",
    "Network Support",
    "Active Directory",
    "Microsoft 365",
  ],
  openGraph: {
    title: "Adam Kowalski — IT Support Specialist",
    description:
      "Experienced IT professional — helpdesk, system administration, and network infrastructure support.",
    type: "website",
    locale: "en_US",
  },
  robots: "index, follow",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </head>
      <body className="antialiased">
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
