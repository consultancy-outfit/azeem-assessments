import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/components/app-provider";
import { NexusShell } from "@/components/layout/nexus-shell";

export const metadata: Metadata = {
  title: "NexusAI",
  description: "Discover models, build prompts, and prototype AI workflows.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full scroll-smooth">
      <body className="min-h-full bg-[var(--bg)] text-[var(--text)] antialiased">
        <AppProvider>
          <NexusShell>{children}</NexusShell>
        </AppProvider>
      </body>
    </html>
  );
}
