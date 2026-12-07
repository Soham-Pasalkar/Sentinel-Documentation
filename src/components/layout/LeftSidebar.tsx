import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { SIDEBAR_GROUPS } from '../../data/navigation';

interface LeftSidebarProps {
  activeSectionId: string;
  onNavigate: (sectionId: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const SidebarNavList: React.FC<{
  activeSectionId: string;
  onSelect: (sectionId: string) => void;
}> = ({ activeSectionId, onSelect }) => {
  return (
    <nav aria-label="Documentation sections" className="space-y-6">
      {SIDEBAR_GROUPS.map((group) => (
        <div key={group.id}>
          <h3 className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-slate-500">
            {group.label}
          </h3>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const isActive = activeSectionId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelect(item.id);
                    }}
                    aria-current={isActive ? 'location' : undefined}
                    className={`focus-ring flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-[13.5px] leading-snug transition-colors ${
                      isActive
                        ? 'font-medium text-[#2563EB] dark:text-[#3B82F6]'
                        : 'text-[#4B5563] hover:text-[#111827] dark:text-slate-400 dark:hover:text-[#F9FAFB]'
                    }`}
                  >
                    <span className="truncate">{item.title}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
};

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  activeSectionId,
  onNavigate,
  mobileOpen,
  onCloseMobile,
}) => {
  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const handleMobileSelect = (id: string) => {
    onCloseMobile();
    onNavigate(id);
  };

  return (
    <>
      {/* Desktop Sticky Sidebar (borderless on page background) */}
      <aside className="hidden w-60 shrink-0 lg:sticky lg:top-16 lg:block lg:h-[calc(100vh-4rem)] lg:self-start lg:overflow-y-auto">
        <div className="py-8 pr-4">
          <SidebarNavList activeSectionId={activeSectionId} onSelect={onNavigate} />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Documentation navigation">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-[#EAECEF] bg-white shadow-xl dark:border-[#1F2430] dark:bg-[#0B0D12]">
            <div className="flex h-16 items-center justify-between border-b border-[#EAECEF] px-4 dark:border-[#1F2430]">
              <div className="flex items-center gap-2.5">
                <div className="h-7 w-7 overflow-hidden rounded-md bg-black ring-1 ring-black/10 dark:ring-white/15">
                  <img
                    src={`${import.meta.env.BASE_URL}logo.jpg`}
                    alt="Sentinel emblem"
                    className="h-full w-full scale-[1.18] object-cover object-center"
                  />
                </div>
                <span className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB]">
                  Sentinel Docs
                </span>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-md text-[#6B7280] hover:bg-gray-100 hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:bg-[#13161F] dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-6">
              <SidebarNavList activeSectionId={activeSectionId} onSelect={handleMobileSelect} />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
