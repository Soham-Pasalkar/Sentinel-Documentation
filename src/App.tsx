import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/layout/Navbar';
import { LeftSidebar } from './components/layout/LeftSidebar';
import { RightSidebar } from './components/layout/RightSidebar';
import { SearchModal } from './components/layout/SearchModal';
import { Footer } from './components/layout/Footer';
import { GettingStartedSections } from './components/sections/GettingStartedSections';
import { CoreArchitectureSections } from './components/sections/CoreArchitectureSections';
import { SecurityControlsSections } from './components/sections/SecurityControlsSections';
import { AuditAndOperationsSections } from './components/sections/AuditAndOperationsSections';
import { ReferenceSections } from './components/sections/ReferenceSections';
import {
  ALL_SECTIONS,
  ON_THIS_PAGE_ITEMS,
  type TopNavGroupId,
} from './data/navigation';
import { useScrollSpy } from './hooks/useScrollSpy';

const SCROLL_OFFSET_PX = 88;

function scrollToElement(element: HTMLElement, behavior: ScrollBehavior) {
  const top = Math.max(0, element.getBoundingClientRect().top + window.scrollY - SCROLL_OFFSET_PX);
  window.scrollTo({ top, behavior });
}

const DocsShell: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const pulseCleanupRef = useRef<(() => void) | null>(null);

  const tocIds = useMemo(() => ON_THIS_PAGE_ITEMS.map((item) => item.id), []);
  const [activeTocId, selectTocId] = useScrollSpy({ ids: tocIds, offsetPx: 112 });
  const selectTocIdRef = useRef(selectTocId);
  selectTocIdRef.current = selectTocId;

  const activeTocEntry = useMemo(
    () => ON_THIS_PAGE_ITEMS.find((item) => item.id === activeTocId) ?? ON_THIS_PAGE_ITEMS[0],
    [activeTocId],
  );

  const activeSectionId = activeTocEntry?.sectionId ?? 'introduction';

  const activeTopGroup: TopNavGroupId = useMemo(() => {
    const match = ALL_SECTIONS.find((s) => s.id === activeSectionId);
    return match?.topNavGroup ?? 'getting-started';
  }, [activeSectionId]);

  const navigateTo = useCallback((targetId: string, highlightPulse = false) => {
    const element = document.getElementById(targetId);
    if (!element) return;

    selectTocIdRef.current(targetId);
    scrollToElement(element, 'smooth');

    if (window.location.hash !== `#${targetId}`) {
      window.history.replaceState(null, '', `#${targetId}`);
    }

    if (highlightPulse) {
      if (pulseCleanupRef.current) {
        pulseCleanupRef.current();
        pulseCleanupRef.current = null;
      }
      element.classList.remove('search-target-pulse');
      void element.offsetWidth;
      element.classList.add('search-target-pulse');
      const timer = window.setTimeout(() => {
        element.classList.remove('search-target-pulse');
        pulseCleanupRef.current = null;
      }, 1650);
      pulseCleanupRef.current = () => {
        window.clearTimeout(timer);
        element.classList.remove('search-target-pulse');
      };
    }
  }, []);

  useEffect(() => {
    return () => {
      if (pulseCleanupRef.current) {
        pulseCleanupRef.current();
      }
    };
  }, []);

  // Global Cmd+K / Ctrl+K shortcut for search modal
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Honor initial URL hash strictly once on mount, and listen for browser Back/Forward hashchange
  useEffect(() => {
    const initialHash = window.location.hash.replace(/^#/, '');
    let mountTimer: number | undefined;

    if (initialHash) {
      mountTimer = window.setTimeout(() => {
        const el = document.getElementById(initialHash);
        if (el) {
          selectTocIdRef.current(initialHash);
          scrollToElement(el, 'auto');
        }
      }, 60);
    }

    const handleHashChange = () => {
      const nextHash = window.location.hash.replace(/^#/, '');
      if (!nextHash) {
        selectTocIdRef.current('introduction');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.getElementById(nextHash);
      if (el) {
        selectTocIdRef.current(nextHash);
        scrollToElement(el, 'smooth');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => {
      if (mountTimer !== undefined) {
        window.clearTimeout(mountTimer);
      }
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  return (
    <div className="min-h-screen bg-white text-[#6B7280] transition-colors dark:bg-[#0B0D12] dark:text-[#9CA3AF]">
      <Navbar
        activeTopGroup={activeTopGroup}
        onNavigate={navigateTo}
        onOpenSearch={() => setSearchOpen(true)}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
      />

      {/* Three-Column Borderless Docs Shell */}
      <div className="mx-auto flex max-w-[1360px] items-start px-4 sm:px-6 lg:px-8">
        <LeftSidebar
          activeSectionId={activeSectionId}
          onNavigate={navigateTo}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="mx-auto min-w-0 max-w-[740px] flex-1 px-2 py-10 sm:px-6">
          <GettingStartedSections onNavigate={navigateTo} />
          <CoreArchitectureSections onNavigate={navigateTo} />
          <SecurityControlsSections />
          <AuditAndOperationsSections />
          <ReferenceSections onNavigate={navigateTo} />

          <Footer
            onBackToTop={() => {
              selectTocId('introduction');
              window.scrollTo({ top: 0, behavior: 'smooth' });
              if (window.location.hash) {
                window.history.replaceState(
                  null,
                  '',
                  window.location.pathname + window.location.search,
                );
              }
            }}
          />
        </main>

        <RightSidebar
          activeId={activeTocId}
          activeSectionId={activeSectionId}
          onNavigate={navigateTo}
        />
      </div>

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={navigateTo}
      />
    </div>
  );
};

export function App() {
  return (
    <ThemeProvider>
      <DocsShell />
    </ThemeProvider>
  );
}

export default App;
