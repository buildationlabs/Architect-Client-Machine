import type { Metadata } from 'next';
import './globals.css';
import { loadClientDeployment } from '../packages/config/loader';

export const metadata: Metadata = {
  title: 'The Architect Client Machine – Alder & Vance RIBA Architects',
  description:
    'Config-driven architecture practice portfolio, qualified lead engine, and CRM template by Buildation Labs.',
  openGraph: {
    title: 'The Architect Client Machine – Alder & Vance RIBA Architects',
    description:
      'Config-driven architecture practice portfolio, qualified lead engine, and CRM template by Buildation Labs.',
    type: 'website',
    siteName: 'Alder & Vance Architects',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Architect Client Machine – Alder & Vance RIBA Architects',
    description:
      'Config-driven architecture practice portfolio, qualified lead engine, and CRM template by Buildation Labs.',
  },
};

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
          href="https://fonts.googleapis.com/css2?family=Agbalumo&family=Alumni+Sans:ital,wght@0,300..800;1,300..800&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="font-sans alumni-sans" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}

