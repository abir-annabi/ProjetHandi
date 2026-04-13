import type { Metadata } from "next";
import "./globals.css";
import { AccessibilityProvider } from "@/components/accessibility-provider";
import { AccessibilityWidget } from "@/components/accessibility-widget";
import { I18nProvider } from "@/components/i18n-provider";

export const metadata: Metadata = {
  title: "HandiTalents",
  description: "Inclusive hiring platform with accessible recruitment flows and account verification.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="app-theme" suppressHydrationWarning>
        <I18nProvider>
          <AccessibilityProvider>
            {children}
            <AccessibilityWidget />
          </AccessibilityProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
