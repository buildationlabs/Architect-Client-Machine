import React from 'react';
import Link from 'next/link';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeaderBannerProps {
  title: string;
  breadcrumbs: BreadcrumbItem[];
  kicker?: string;
  className?: string;
}

export function PageHeaderBanner({
  title,
  breadcrumbs,
  kicker,
  className = '',
}: PageHeaderBannerProps) {
  return (
    <section
      className={`w-full bg-[#1E3832] text-white py-14 sm:py-16 px-6 text-center ${className}`}
    >
      <div className="max-w-[1200px] mx-auto space-y-3">
        {kicker && (
          <p className="text-xs uppercase tracking-widest text-[#E2A03F] font-semibold">
            {kicker}
          </p>
        )}
        <h1 className="font-sans text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white">
          {title}
        </h1>
        <nav
          aria-label="Breadcrumbs"
          className="flex items-center justify-center gap-2 text-xs sm:text-sm text-white/70 font-medium pt-1"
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
      </div>
    </section>
  );
}
