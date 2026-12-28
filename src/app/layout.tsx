import type { Metadata, Viewport } from "next";
import "@fontsource-variable/jost";
import "@fontsource-variable/cormorant-garamond";
import "./globals.css";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Homestay in ${site.region}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  keywords: ["homestay in Munnar", "Munnar homestay", "Kerala homestay", "family rooms in Munnar", "book direct Munnar stay", "Idukki homestay"],
  openGraph: {
    title: site.name,
    description: site.description,
    type: "website",
    locale: "en_IN",
    siteName: site.name,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LodgingBusiness",
  name: site.name,
  description: site.description,
  url: site.url,
  telephone: site.phone,
  email: site.email,
  address: { "@type": "PostalAddress", streetAddress: "Near St Michael's Syro-Malabar Church, Nullatanni", addressLocality: "Munnar", addressRegion: "Kerala", postalCode: "685612", addressCountry: "IN" },
  geo: { "@type": "GeoCoordinates", latitude: 10.0872785, longitude: 77.0580267 },
  image: `${site.url}/photos/house-front.jpg`,
};

export const viewport: Viewport = {
  themeColor: "#1f6b66",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
      </body>
    </html>
  );
}
