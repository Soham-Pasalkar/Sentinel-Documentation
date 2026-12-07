import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface AccordionItemProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

export const AccordionItem: React.FC<AccordionItemProps> = ({
  title,
  children,
  defaultOpen = false,
}) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="bg-white dark:bg-[#0B0D12]">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left text-[14.5px] font-medium text-[#111827] transition-colors hover:bg-gray-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2563EB] dark:text-[#F9FAFB] dark:hover:bg-[#13161F]/70 dark:focus-visible:ring-[#3B82F6]"
      >
        <span>{title}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#6B7280] transition-transform duration-200 dark:text-[#9CA3AF] ${
            open ? 'rotate-180 text-[#2563EB] dark:text-[#3B82F6]' : ''
          }`}
        />
      </button>
      {open && (
        <div className="border-t border-[#EAECEF] bg-gray-50/40 px-4 py-3.5 text-[14px] leading-relaxed text-[#6B7280] dark:border-[#1F2430] dark:bg-[#13161F]/40 dark:text-[#9CA3AF]">
          {children}
        </div>
      )}
    </div>
  );
};

interface AccordionProps {
  children: React.ReactNode;
  className?: string;
}

export const Accordion: React.FC<AccordionProps> = ({ children, className = '' }) => {
  return (
    <div
      className={`my-5 divide-y divide-[#EAECEF] overflow-hidden rounded-xl border border-[#EAECEF] dark:divide-[#1F2430] dark:border-[#1F2430] ${className}`}
    >
      {children}
    </div>
  );
};
