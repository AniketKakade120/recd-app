'use client';

import { ReactNode } from 'react';
import { useRouter } from 'next/navigation';

import Breadcrumbs, { BreadcrumbItem } from './Breadcrumbs';
import MobileBackLink from './MobileBackLink';

interface PageHeaderProps {
  title: ReactNode;
  subtitle?: string;
  action?: ReactNode;
  backButton?: boolean;
  breadcrumbItems?: BreadcrumbItem[];
  mobileBackLabel?: string;
  mobileBackHref?: string;
}

export default function PageHeader({
  title,
  subtitle,
  action,
  backButton = false,
  breadcrumbItems,
  mobileBackLabel,
  mobileBackHref,
}: PageHeaderProps) {
  const router = useRouter();

  return (
    <div className="mb-5 sm:mb-8">
      {/* Navigation Layer */}
      {(breadcrumbItems || mobileBackLabel) && (
        <div className="mb-2 sm:mb-4">
          {breadcrumbItems && <Breadcrumbs items={breadcrumbItems} />}
          {mobileBackLabel && <MobileBackLink label={mobileBackLabel} href={mobileBackHref} />}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          {backButton && !breadcrumbItems && !mobileBackLabel && (
            <button
              onClick={() => router.back()}
              className="w-11 h-11 rounded-full bg-surface border border-border flex items-center justify-center text-muted hover:text-bone hover:bg-surface-hover hover:border-bone/20 transition-colors btn-press shrink-0"
              aria-label="Go back"
            >
              ←
            </button>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-bone font-editorial leading-tight break-words">
              {title}
            </h1>
            {subtitle && <p className="text-muted mt-1 text-xs sm:text-sm leading-relaxed">{subtitle}</p>}
          </div>
        </div>
        {action && <div className="shrink-0 w-full sm:w-auto">{action}</div>}
      </div>
    </div>
  );
}
