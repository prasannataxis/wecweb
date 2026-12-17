import type { Metadata } from "next";
import { Playfair_Display, Montserrat, Cinzel, Bodoni_Moda, Michroma, Italiana } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import { WhatsAppButton } from "./components/contact-info";
import { SettingsProvider } from "./theme/SettingsProvider";
import CardTints from "./theme/CardTints";
import AnalyticsTracker from "./components/AnalyticsTracker";
import { VehicleProvider } from "./fleet/VehicleProvider";
import { ServiceProvider } from "./services/ServiceProvider";
import { TourProvider } from "./tours/TourProvider";
import { EventProvider } from "./events/EventProvider";
import { DEFAULT_SETTINGS, themeInitScript } from "./theme/config";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
  display: "swap",
});

const cinzel = Cinzel({ subsets: ["latin"], variable: "--font-cinzel", weight: ["500", "600", "700"], display: "swap" });
const bodoni = Bodoni_Moda({ subsets: ["latin"], variable: "--font-bodoni", weight: ["500", "600", "700"], display: "swap", preload: false, adjustFontFallback: false });
const michroma = Michroma({ subsets: ["latin"], variable: "--font-michroma", weight: "400", display: "swap", preload: false });
const italiana = Italiana({ subsets: ["latin"], variable: "--font-italiana", weight: "400", display: "swap", preload: false });

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Wimbledon Executive Chauffeurs | Luxury Chauffeur Service London",
  description: "London's premier luxury chauffeur service. Executive airport transfers, corporate accounts, event chauffeur and wedding hire.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-mode={DEFAULT_SETTINGS.mode}
      data-accent={DEFAULT_SETTINGS.accent}
      data-brand-font={DEFAULT_SETTINGS.brand.font}
      className={`${playfair.variable} ${montserrat.variable} ${cinzel.variable} ${bodoni.variable} ${michroma.variable} ${italiana.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans antialiased bg-luxury-black text-luxury-text">
        <SettingsProvider>
          <VehicleProvider>
            <ServiceProvider>
              <TourProvider>
                <EventProvider>
                  <Navbar />
                  {children}
                  <WhatsAppButton />
                  <CardTints />
                  <AnalyticsTracker />
                </EventProvider>
              </TourProvider>
            </ServiceProvider>
          </VehicleProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
