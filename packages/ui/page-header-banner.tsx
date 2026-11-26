import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeaderBannerProps {
  title: string;
  breadcrumbs?: BreadcrumbItem[];
  kicker?: string;
  backgroundImage?: string;
  titleClassName?: string;
  className?: string;
}

export function PageHeaderBanner({
  title,
  breadcrumbs = [],
  kicker,
  backgroundImage,
  titleClassName,
  className = '',
}: PageHeaderBannerProps) {
  return (
    <section
      className={`relative w-full bg-[#1E3832] text-white py-14 sm:py-16 px-6 text-center overflow-hidden ${className}`}
    >
      {backgroundImage && (
        <>
          <Image
            src={backgroundImage}
            alt={title}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#1E3832]/85 via-[#1E3832]/75 to-[#142722]/90"
          />
        </>
      )}

      <div className="relative z-10 max-w-[1100px] mx-auto space-y-3">
        {kicker && (
          <p className="text-xs uppercase tracking-widest text-[#E2A03F] font-semibold">
            {kicker}
          </p>
        )}
        <h1
          className={
            titleClassName ||
            'font-sans text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white'
          }
          style={{ textWrap: 'balance' }}
        >
          {title}
        </h1>
        {breadcrumbs.length > 0 && (
          <nav
            aria-label="Breadcrumbs"
            className="flex items-center justify-center gap-2 text-xs sm:text-sm text-white/75 font-medium pt-1"
          >
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <React.Fragment key={idx}>
                  {crumb.href && !isLast ? (
                    <Link
                      href={crumb.href}
                      className="hover:text-white transition-colors"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className={isLast ? 'text-[#E2A03F] font-semibold' : ''}>
                      {crumb.label}
                    </span>
                  )}
                  {!isLast && <span className="text-white/40">/</span>}
                </React.Fragment>
              );
            })}
          </nav>
        )}
      </div>
    </section>
  );
}
