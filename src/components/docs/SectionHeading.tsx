import React, { useEffect, useRef, useState } from 'react';
import { Check, Hash } from 'lucide-react';
import { copyTextToClipboard } from '../../lib/clipboard';

interface SectionHeadingProps {
  as: 'h2' | 'h3';
  targetId: string;
  ownId?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  as,
  targetId,
  ownId = false,
  className = '',
  children,
}) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopyPermalink = async (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();

    if (window.location.hash !== `#${targetId}`) {
      window.history.replaceState(null, '', `#${targetId}`);
    }

    const deepLink = window.location.href;
    const ok = await copyTextToClipboard(deepLink);
    if (ok) {
      setCopied(true);
    }

    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      const top = Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - 88);
      window.scrollTo({ top, behavior: 'smooth' });
    }

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 1800);
  };

  const Tag = as;
  const headingStyle =
    as === 'h2'
      ? 'text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]'
      : 'scroll-mt-24 text-lg font-semibold tracking-tight text-[#111827] dark:text-[#F9FAFB]';

  return (
    <Tag
      id={ownId ? targetId : undefined}
      className={`group flex flex-wrap items-center gap-2 ${headingStyle} ${className}`}
    >
      <span>{children}</span>
      <a
        href={`#${targetId}`}
        onClick={handleCopyPermalink}
        aria-label={`Copy link to ${targetId}`}
        title={copied ? 'Copied link' : 'Copy link to section'}
        className={`focus-ring relative inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 transition-all duration-150 ${
          copied
            ? 'border border-emerald-200 bg-emerald-50 text-emerald-700 opacity-100 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
            : 'text-[#9CA3AF] opacity-70 hover:bg-gray-100 hover:text-[#2563EB] focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 dark:text-slate-500 dark:hover:bg-[#13161F] dark:hover:text-[#3B82F6]'
        }`}
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5" />
            <span className="text-[11px] font-medium leading-none">Copied</span>
          </>
        ) : (
          <Hash className={as === 'h2' ? 'h-4 w-4' : 'h-3.5 w-3.5'} />
        )}
      </a>
    </Tag>
  );
};
