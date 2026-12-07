import React from 'react';
import { ArrowRight } from 'lucide-react';

export interface FeatureGridItem {
  title: string;
  description: string;
  targetId: string;
  icon: React.ReactNode;
}

interface FeatureGridProps {
  items: FeatureGridItem[];
  onNavigate: (targetId: string) => void;
}

export const FeatureGrid: React.FC<FeatureGridProps> = ({ items, onNavigate }) => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {items.map((item) => (
        <a
          key={item.targetId}
          href={`#${item.targetId}`}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(item.targetId);
          }}
          className="focus-ring group relative flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-6 transition-all duration-200 hover:border-[#2563EB] hover:bg-[#2563EB] hover:text-white hover:shadow-md hover:shadow-[#2563EB]/15 dark:border-slate-800 dark:bg-[#0B0D12] dark:hover:border-[#2563EB] dark:hover:bg-[#2563EB] dark:hover:text-white"
        >
          <div>
            <div className="mb-4 flex items-center justify-between">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAECEF] bg-gray-50 text-[#2563EB] transition-colors duration-200 group-hover:border-white/20 group-hover:bg-white/15 group-hover:text-white dark:border-[#1F2430] dark:bg-[#13161F] dark:text-[#3B82F6] dark:group-hover:border-white/20 dark:group-hover:bg-white/15 dark:group-hover:text-white">
                {item.icon}
              </span>
              <ArrowRight className="h-4 w-4 text-[#9CA3AF] transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-white dark:text-slate-500 dark:group-hover:text-white" />
            </div>
            <h3 className="text-[15.5px] font-semibold tracking-tight text-[#111827] transition-colors duration-200 group-hover:text-white dark:text-[#F9FAFB]">
              {item.title}
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#6B7280] transition-colors duration-200 group-hover:text-blue-100 dark:text-[#9CA3AF]">
              {item.description}
            </p>
          </div>
        </a>
      ))}
    </div>
  );
};
