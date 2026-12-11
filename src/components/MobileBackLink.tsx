'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface MobileBackLinkProps {
  label: string;
  href?: string;
  className?: string;
}

export default function MobileBackLink({ label, href, className = '' }: MobileBackLinkProps) {
  const router = useRouter();

  const handleClick = (e: React.MouseEvent) => {
    if (!href) {
      e.preventDefault();
      router.back();
    }
  };

  const content = (
    <div
      className={`inline-flex items-center gap-2 min-h-[44px] -ml-2 px-2 text-[11px] font-bold uppercase tracking-[0.16em] text-muted hover:text-cinema-red active:text-cinema-red transition-colors duration-200 ${className}`}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 12H5M12 19l-7-7 7-7" />
      </svg>
      <span>Back to {label}</span>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="md:hidden inline-block">
        {content}
      </Link>
    );
  }

  return (
    <button onClick={handleClick} className="md:hidden inline-block">
      {content}
    </button>
  );
}
