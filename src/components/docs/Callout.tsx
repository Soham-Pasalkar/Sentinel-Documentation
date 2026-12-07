import React from 'react';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';

export type CalloutVariant = 'neutral' | 'warning' | 'danger' | 'success';

interface CalloutProps {
  variant?: CalloutVariant;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

const VARIANT_STYLES: Record<
  CalloutVariant,
  {
    container: string;
    iconColor: string;
    titleColor: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  neutral: {
    container:
      'border-l-[3px] border-l-[#6B7280] bg-[#F3F4F6] text-[#374151] dark:border-l-slate-400 dark:bg-slate-800/70 dark:text-slate-200 dark:ring-1 dark:ring-inset dark:ring-white/5',
    iconColor: 'text-[#4B5563] dark:text-slate-300',
    titleColor: 'text-[#111827] dark:text-[#F9FAFB]',
    Icon: Info,
  },
  warning: {
    container:
      'border border-slate-200 border-l-[3px] border-l-slate-500 bg-slate-50 text-slate-600 [&_strong]:text-slate-900 dark:border-[#252B3B] dark:border-l-slate-400 dark:bg-[#13161F] dark:text-slate-300 dark:[&_strong]:text-slate-100',
    iconColor: 'text-slate-600 dark:text-slate-300',
    titleColor: 'text-slate-900 dark:text-slate-100',
    Icon: AlertTriangle,
  },
  danger: {
    container:
      'border-l-[3px] border-l-[#DC2626] bg-[#FEF2F2] text-[#7F1D1D] dark:border-l-red-400 dark:bg-red-500/10 dark:text-red-200 dark:ring-1 dark:ring-inset dark:ring-white/5',
    iconColor: 'text-[#DC2626] dark:text-red-400',
    titleColor: 'text-[#7F1D1D] dark:text-red-100',
    Icon: ShieldAlert,
  },
  success: {
    container:
      'border-l-[3px] border-l-[#16A34A] bg-[#F0FDF4] text-[#14532D] dark:border-l-emerald-400 dark:bg-emerald-500/10 dark:text-emerald-200 dark:ring-1 dark:ring-inset dark:ring-white/5',
    iconColor: 'text-[#16A34A] dark:text-emerald-400',
    titleColor: 'text-[#14532D] dark:text-emerald-100',
    Icon: CheckCircle2,
  },
};

export const Callout: React.FC<CalloutProps> = ({
  variant = 'neutral',
  title,
  children,
  className = '',
}) => {
  const style = VARIANT_STYLES[variant];
  const { Icon } = style;

  return (
    <div
      role={variant === 'warning' || variant === 'danger' ? 'note' : undefined}
      className={`rounded-r-lg px-4 py-3.5 text-[14.5px] leading-relaxed [&_.docs-inline-code]:border [&_.docs-inline-code]:border-slate-200/90 [&_.docs-inline-code]:bg-white/90 [&_.docs-inline-code]:text-slate-900 dark:[&_.docs-inline-code]:border-[#252B3B] dark:[&_.docs-inline-code]:bg-[#0B0D12]/80 dark:[&_.docs-inline-code]:text-slate-100 ${style.container} ${className}`}
    >
      <div className="flex items-start gap-3">
        <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconColor}`} />
        <div className="min-w-0 flex-1">
          {title && (
            <p className={`mb-1 font-semibold ${style.titleColor}`}>{title}</p>
          )}
          <div className="[&>p+p]:mt-2">{children}</div>
        </div>
      </div>
    </div>
  );
};
