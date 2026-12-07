import React, { useMemo, useState } from 'react';
import { Search, ShieldAlert, X } from 'lucide-react';
import {
  Callout,
  CodeBlock,
  DataTable,
  SectionHeading,
  StatusPill,
  type DataTableColumn,
} from '../docs';
import {
  API_CLIENT_METHODS,
  API_EXCEPTIONS,
  REASON_AND_ERROR_CODES,
  type DecisionFilterCategory,
} from '../../data/sentinelData';

interface ReferenceSectionsProps {
  onNavigate: (targetId: string) => void;
}

const API_ALL_IMPORT_PY = `from sentinel import (
    AuditEvent, AuditUnavailableError, ConfigurationError, Decision, Execution,
    InvalidRequestError, PipelineResult, RegistrationError, SecurityPolicy,
    SentinelClient, SentinelConfig, SentinelError, Severity, ToolGrant, __version__,
)`;

const DEV_CI_BASH = `pytest                                   # tests
coverage run -m pytest && coverage json -q && python scripts/check_coverage.py coverage.json
ruff check .                             # lint
ruff format --check .                    # formatting check (\`ruff format .\` to apply)
python examples/quickstart.py`;

interface MethodRow {
  method: React.ReactNode;
  signature: React.ReactNode;
  returnsOrRaises: React.ReactNode;
  [key: string]: React.ReactNode;
}

const METHOD_COLUMNS: DataTableColumn<MethodRow>[] = [
  { key: 'method', header: 'Method' },
  { key: 'signature', header: 'Signature' },
  { key: 'returnsOrRaises', header: 'Returns / raises' },
];

interface ExceptionRow {
  exception: React.ReactNode;
  raisedWhen: React.ReactNode;
  [key: string]: React.ReactNode;
}

const EXCEPTION_COLUMNS: DataTableColumn<ExceptionRow>[] = [
  { key: 'exception', header: 'Exception' },
  { key: 'raisedWhen', header: 'Raised when' },
];

interface ReasonCodeRow {
  code: React.ReactNode;
  meaning: React.ReactNode;
  decision: React.ReactNode;
  [key: string]: React.ReactNode;
}

const REASON_CODE_COLUMNS: DataTableColumn<ReasonCodeRow>[] = [
  { key: 'code', header: 'Code' },
  { key: 'meaning', header: 'Meaning' },
  { key: 'decision', header: 'decision' },
];

interface StatusRow {
  component: string;
  status: React.ReactNode;
  [key: string]: React.ReactNode;
}

const STATUS_COLUMNS: DataTableColumn<StatusRow>[] = [
  { key: 'component', header: 'Component' },
  { key: 'status', header: 'Status' },
];

const DECISION_FILTERS: Array<{ key: 'All' | DecisionFilterCategory; label: string }> = [
  { key: 'All', label: 'All' },
  { key: 'allow', label: 'allow' },
  { key: 'deny', label: 'deny' },
  { key: 'require_approval', label: 'require_approval' },
  { key: 'None', label: 'None' },
];

function renderDecisionDisplay(decisionDisplay: string): React.ReactNode {
  if (decisionDisplay === 'allow') return <StatusPill label="allow" tone="allow" />;
  if (decisionDisplay === 'deny') return <StatusPill label="deny" tone="deny" />;
  if (decisionDisplay === 'require_approval') {
    return <StatusPill label="require_approval" tone="require_approval" />;
  }
  if (decisionDisplay === 'None') return <StatusPill label="None" tone="neutral" />;
  if (decisionDisplay === 'deny / None') {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <StatusPill label="deny" tone="deny" />
        <span className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">/</span>
        <StatusPill label="None" tone="neutral" />
      </div>
    );
  }
  if (decisionDisplay === 'None, or the decision if one was reached') {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <StatusPill label="None" tone="neutral" />
        <span className="text-[13px]">, or the decision if one was reached</span>
      </div>
    );
  }
  return decisionDisplay;
}

export const ReferenceSections: React.FC<ReferenceSectionsProps> = ({ onNavigate }) => {
  const [decisionFilter, setDecisionFilter] = useState<'All' | DecisionFilterCategory>('All');
  const [codeQuery, setCodeQuery] = useState('');

  const methodRows: MethodRow[] = useMemo(
    () =>
      API_CLIENT_METHODS.map((item) => ({
        method: <code className="docs-inline-code">{item.method}</code>,
        signature: (
          <code className="font-mono text-[12.5px] text-[#374151] dark:text-[#E5E7EB]">
            {item.signature}
          </code>
        ),
        returnsOrRaises: item.returnsOrRaises,
      })),
    [],
  );

  const exceptionRows: ExceptionRow[] = useMemo(
    () =>
      API_EXCEPTIONS.map((item) => ({
        exception: <code className="docs-inline-code">{item.exception}</code>,
        raisedWhen: item.raisedWhen,
      })),
    [],
  );

  const filteredReasonCodes = useMemo(() => {
    const q = codeQuery.trim().toLowerCase();
    return REASON_AND_ERROR_CODES.filter((entry) => {
      const decisionMatches =
        decisionFilter === 'All' || entry.decisionFilterKeys.includes(decisionFilter);
      if (!decisionMatches) return false;
      if (!q) return true;
      return (
        entry.codeDisplay.toLowerCase().includes(q) ||
        entry.meaning.toLowerCase().includes(q) ||
        entry.decisionDisplay.toLowerCase().includes(q)
      );
    });
  }, [decisionFilter, codeQuery]);

  const reasonCodeRows: ReasonCodeRow[] = useMemo(
    () =>
      filteredReasonCodes.map((entry) => ({
        code: (
          <div className="flex flex-wrap gap-1.5">
            {entry.codes.map((c) => (
              <code key={c} className="docs-inline-code">
                {c}
              </code>
            ))}
          </div>
        ),
        meaning: entry.meaning,
        decision: renderDecisionDisplay(entry.decisionDisplay),
      })),
    [filteredReasonCodes],
  );

  const statusRows: StatusRow[] = [
    {
      component: 'Models, action digest, exceptions',
      status: <StatusPill label="implemented" tone="implemented" />,
    },
    {
      component: 'Filesystem path guard',
      status: (
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill label="implemented" tone="implemented" />
          <span className="text-[13px]">(path arguments only, not a sandbox)</span>
        </div>
      ),
    },
    {
      component: 'Tool registry, request gateway',
      status: <StatusPill label="implemented" tone="implemented" />,
    },
    {
      component: 'Identity and tool-level grants',
      status: <StatusPill label="implemented" tone="implemented" />,
    },
    {
      component: 'Policy engine',
      status: (
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill label="implemented" tone="implemented" />
          <span className="text-[13px]">(rate-limit row deferred)</span>
        </div>
      ),
    },
    {
      component: 'Audit store and logger',
      status: (
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill label="implemented" tone="implemented" />
          <span className="text-[13px]">(local SQLite)</span>
        </div>
      ),
    },
    {
      component: 'Execution proxy, pipeline',
      status: <StatusPill label="implemented" tone="implemented" />,
    },
    {
      component: 'Public client and quickstart',
      status: <StatusPill label="implemented" tone="implemented" />,
    },
    {
      component: 'Threat detection',
      status: (
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill label="implemented" tone="implemented" />
          <span className="text-[13px]">(heuristic, advisory)</span>
        </div>
      ),
    },
    {
      component: 'Output filtering',
      status: (
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill label="not implemented" tone="not_implemented" />
          <span className="text-[13px]">(pass-through)</span>
        </div>
      ),
    },
    {
      component: 'Rate limits',
      status: <StatusPill label="not implemented" tone="not_implemented" />,
    },
    {
      component: 'Framework adapters (LangGraph, LangChain)',
      status: <StatusPill label="not implemented" tone="not_implemented" />,
    },
  ];

  const hasReasonFilter = decisionFilter !== 'All' || codeQuery.trim().length > 0;

  return (
    <>
      {/* Section 16: API Reference */}
      <section
        id="api-reference"
        className="scroll-mt-24 border-t border-gray-200 py-10 dark:border-slate-800"
      >
        <SectionHeading as="h2" targetId="api-reference">
          16. API Reference
        </SectionHeading>

        <p className="mt-4 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          Everything in <code className="docs-inline-code">sentinel.__all__</code> is public; all
          other modules and names are internal and may change.
        </p>

        <CodeBlock code={API_ALL_IMPORT_PY} language="python" />

        <SectionHeading as="h3" targetId="api-reference-sentinel-client" ownId className="mt-9">
          <code className="docs-inline-code">SentinelClient(policy, config=None)</code>
        </SectionHeading>

        <p className="mt-3 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          Opens the audit store on construction. Raises{' '}
          <code className="docs-inline-code">ConfigurationError</code> for an invalid policy,
          configuration or audit store.
        </p>

        <DataTable
          columns={METHOD_COLUMNS}
          rows={methodRows}
          caption="SentinelClient methods"
        />

        <SectionHeading as="h3" targetId="api-reference-models" ownId className="mt-9">
          <code className="docs-inline-code">SentinelConfig</code>,{' '}
          <code className="docs-inline-code">SecurityPolicy</code>,{' '}
          <code className="docs-inline-code">ToolGrant</code>,{' '}
          <code className="docs-inline-code">PipelineResult</code>,{' '}
          <code className="docs-inline-code">AuditEvent</code>
        </SectionHeading>

        <p className="mt-3 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          See Sections{' '}
          <a
            href="#tuning-the-policy"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('tuning-the-policy');
            }}
            className="focus-ring rounded font-medium text-[#2563EB] underline decoration-[#2563EB]/40 underline-offset-2 hover:decoration-[#2563EB] dark:text-[#3B82F6] dark:decoration-[#3B82F6]/40"
          >
            13
          </a>
          ,{' '}
          <a
            href="#tool-grant"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('tool-grant');
            }}
            className="focus-ring rounded font-medium text-[#2563EB] underline decoration-[#2563EB]/40 underline-offset-2 hover:decoration-[#2563EB] dark:text-[#3B82F6] dark:decoration-[#3B82F6]/40"
          >
            6
          </a>
          ,{' '}
          <a
            href="#understanding-results"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('understanding-results');
            }}
            className="focus-ring rounded font-medium text-[#2563EB] underline decoration-[#2563EB]/40 underline-offset-2 hover:decoration-[#2563EB] dark:text-[#3B82F6] dark:decoration-[#3B82F6]/40"
          >
            8
          </a>{' '}
          and{' '}
          <a
            href="#audit-event-fields"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('audit-event-fields');
            }}
            className="focus-ring rounded font-medium text-[#2563EB] underline decoration-[#2563EB]/40 underline-offset-2 hover:decoration-[#2563EB] dark:text-[#3B82F6] dark:decoration-[#3B82F6]/40"
          >
            14
          </a>
          .
        </p>

        <SectionHeading as="h3" targetId="api-reference-exceptions" ownId className="mt-9">
          Exceptions
        </SectionHeading>

        <DataTable
          columns={EXCEPTION_COLUMNS}
          rows={exceptionRows}
          caption="Sentinel exception classes"
        />

        <p className="text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          Messages carry stable codes only, never argument values or secrets.
        </p>
      </section>

      {/* Section 17: Reason and Error Codes */}
      <section
        id="reason-and-error-codes"
        className="scroll-mt-24 border-t border-gray-200 py-10 dark:border-slate-800"
      >
        <SectionHeading as="h2" targetId="reason-and-error-codes">
          17. Reason and Error Codes
        </SectionHeading>

        {/* Interactive Filter Bar */}
        <div className="mt-5 rounded-xl border border-[#EAECEF] bg-[#F9FAFB] p-4 dark:border-[#1F2430] dark:bg-[#13161F]">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 text-[11.5px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
                  Decision:
                </span>
                {DECISION_FILTERS.map((opt) => {
                  const active = decisionFilter === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setDecisionFilter(opt.key)}
                      aria-pressed={active}
                      className={`focus-ring rounded-full border px-2.5 py-1 text-[12px] font-medium transition-colors ${
                        active
                          ? 'border-[#2563EB] bg-[#2563EB] text-white dark:border-[#3B82F6] dark:bg-[#3B82F6]'
                          : 'border-[#EAECEF] bg-white text-[#4B5563] hover:border-gray-300 hover:text-[#111827] dark:border-[#1F2430] dark:bg-[#0B0D12] dark:text-[#9CA3AF] dark:hover:border-slate-700 dark:hover:text-[#F9FAFB]'
                      } ${opt.key !== 'All' ? 'font-mono text-[11.5px]' : ''}`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <span className="text-[12.5px] text-[#6B7280] dark:text-[#9CA3AF]">
                Showing{' '}
                <strong className="font-semibold text-[#111827] dark:text-[#F9FAFB]">
                  {filteredReasonCodes.length}
                </strong>{' '}
                of {REASON_AND_ERROR_CODES.length} entries
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9CA3AF]" />
                <input
                  type="text"
                  value={codeQuery}
                  onChange={(e) => setCodeQuery(e.target.value)}
                  placeholder="Filter by code or meaning (e.g. RESTRICTED_PATH, audit, claim)..."
                  aria-label="Filter reason and error codes"
                  className="w-full rounded-lg border border-[#EAECEF] bg-white py-1.5 pl-8 pr-8 text-[13px] text-[#111827] placeholder-[#9CA3AF] focus:border-[#2563EB] focus:outline-none dark:border-[#1F2430] dark:bg-[#0B0D12] dark:text-[#F9FAFB] dark:placeholder-slate-500 dark:focus:border-[#3B82F6]"
                />
                {codeQuery && (
                  <button
                    type="button"
                    onClick={() => setCodeQuery('')}
                    aria-label="Clear filter text"
                    className="focus-ring absolute right-2.5 top-1/2 -translate-y-1/2 rounded text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              {hasReasonFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setDecisionFilter('All');
                    setCodeQuery('');
                  }}
                  className="focus-ring shrink-0 rounded text-[12.5px] font-medium text-[#2563EB] hover:underline dark:text-[#3B82F6]"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {reasonCodeRows.length > 0 ? (
          <DataTable
            columns={REASON_CODE_COLUMNS}
            rows={reasonCodeRows}
            caption="Reason and error codes"
          />
        ) : (
          <div className="my-5 rounded-xl border border-[#EAECEF] bg-[#F9FAFB] px-4 py-8 text-center text-sm text-[#6B7280] dark:border-[#1F2430] dark:bg-[#13161F] dark:text-[#9CA3AF]">
            No reason or error codes match the current filter.
          </div>
        )}

        <Callout variant="neutral" className="mt-4">
          <p>
            Codes defined but not enforced yet:{' '}
            <code className="docs-inline-code">CAPABILITY_EXCEEDED</code>,{' '}
            <code className="docs-inline-code">RATE_LIMIT_EXCEEDED</code>.
          </p>
        </Callout>
      </section>

      {/* Section 18: Known Limitations */}
      <section
        id="known-limitations"
        className="scroll-mt-24 border-t border-gray-200 py-10 dark:border-slate-800"
      >
        <SectionHeading as="h2" targetId="known-limitations">
          18. Known Limitations
        </SectionHeading>

        <div className="mt-5 rounded-r-xl border border-[#EAECEF] border-l-[3px] border-l-[#DC2626] bg-[#FEF2F2]/60 p-5 sm:p-6 dark:border-[#1F2430] dark:border-l-red-400 dark:bg-red-500/5">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-[#7F1D1D] dark:text-red-300">
            <ShieldAlert className="h-4 w-4 shrink-0 text-[#DC2626] dark:text-red-400" />
            <span>Security &amp; Architectural Boundaries</span>
          </div>

          <ol className="space-y-3 text-[15px] leading-7 text-[#4B5563] dark:text-[#9CA3AF]">
            <li className="flex gap-3">
              <span className="font-mono text-xs font-semibold text-[#DC2626] pt-1.5 dark:text-red-400">
                01
              </span>
              <div>
                <strong className="font-semibold text-[#111827] dark:text-[#F9FAFB]">
                  In-process only.
                </strong>{' '}
                Sentinel constrains only tool calls routed through{' '}
                <code className="docs-inline-code">SentinelClient</code>. Code in the same process
                can call tools directly, forge decisions or patch Sentinel.
              </div>
            </li>
            <li className="flex gap-3">
              <span className="font-mono text-xs font-semibold text-[#DC2626] pt-1.5 dark:text-red-400">
                02
              </span>
              <div>
                <strong className="font-semibold text-[#111827] dark:text-[#F9FAFB]">
                  Detection is heuristic and advisory.
                </strong>{' '}
                It scans argument strings only. The deterministic controls are identity, grants,
                path containment, approval for destructive tools, single-use decisions and audit.
                There is no request-size limit yet (a pre-release hardening item).
              </div>
            </li>
            <li className="flex gap-3">
              <span className="font-mono text-xs font-semibold text-[#DC2626] pt-1.5 dark:text-red-400">
                03
              </span>
              <div>
                <strong className="font-semibold text-[#111827] dark:text-[#F9FAFB]">
                  Granted tools are trusted with their arguments.
                </strong>{' '}
                Free-form arguments (SQL, shell, URLs) are only as safe as the tool and its schema.
              </div>
            </li>
            <li className="flex gap-3">
              <span className="font-mono text-xs font-semibold text-[#DC2626] pt-1.5 dark:text-red-400">
                04
              </span>
              <div>
                <strong className="font-semibold text-[#111827] dark:text-[#F9FAFB]">
                  Paths are authorized, not isolated.
                </strong>{' '}
                A symlink swapped after the final check, hard links, paths a tool derives
                internally and mount boundaries are not covered. Linux and macOS only.
              </div>
            </li>
            <li className="flex gap-3">
              <span className="font-mono text-xs font-semibold text-[#DC2626] pt-1.5 dark:text-red-400">
                05
              </span>
              <div>
                <strong className="font-semibold text-[#111827] dark:text-[#F9FAFB]">
                  The audit log is not tamper-proof
                </strong>{' '}
                (
                <a
                  href="#audit-log-integrity"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('audit-log-integrity');
                  }}
                  className="focus-ring rounded font-medium text-[#2563EB] underline decoration-[#2563EB]/40 underline-offset-2 hover:decoration-[#2563EB] dark:text-[#3B82F6] dark:decoration-[#3B82F6]/40"
                >
                  Section 14.4
                </a>
                ).
              </div>
            </li>
            <li className="flex gap-3">
              <span className="font-mono text-xs font-semibold text-[#DC2626] pt-1.5 dark:text-red-400">
                06
              </span>
              <div>
                <strong className="font-semibold text-[#111827] dark:text-[#F9FAFB]">
                  No exactly-once side effects.
                </strong>{' '}
                Guards are process-local.
              </div>
            </li>
            <li className="flex gap-3">
              <span className="font-mono text-xs font-semibold text-[#DC2626] pt-1.5 dark:text-red-400">
                07
              </span>
              <div>
                <strong className="font-semibold text-[#111827] dark:text-[#F9FAFB]">
                  Output filtering is a pass-through
                </strong>{' '}
                (not implemented).
              </div>
            </li>
            <li className="flex gap-3">
              <span className="font-mono text-xs font-semibold text-[#DC2626] pt-1.5 dark:text-red-400">
                08
              </span>
              <div>
                <strong className="font-semibold text-[#111827] dark:text-[#F9FAFB]">
                  Rate limits are not implemented
                </strong>
                ; grants with a rate limit are refused.
              </div>
            </li>
            <li className="flex gap-3">
              <span className="font-mono text-xs font-semibold text-[#DC2626] pt-1.5 dark:text-red-400">
                09
              </span>
              <div>
                <strong className="font-semibold text-[#111827] dark:text-[#F9FAFB]">
                  Framework adapters
                </strong>{' '}
                (LangGraph, LangChain) are not implemented; the design is approved.
              </div>
            </li>
            <li className="flex gap-3">
              <span className="font-mono text-xs font-semibold text-[#DC2626] pt-1.5 dark:text-red-400">
                10
              </span>
              <div>
                <strong className="font-semibold text-[#111827] dark:text-[#F9FAFB]">
                  No public async API.
                </strong>
              </div>
            </li>
          </ol>
        </div>
      </section>

      {/* Section 19: Development, Testing and CI */}
      <section
        id="development-testing-and-ci"
        className="scroll-mt-24 border-t border-gray-200 py-10 dark:border-slate-800"
      >
        <SectionHeading as="h2" targetId="development-testing-and-ci">
          19. Development, Testing and CI
        </SectionHeading>

        <CodeBlock code={DEV_CI_BASH} language="bash" />

        <p className="text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          GitHub Actions (<code className="docs-inline-code">.github/workflows/ci.yml</code>) runs
          the full suite under branch coverage on Python 3.11, 3.12 and 3.13, on Linux and macOS,
          for every push to <code className="docs-inline-code">main</code> or{' '}
          <code className="docs-inline-code">c01-project-scaffold</code> and every pull request.
        </p>

        <Callout variant="neutral" title="CI Branch Coverage Thresholds" className="my-5">
          <p>
            A job fails if branch coverage is below <strong className="font-semibold">90%</strong>{' '}
            for each of <code className="docs-inline-code">policy.py</code>,{' '}
            <code className="docs-inline-code">proxy.py</code>,{' '}
            <code className="docs-inline-code">pipeline.py</code>,{' '}
            <code className="docs-inline-code">paths.py</code>,{' '}
            <code className="docs-inline-code">audit.py</code> and{' '}
            <code className="docs-inline-code">store.py</code>, or below{' '}
            <strong className="font-semibold">85%</strong> overall.
          </p>
        </Callout>

        <p className="text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          Tests are organised under <code className="docs-inline-code">tests/</code> into{' '}
          <code className="docs-inline-code">unit</code>,{' '}
          <code className="docs-inline-code">integration</code>,{' '}
          <code className="docs-inline-code">e2e</code> and{' '}
          <code className="docs-inline-code">security</code> suites. Ruff enforces security (
          <code className="docs-inline-code">S</code>) and Google-style docstring (
          <code className="docs-inline-code">D</code>) rules on the package.
        </p>
      </section>

      {/* Section 20: Project Status, Naming and License */}
      <section
        id="project-status-naming-and-license"
        className="scroll-mt-24 border-t border-gray-200 py-10 dark:border-slate-800"
      >
        <SectionHeading as="h2" targetId="project-status-naming-and-license">
          20. Project Status, Naming and License
        </SectionHeading>

        <DataTable
          columns={STATUS_COLUMNS}
          rows={statusRows}
          caption="Sentinel component implementation status"
        />

        <p className="text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          Design rationale lives in the repository under{' '}
          <code className="docs-inline-code">docs/aidlc/01-inception/</code> (the decision register
          is <code className="docs-inline-code">decision_record.md</code>; see also{' '}
          <code className="docs-inline-code">threat_model.md</code>).
        </p>

        <p className="mt-4 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">
            Package name.
          </strong>{' '}
          The distribution name <code className="docs-inline-code">sentinel-ai</code> and import
          name <code className="docs-inline-code">sentinel</code> are provisional. Availability on
          PyPI has not been checked, and the{' '}
          <code className="docs-inline-code">Private :: Do Not Upload</code> classifier prevents
          accidental publication.
        </p>

        <p className="mt-4 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">License.</strong>{' '}
          None has been chosen yet.
        </p>
      </section>
    </>
  );
};
