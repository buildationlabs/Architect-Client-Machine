import type { Metadata } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { loadClientDeployment } from '../packages/config/loader';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-serif',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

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
    <html
      lang="en-GB"
      className={`${cormorant.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="font-sans" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
