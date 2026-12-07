import React from 'react';
import { ArrowUp } from 'lucide-react';
import { GitHubIcon } from '../icons/GitHubIcon';
import { REPO_URL } from '../../data/navigation';

interface FooterProps {
  onBackToTop: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onBackToTop }) => {
  return (
    <footer className="mt-8 border-t border-[#EAECEF] pt-8 pb-12 text-[13px] text-[#6B7280] dark:border-[#1F2430] dark:text-[#9CA3AF]">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        {/* Left: Emblem + Wordmark + Pre-release version */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="h-6 w-6 shrink-0 overflow-hidden rounded-md bg-black ring-1 ring-black/10 dark:ring-white/15">
            <img
              src={`${import.meta.env.BASE_URL}logo.jpg`}
              alt="Sentinel emblem"
              className="h-full w-full scale-[1.18] object-cover object-center"
            />
          </div>
          <span className="font-semibold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
            Sentinel
          </span>
          <span className="font-mono text-[12px] text-[#6B7280] dark:text-[#9CA3AF]">
            v0.1.0.dev0 (pre-release)
          </span>
        </div>

        {/* Right: GitHub repo + Back to top */}
        <div className="flex flex-wrap items-center gap-4">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[13px] text-[#4B5563] transition-colors hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:text-[#F9FAFB]"
          >
            <GitHubIcon className="h-3.5 w-3.5 shrink-0" />
            <span>GitHub</span>
            <span className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[11px] text-[#6B7280] dark:bg-[#13161F] dark:text-[#9CA3AF]">
              c01-project-scaffold
            </span>
          </a>

          <button
            type="button"
            onClick={onBackToTop}
            className="focus-ring inline-flex items-center gap-1 rounded-md border border-[#EAECEF] bg-white px-2.5 py-1 text-[12.5px] font-medium text-[#374151] transition-colors hover:border-gray-300 hover:bg-gray-50 hover:text-[#111827] dark:border-[#1F2430] dark:bg-[#13161F] dark:text-[#E5E7EB] dark:hover:border-slate-700 dark:hover:text-white"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
};
