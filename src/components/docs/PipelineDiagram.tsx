import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  Fingerprint,
  Lock,
  Play,
  ScanSearch,
  ShieldCheck,
} from 'lucide-react';

interface PipelineStage {
  step: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
}

const PIPELINE_STAGES: PipelineStage[] = [
  {
    step: '01',
    title: 'Validation',
    subtitle: 'Strict Pydantic v2 schema, no coercion, canonical paths',
    icon: <FileCheck2 className="h-4 w-4" />,
  },
  {
    step: '02',
    title: 'Identity & Grants',
    subtitle: 'SHA-256 credential digest & explicit ToolGrant check',
    icon: <Fingerprint className="h-4 w-4" />,
  },
  {
    step: '03',
    title: 'Detection',
    subtitle: 'Advisory NFKC scan across argument strings',
    icon: <ScanSearch className="h-4 w-4" />,
  },
  {
    step: '04',
    title: 'Policy Decision',
    subtitle: 'Pure deterministic evaluation & path containment',
    icon: <ShieldCheck className="h-4 w-4" />,
  },
  {
    step: '05',
    title: 'Execution',
    subtitle: 'Single-use claim & audit-before-action commit',
    icon: <Play className="h-4 w-4" />,
  },
  {
    step: '06',
    title: 'Output Filter',
    subtitle: 'Durable audit gate before releasing tool output',
    icon: <CheckCircle2 className="h-4 w-4" />,
  },
];

export const PipelineDiagram: React.FC = () => {
  return (
    <div className="my-6 overflow-hidden rounded-2xl border border-[#EAECEF] bg-[#F9FAFB] p-5 sm:p-7 dark:border-[#1F2430] dark:bg-[#13161F]">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB] dark:text-[#3B82F6]">
            Architecture · Request Mediation Flow
          </p>
          <h4 className="mt-0.5 text-[15px] font-semibold text-[#111827] dark:text-[#F9FAFB]">
            Deterministic Pipeline Overview
          </h4>
        </div>
        <span className="rounded-md border border-[#EAECEF] bg-white px-2.5 py-1 font-mono text-[11.5px] text-[#374151] dark:border-[#1F2430] dark:bg-[#0B0D12] dark:text-[#E5E7EB]">
          evaluate_request(raw)
        </span>
      </div>

      {/* Linear flow pill summary */}
      <div className="mb-5 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#EAECEF] bg-white px-3.5 py-2.5 text-[12px] font-medium text-[#374151] dark:border-[#1F2430] dark:bg-[#0B0D12] dark:text-[#E5E7EB]">
        {[
          'Validation',
          'Identity & Grants',
          'Detection',
          'Policy Decision',
          'Execution',
          'Output Filter',
        ].map((label, idx, arr) => (
          <React.Fragment key={label}>
            <span className="rounded px-1.5 py-0.5 text-[#111827] dark:text-[#F9FAFB]">
              {label}
            </span>
            {idx < arr.length - 1 && (
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#2563EB] dark:text-[#3B82F6]" />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* 6-Stage Showcase Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PIPELINE_STAGES.map((stage) => (
          <div
            key={stage.step}
            className="flex flex-col justify-between rounded-xl border border-[#EAECEF] bg-white p-4 transition-colors hover:border-[#2563EB]/40 dark:border-[#1F2430] dark:bg-[#0B0D12] dark:hover:border-[#3B82F6]/40"
          >
            <div>
              <div className="mb-2.5 flex items-center justify-between">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#2563EB]/10 text-[#2563EB] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6]">
                  {stage.icon}
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#9CA3AF] dark:text-slate-500">
                  {stage.step}
                </span>
              </div>
              <p className="text-[14px] font-semibold text-[#111827] dark:text-[#F9FAFB]">
                {stage.title}
              </p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[#6B7280] dark:text-[#9CA3AF]">
                {stage.subtitle}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom invariant bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EAECEF] bg-white px-4 py-2.5 text-[12.5px] dark:border-[#1F2430] dark:bg-[#0B0D12]">
        <div className="flex items-center gap-2 text-[#374151] dark:text-[#E5E7EB]">
          <Lock className="h-3.5 w-3.5 shrink-0 text-[#2563EB] dark:text-[#3B82F6]" />
          <span>
            <strong className="font-semibold text-[#111827] dark:text-[#F9FAFB]">
              Short-circuit guarantee:
            </strong>{' '}
            Calls returning <code className="docs-inline-code">deny</code> or{' '}
            <code className="docs-inline-code">require_approval</code> never execute.
          </span>
        </div>
        <span className="font-mono text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
          SQLite audit committed per stage
        </span>
      </div>
    </div>
  );
};
