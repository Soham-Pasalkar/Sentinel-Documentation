import React from 'react';

export type StatusTone =
  | 'low'
  | 'medium'
  | 'high'
  | 'critical'
  | 'allow'
  | 'deny'
  | 'require_approval'
  | 'implemented'
  | 'not_implemented'
  | 'neutral';

const TONE_CLASSES: Record<StatusTone, string> = {
  low: 'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
  medium:
    'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
  high: 'border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-300',
  critical:
    'border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-300',
  allow:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
  deny: 'border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-300',
  require_approval:
    'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
  implemented:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
  not_implemented:
    'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
  neutral:
    'border-[#EAECEF] bg-gray-100 text-[#374151] dark:border-[#1F2430] dark:bg-slate-800 dark:text-[#E5E7EB]',
};

const AUTO_STATUS_MAP: Record<string, StatusTone> = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical',
  allow: 'allow',
  ALLOW: 'allow',
  deny: 'deny',
  DENY: 'deny',
  require_approval: 'require_approval',
  REQUIRE_APPROVAL: 'require_approval',
  succeeded: 'allow',
  SUCCEEDED: 'allow',
  failed: 'deny',
  FAILED: 'deny',
  not_started: 'neutral',
  NOT_STARTED: 'neutral',
  unknown: 'neutral',
  UNKNOWN: 'neutral',
  implemented: 'implemented',
  'not implemented': 'not_implemented',
};

export const StatusPill: React.FC<{
  label: string;
  tone?: StatusTone;
}> = ({ label, tone }) => {
  const resolvedTone = tone ?? AUTO_STATUS_MAP[label] ?? 'neutral';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11.5px] font-medium leading-tight ${TONE_CLASSES[resolvedTone]}`}
    >
      {label}
    </span>
  );
};

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  render?: (row: T) => React.ReactNode;
}

interface DataTableProps<T extends Record<string, React.ReactNode>> {
  columns: DataTableColumn<T>[];
  rows: T[];
  caption?: string;
  className?: string;
}

export function DataTable<T extends Record<string, React.ReactNode>>({
  columns,
  rows,
  caption,
  className = '',
}: DataTableProps<T>) {
  return (
    <div
      className={`my-5 overflow-x-auto rounded-xl border border-[#EAECEF] bg-white dark:border-[#1F2430] dark:bg-[#0B0D12] ${className}`}
    >
      <table className="w-full min-w-[520px] border-collapse text-left text-[13.5px]">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="border-b border-[#EAECEF] bg-[#F9FAFB] dark:border-[#1F2430] dark:bg-[#13161F]">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={`px-4 py-3 text-[12px] font-semibold uppercase tracking-wider text-[#374151] dark:text-[#E5E7EB] ${
                  col.align === 'right' ? 'text-right' : 'text-left'
                }`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#EAECEF] dark:divide-[#1F2430]">
          {rows.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className="transition-colors hover:bg-gray-50/70 dark:hover:bg-[#13161F]/50"
            >
              {columns.map((col) => {
                const rawValue = row[col.key];
                const content = col.render
                  ? col.render(row)
                  : typeof rawValue === 'string' && AUTO_STATUS_MAP[rawValue]
                    ? <StatusPill label={rawValue} />
                    : rawValue;

                return (
                  <td
                    key={col.key}
                    className={`px-4 py-3 align-top text-[#6B7280] dark:text-[#9CA3AF] ${
                      col.align === 'right' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {content}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
