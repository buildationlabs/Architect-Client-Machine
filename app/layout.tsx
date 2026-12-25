import type { Metadata, Viewport } from 'next';
import './globals.css';
import { loadClientDeployment } from '../packages/config/loader';
import { isRadarPwaMode } from '../packages/config/console-mode';
import { resolvePracticeProfile } from '../packages/config/practice-profile';
import { PwaRegister } from '../packages/ui/pwa-register';

export const viewport: Viewport = {
  themeColor: '#1E3832',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export function generateMetadata(): Metadata {
  const radarPwa = isRadarPwaMode();
  const profile = resolvePracticeProfile();
  const title = radarPwa
    ? `${profile.shortName} – Planning & Procurement Radar`
    : `The Architect Client Machine – ${profile.shortName} RIBA Architects`;
  const description = radarPwa
    ? `Standalone Planning & Public Procurement Radar and UK Property Dossier Console for ${profile.practiceName}.`
    : 'Config-driven architecture practice portfolio, qualified lead engine, and CRM template by Buildation Labs.';

  return {
    title,
    description,
    manifest: '/manifest.webmanifest',
    appleWebApp: {
      capable: true,
      statusBarStyle: 'default',
      title: radarPwa ? `${profile.shortName} Radar` : profile.shortName,
    },
    icons: {
      icon: [
        { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
        { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
        { url: '/icon.svg', type: 'image/svg+xml' },
      ],
      shortcut: '/icons/icon-192.png',
      apple: [
        { url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
      ],
    },
    openGraph: {
      title,
      description,
      type: 'website',
      siteName: profile.practiceName,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const { config, content } = loadClientDeployment();
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['ProfessionalService', 'LocalBusiness'],
        '@id': `${baseUrl}/#practice`,
        name: config.brand.name,
        description: content.hero.subheadline,
        url: baseUrl,
        telephone: config.contact.phone,
        email: config.contact.email,
        foundingDate: String(config.brand.establishedYear),
        address: {
          '@type': 'PostalAddress',
          streetAddress: config.contact.address.street,
          addressLocality: config.contact.address.locality,
          postalCode: config.contact.address.postcode,
          addressCountry: 'GB',
        },
        areaServed: config.contact.serviceAreas,
        openingHours: config.contact.openingHours,
      },
      {
        '@type': 'FAQPage',
        mainEntity: content.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <html lang="en-GB">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="font-sans" suppressHydrationWarning>
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}

