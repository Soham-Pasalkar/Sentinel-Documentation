import React, { useEffect, useMemo, useRef } from 'react';
import { ON_THIS_PAGE_ITEMS } from '../../data/navigation';

interface RightSidebarProps {
  activeId: string;
  activeSectionId: string;
  onNavigate: (id: string) => void;
}

export const RightSidebar: React.FC<RightSidebarProps> = ({
  activeId,
  activeSectionId,
  onNavigate,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const activeItemRef = useRef<HTMLAnchorElement>(null);

  const visibleItems = useMemo(() => {
    return ON_THIS_PAGE_ITEMS.filter(
      (item) => item.level === 2 || item.sectionId === activeSectionId,
    );
  }, [activeSectionId]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    const item = activeItemRef.current;
    if (!container || !item) return;

    const itemTop = item.offsetTop;
    const itemBottom = itemTop + item.offsetHeight;
    const viewTop = container.scrollTop;
    const viewBottom = viewTop + container.clientHeight;

    if (itemTop < viewTop + 24) {
      container.scrollTop = Math.max(0, itemTop - 24);
    } else if (itemBottom > viewBottom - 24) {
      container.scrollTop = itemBottom - container.clientHeight + 24;
    }
  }, [activeId, activeSectionId]);

  return (
    <aside
      ref={scrollContainerRef}
      className="hidden w-56 shrink-0 xl:sticky xl:top-16 xl:block xl:h-[calc(100vh-4rem)] xl:self-start xl:overflow-y-auto"
    >
      <div className="py-8 pl-4">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-[#111827] dark:text-[#F9FAFB]">
          On This Page
        </p>
        <nav aria-label="On this page">
          <ul className="border-l border-[#EAECEF] dark:border-[#1F2430]">
            {visibleItems.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    ref={isActive ? activeItemRef : undefined}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.id);
                    }}
                    aria-current={isActive ? 'location' : undefined}
                    className={`focus-ring -ml-px block rounded-r border-l-2 py-1 text-[12.5px] leading-snug transition-colors ${
                      item.level === 3 ? 'pl-5 text-[12px]' : 'pl-3'
                    } ${
                      isActive
                        ? 'border-[#2563EB] font-medium text-[#2563EB] dark:border-[#3B82F6] dark:text-[#3B82F6]'
                        : 'border-transparent text-[#6B7280] hover:border-gray-300 hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:border-slate-700 dark:hover:text-[#F9FAFB]'
                    }`}
                  >
                    <span className="block truncate">{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </aside>
  );
};
