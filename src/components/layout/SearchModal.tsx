import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { searchDocs, type SearchCategory } from '../../data/searchIndex';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (targetId: string, highlightPulse?: boolean) => void;
}

const CATEGORY_FILTERS: Array<'All' | SearchCategory> = [
  'All',
  'Section',
  'Rule',
  'API',
  'Error Code',
];

const CATEGORY_BADGE_CLASSES: Record<SearchCategory, string> = {
  Section:
    'border-blue-200 bg-blue-50 text-[#2563EB] dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-[#60A5FA]',
  Rule:
    'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300',
  API:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
  'Error Code':
    'border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300',
};

function HighlightedText({ text, query }: { text: string; query: string }) {
  const terms = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  if (terms.length === 0) return <>{text}</>;

  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, idx) =>
        terms.some((t) => part.toLowerCase() === t) ? (
          <mark
            key={idx}
            className="rounded bg-blue-100 px-0.5 font-medium text-blue-800 dark:bg-blue-500/30 dark:text-blue-200"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        ),
      )}
    </>
  );
}

export const SearchModal: React.FC<SearchModalProps> = ({ open, onClose, onNavigate }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | SearchCategory>('All');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => searchDocs(query, category), [query, category]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, category, open]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setCategory('All');
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 10);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    const container = listRef.current;
    if (!container) return;
    const selectedEl = container.querySelector<HTMLElement>(`[data-index="${selectedIndex}"]`);
    if (!selectedEl) return;

    const itemTop = selectedEl.offsetTop;
    const itemBottom = itemTop + selectedEl.offsetHeight;
    const viewTop = container.scrollTop;
    const viewBottom = viewTop + container.clientHeight;

    if (itemTop < viewTop + 8) {
      container.scrollTop = Math.max(0, itemTop - 8);
    } else if (itemBottom > viewBottom - 8) {
      container.scrollTop = itemBottom - container.clientHeight + 8;
    }
  }, [selectedIndex]);

  if (!open) return null;

  const handleSelect = (targetId: string) => {
    onClose();
    onNavigate(targetId, true);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setSelectedIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0,
      );
    } else if (event.key === 'Enter' && results[selectedIndex]) {
      event.preventDefault();
      handleSelect(results[selectedIndex].entry.targetId);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-16 sm:pt-20"
      role="dialog"
      aria-modal="true"
      aria-label="Search Sentinel documentation"
    >
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-[#EAECEF] bg-white shadow-2xl dark:border-[#1F2430] dark:bg-[#13161F]">
        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-[#EAECEF] px-4 py-3.5 dark:border-[#1F2430]">
          <Search className="h-4 w-4 shrink-0 text-[#6B7280] dark:text-[#9CA3AF]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search sections, PI-01..SC-01 rules, API symbols, error codes..."
            className="w-full bg-transparent text-sm text-[#111827] placeholder-[#9CA3AF] focus:outline-none dark:text-[#F9FAFB] dark:placeholder-slate-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="focus-ring rounded px-1.5 py-0.5 text-xs font-medium text-[#6B7280] hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:text-white"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="focus-ring inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#6B7280] hover:bg-gray-100 hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAECEF] bg-gray-50/70 px-4 py-2 dark:border-[#1F2430] dark:bg-[#0B0D12]/50">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORY_FILTERS.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`focus-ring rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium transition-colors ${
                    active
                      ? 'border-[#2563EB] bg-[#2563EB] text-white dark:border-[#3B82F6] dark:bg-[#3B82F6]'
                      : 'border-[#EAECEF] bg-white text-[#4B5563] hover:border-gray-300 hover:text-[#111827] dark:border-[#1F2430] dark:bg-[#13161F] dark:text-[#9CA3AF] dark:hover:text-[#F9FAFB]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          <span className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
            {results.length} {results.length === 1 ? 'result' : 'results'}
          </span>
        </div>

        {/* Results List */}
        <div ref={listRef} className="max-h-[24rem] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              No matches found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <ul className="space-y-1">
              {results.map(({ entry, snippet }, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <li key={entry.id} data-index={idx}>
                    <button
                      type="button"
                      onClick={() => handleSelect(entry.targetId)}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={`focus-ring flex w-full items-start justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                        isSelected
                          ? 'bg-[#2563EB]/10 dark:bg-[#3B82F6]/15'
                          : 'hover:bg-gray-100/80 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex shrink-0 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${CATEGORY_BADGE_CLASSES[entry.category]}`}
                          >
                            {entry.category}
                          </span>
                          <span
                            className={`text-[13.5px] font-semibold ${
                              isSelected
                                ? 'text-[#2563EB] dark:text-[#60A5FA]'
                                : 'text-[#111827] dark:text-[#F9FAFB]'
                            }`}
                          >
                            <HighlightedText text={entry.title} query={query} />
                          </span>
                          <span className="text-[11.5px] text-[#6B7280] dark:text-slate-400">
                            {entry.sectionLabel}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-[#6B7280] dark:text-[#9CA3AF]">
                          <HighlightedText text={snippet} query={query} />
                        </p>
                      </div>
                      <ArrowRight
                        className={`mt-1 h-4 w-4 shrink-0 transition-transform ${
                          isSelected
                            ? 'translate-x-0.5 text-[#2563EB] dark:text-[#60A5FA]'
                            : 'text-[#9CA3AF] opacity-60'
                        }`}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Hints */}
        <div className="flex items-center justify-between border-t border-[#EAECEF] bg-gray-50/70 px-4 py-2 text-[11px] text-[#6B7280] dark:border-[#1F2430] dark:bg-[#0B0D12]/60 dark:text-[#9CA3AF]">
          <span>Full-text search across sections, rules, API &amp; codes</span>
          <div className="hidden items-center gap-3 sm:flex">
            <span>↑↓ Navigate</span>
            <span>↵ Jump</span>
            <span>Esc Close</span>
          </div>
        </div>
      </div>
    </div>
  );
};
