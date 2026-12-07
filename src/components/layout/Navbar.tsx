import React, { useEffect, useState } from 'react';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import { GitHubIcon } from '../icons/GitHubIcon';
import { useTheme } from '../../context/ThemeContext';
import { REPO_URL, TOP_NAV_TABS, type TopNavGroupId } from '../../data/navigation';

interface NavbarProps {
  activeTopGroup: TopNavGroupId;
  onNavigate: (targetId: string) => void;
  onOpenSearch: () => void;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTopGroup,
  onNavigate,
  onOpenSearch,
  mobileMenuOpen,
  onToggleMobileMenu,
}) => {
  const { theme, toggleTheme } = useTheme();
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setScrollProgress(0);
        return;
      }
      const next = Math.min(1, Math.max(0, window.scrollY / scrollable));
      setScrollProgress(next);
    };

    const handleScrollOrResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', handleScrollOrResize, { passive: true });
    window.addEventListener('resize', handleScrollOrResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 h-16 w-full border-b border-[#EAECEF] bg-white/85 backdrop-blur-md transition-colors dark:border-[#1F2430] dark:bg-[#0B0D12]/85">
      <div className="mx-auto flex h-full max-w-[1360px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile toggle + Logo + Wordmark + Version badge */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="focus-ring inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#EAECEF] text-[#374151] transition-colors hover:bg-gray-100 hover:text-[#111827] dark:border-[#1F2430] dark:text-[#E5E7EB] dark:hover:bg-[#13161F] dark:hover:text-white lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          <a
            href="#introduction"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('introduction');
            }}
            className="focus-ring group flex items-center gap-2.5 rounded-lg pr-1"
          >
            <div className="h-8 w-8 shrink-0 overflow-hidden rounded-lg bg-black ring-1 ring-black/10 dark:ring-white/15">
              <img
                src={`${import.meta.env.BASE_URL}logo.jpg`}
                alt="Sentinel emblem"
                className="h-full w-full scale-[1.18] object-cover object-center transition-transform duration-200 group-hover:scale-[1.24]"
              />
            </div>
            <span className="text-[17px] font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
              Sentinel
            </span>
          </a>

          <span className="hidden rounded-full border border-[#EAECEF] bg-gray-50 px-2 py-0.5 font-mono text-[11px] font-medium text-[#6B7280] dark:border-[#1F2430] dark:bg-[#13161F] dark:text-[#9CA3AF] sm:inline-flex">
            v0.1.0.dev0
          </span>
        </div>

        {/* Right: Top-level section tabs + Search + GitHub + Theme toggle */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          <nav aria-label="Primary documentation sections" className="hidden items-center gap-1 md:flex">
            {TOP_NAV_TABS.map((tab) => {
              const isActive = activeTopGroup === tab.id;
              return (
                <a
                  key={tab.id}
                  href={`#${tab.targetId}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(tab.targetId);
                  }}
                  className={`focus-ring relative rounded-md px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? 'font-semibold text-[#2563EB] dark:text-[#3B82F6]'
                      : 'font-medium text-[#4B5563] hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:text-[#F9FAFB]'
                  }`}
                >
                  {tab.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 bottom-0.5 h-[2px] rounded-full bg-[#2563EB] dark:bg-[#3B82F6]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search documentation"
              className="focus-ring inline-flex h-9 items-center gap-2 rounded-lg border border-[#EAECEF] bg-gray-50/80 px-2.5 text-xs font-medium text-[#6B7280] transition-colors hover:border-gray-300 hover:bg-gray-100 hover:text-[#111827] dark:border-[#1F2430] dark:bg-[#13161F] dark:text-[#9CA3AF] dark:hover:border-slate-700 dark:hover:text-[#F9FAFB] sm:px-3"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="rounded border border-[#EAECEF] bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#6B7280] dark:border-[#1F2430] dark:bg-[#0B0D12] dark:text-[#9CA3AF]">
                ⌘K
              </kbd>
            </button>

            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Sentinel GitHub repository"
              title="GitHub repository"
              className="focus-ring inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAECEF] bg-white text-[#374151] transition-colors hover:bg-gray-100 hover:text-[#111827] dark:border-[#1F2430] dark:bg-[#13161F] dark:text-[#E5E7EB] dark:hover:border-slate-700 dark:hover:text-white"
            >
              <GitHubIcon className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="focus-ring inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAECEF] bg-white text-[#374151] transition-colors hover:bg-gray-100 hover:text-[#111827] dark:border-[#1F2430] dark:bg-[#13161F] dark:text-[#E5E7EB] dark:hover:border-slate-700 dark:hover:text-white"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Thin 2px reading progress bar pinned to bottom of sticky navbar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden"
      >
        <div
          className="h-full origin-left bg-[#2563EB] transition-transform duration-75 ease-out dark:bg-[#3B82F6]"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>
    </header>
  );
};
