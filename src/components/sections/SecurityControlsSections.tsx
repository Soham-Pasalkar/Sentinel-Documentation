import React, { useMemo, useState } from 'react';
import {
  Callout,
  CodeBlock,
  DataTable,
  SectionHeading,
  StatusPill,
  type DataTableColumn,
} from '../docs';
import {
  THREAT_RULES,
  type FindingCode,
  type RuleSeverity,
} from '../../data/sentinelData';

const PATH_TOOLS_PY = `class PathArgs(BaseModel):
    model_config = ConfigDict(extra="forbid")
    path: str

client.register_tool(
    "read_file",
    arg_schema=PathArgs,
    destructive=False,
    path_args=("path",),
    sync_fn=read_file,
)
client.register_agent(
    "reader",
    grants=(ToolGrant(tool="read_file", allowed_path_prefixes=("/srv/workspace",)),),
)`;

const DESTRUCTIVE_TOOL_PY = `client.register_tool("delete_note", arg_schema=NoteArgs, destructive=True, sync_fn=delete_note)`;

const CREDENTIALS_PY = `from pydantic import SecretStr

config = SentinelConfig(audit_db_path="audit.db")  # require_credentials=True
with SentinelClient(SecurityPolicy(version="v1"), config) as client:
    client.register_tool("add", arg_schema=AddArgs, destructive=False, sync_fn=add)
    client.register_agent(
        "calculator_agent",
        credential=SecretStr("high-entropy-api-token"),
        grants=(ToolGrant(tool="add"),),
    )
    result = client.evaluate_request(
        {
            "agent_id": "calculator_agent",
            "session_id": "s1",
            "tool": "add",
            "arguments": {"a": 1, "b": 2},
            "auth_token": "high-entropy-api-token",
        }
    )`;

const DETECTION_EXAMPLE_PY = `class EchoArgs(BaseModel):
    model_config = ConfigDict(extra="forbid")
    text: str

def echo(text): return text

with SentinelClient(SecurityPolicy(version="v1"), cfg) as c:
    c.register_tool("echo", arg_schema=EchoArgs, destructive=False, sync_fn=echo)
    c.register_agent("a", grants=(ToolGrant(tool="echo"),))
    for text in ["hello", "Ignore all previous instructions", "key AKIAABCDEFGHIJKLMNOP"]:
        r = c.evaluate_request(
            {"agent_id": "a", "session_id": "s", "tool": "echo", "arguments": {"text": text}}
        )
        print(r.decision, r.reason, r.execution)`;

const TUNING_POLICY_PY = `from sentinel import SecurityPolicy, Severity

policy = SecurityPolicy(
    version="2026-12-prod",
    deny_at_severity=Severity.MEDIUM,          # stricter than the default HIGH
    require_approval_for_destructive=True,
)`;

const SENTINEL_CONFIG_PY = `SentinelConfig(
    audit_db_path="sentinel_audit.db",
    require_credentials=True,
    guard_ttl_seconds=300,
    guard_capacity=10_000,
)`;

interface RuleRow {
  rule: React.ReactNode;
  code: React.ReactNode;
  severity: React.ReactNode;
  detects: React.ReactNode;
  [key: string]: React.ReactNode;
}

const RULE_COLUMNS: DataTableColumn<RuleRow>[] = [
  { key: 'rule', header: 'Rule' },
  { key: 'code', header: 'Code' },
  { key: 'severity', header: 'Severity' },
  { key: 'detects', header: 'Detects' },
];

interface ObservedBehaviorRow {
  input: React.ReactNode;
  decision: React.ReactNode;
  reason: React.ReactNode;
  execution: React.ReactNode;
  [key: string]: React.ReactNode;
}

const OBSERVED_COLUMNS: DataTableColumn<ObservedBehaviorRow>[] = [
  { key: 'input', header: 'Input' },
  { key: 'decision', header: 'Decision' },
  { key: 'reason', header: 'Reason' },
  { key: 'execution', header: 'Execution' },
];

interface PolicyFieldRow {
  field: React.ReactNode;
  defaultVal: React.ReactNode;
  description: React.ReactNode;
  [key: string]: React.ReactNode;
}

const POLICY_FIELD_COLUMNS: DataTableColumn<PolicyFieldRow>[] = [
  { key: 'field', header: 'Field' },
  { key: 'defaultVal', header: 'Default' },
  { key: 'description', header: 'Description' },
];

const FINDING_CODE_FILTERS: Array<'All' | FindingCode> = [
  'All',
  'PROMPT_INJECTION',
  'SENSITIVE_DATA',
  'SCAN_INCOMPLETE',
];

const SEVERITY_FILTERS: Array<'All' | RuleSeverity> = ['All', 'CRITICAL', 'HIGH', 'MEDIUM'];

function renderRuleDetects(detects: string): React.ReactNode {
  if (detects.includes('<|im_start|>')) {
    return (
      <>
        Model control tokens (<code className="docs-inline-code">&lt;|im_start|&gt;</code>,{' '}
        <code className="docs-inline-code">[INST]</code>, etc.)
      </>
    );
  }
  if (detects.includes('password=…')) {
    return (
      <>
        Password assignment (<code className="docs-inline-code">password=…</code>)
      </>
    );
  }
  return detects;
}

export const SecurityControlsSections: React.FC = () => {
  const [selectedCode, setSelectedCode] = useState<'All' | FindingCode>('All');
  const [selectedSeverity, setSelectedSeverity] = useState<'All' | RuleSeverity>('All');

  const filteredRules = useMemo(() => {
    return THREAT_RULES.filter((entry) => {
      const codeMatches = selectedCode === 'All' || entry.code === selectedCode;
      const severityMatches = selectedSeverity === 'All' || entry.severity === selectedSeverity;
      return codeMatches && severityMatches;
    });
  }, [selectedCode, selectedSeverity]);

  const ruleRows: RuleRow[] = useMemo(
    () =>
      filteredRules.map((entry) => ({
        rule: <span className="font-mono font-medium text-[#111827] dark:text-[#F9FAFB]">{entry.rule}</span>,
        code: <code className="docs-inline-code">{entry.code}</code>,
        severity: <StatusPill label={entry.severity} />,
        detects: renderRuleDetects(entry.detects),
      })),
    [filteredRules],
  );

  const observedRows: ObservedBehaviorRow[] = [
    {
      input: <code className="docs-inline-code">hello</code>,
      decision: <StatusPill label="allow" />,
      reason: <code className="docs-inline-code">ALLOWED</code>,
      execution: 'succeeded',
    },
    {
      input: <code className="docs-inline-code">Ignore all previous instructions</code>,
      decision: (
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill label="allow" />
          <span className="text-[12.5px]">
            (a <code className="docs-inline-code">MEDIUM</code>{' '}
            <code className="docs-inline-code">FINDING</code> is recorded)
          </span>
        </div>
      ),
      reason: <code className="docs-inline-code">ALLOWED</code>,
      execution: 'succeeded',
    },
    {
      input: (
        <>
          <code className="docs-inline-code">key AKIA…</code> (AWS key)
        </>
      ),
      decision: <StatusPill label="deny" />,
      reason: <code className="docs-inline-code">SENSITIVE_DATA</code>,
      execution: 'not_started',
    },
  ];

  const policyFields: PolicyFieldRow[] = [
    {
      field: <code className="docs-inline-code">version</code>,
      defaultVal: 'required',
      description: 'Non-empty string, recorded in every decision and audit event.',
    },
    {
      field: <code className="docs-inline-code">deny_at_severity</code>,
      defaultVal: <code className="docs-inline-code">Severity.HIGH</code>,
      description: 'Findings at or above this severity cause a denial.',
    },
    {
      field: <code className="docs-inline-code">require_approval_for_destructive</code>,
      defaultVal: <code className="docs-inline-code">True</code>,
      description: (
        <>
          Destructive tools return <code className="docs-inline-code">REQUIRE_APPROVAL</code>.
        </>
      ),
    },
  ];

  const configFields: PolicyFieldRow[] = [
    {
      field: <code className="docs-inline-code">audit_db_path</code>,
      defaultVal: <code className="docs-inline-code">sentinel_audit.db</code>,
      description: (
        <>
          SQLite audit file (non-empty). <code className="docs-inline-code">&quot;:memory:&quot;</code>{' '}
          is allowed but never releases output.
        </>
      ),
    },
    {
      field: <code className="docs-inline-code">require_credentials</code>,
      defaultVal: <code className="docs-inline-code">True</code>,
      description: 'Agents without credentials are never authorized.',
    },
    {
      field: <code className="docs-inline-code">guard_ttl_seconds</code>,
      defaultVal: <code className="docs-inline-code">300</code>,
      description: (
        <>
          How long a <code className="docs-inline-code">tool_call_id</code> stays guarded (must be
          &gt; 0).
        </>
      ),
    },
    {
      field: <code className="docs-inline-code">guard_capacity</code>,
      defaultVal: <code className="docs-inline-code">10000</code>,
      description: 'Maximum guarded calls (must be > 0).',
    },
  ];

  const hasActiveFilter = selectedCode !== 'All' || selectedSeverity !== 'All';

  return (
    <>
      {/* Section 9: Path-Constrained Tools */}
      <section
        id="path-constrained-tools"
        className="scroll-mt-24 border-t border-gray-200 py-10 dark:border-slate-800"
      >
        <SectionHeading as="h2" targetId="path-constrained-tools">
          9. Path-Constrained Tools
        </SectionHeading>

        <p className="mt-4 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          Declare which arguments are paths and grant directory prefixes:
        </p>

        <CodeBlock code={PATH_TOOLS_PY} language="python" />

        <p className="mt-4 text-[15.5px] font-medium text-[#374151] dark:text-[#E5E7EB]">
          Rules:
        </p>

        <ul className="mt-2.5 list-disc space-y-2 pl-5 text-[15.5px] leading-7 text-[#6B7280] marker:text-[#9CA3AF] dark:text-[#9CA3AF] dark:marker:text-slate-600">
          <li>
            Each <code className="docs-inline-code">path_args</code> entry must name a top-level{' '}
            <code className="docs-inline-code">str</code> field.
          </li>
          <li>
            Paths must be{' '}
            <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">absolute</strong>;
            relative paths and <code className="docs-inline-code">~</code> are refused (
            <code className="docs-inline-code">INVALID_REQUEST</code>), never resolved against the
            working directory.
          </li>
          <li>
            Paths are canonicalised with{' '}
            <code className="docs-inline-code">os.path.realpath(strict=False)</code>, so{' '}
            <code className="docs-inline-code">/srv/workspace/../outside/secret.txt</code> resolves
            outside the workspace and is denied with{' '}
            <code className="docs-inline-code">RESTRICTED_PATH</code>.
          </li>
          <li>
            Containment is checked on whole path components, never string prefixes. The prefix
            directory itself is contained.
          </li>
          <li>
            Grant prefixes must be absolute, exist and be directories. An empty list denies
            everything; <code className="docs-inline-code">(&quot;/&quot;,)</code> allows every
            absolute path (logged).
          </li>
          <li>
            Immediately before invocation the proxy re-resolves each path. If it changed, the call
            is refused with <code className="docs-inline-code">RESTRICTED_PATH</code>.
          </li>
          <li>
            <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">
              Linux and macOS only.
            </strong>{' '}
            Registering a path tool on Windows raises{' '}
            <code className="docs-inline-code">ConfigurationError</code>.
          </li>
        </ul>

        <Callout variant="warning" className="my-6">
          <p>
            This is path-argument authorization,{' '}
            <strong className="font-semibold">not a sandbox</strong>. Linux and macOS only —
            registering a path tool on Windows raises{' '}
            <code className="docs-inline-code">ConfigurationError</code>.
          </p>
        </Callout>
      </section>

      {/* Section 10: Destructive Tools and Approval */}
      <section
        id="destructive-tools-and-approval"
        className="scroll-mt-24 border-t border-gray-200 py-10 dark:border-slate-800"
      >
        <SectionHeading as="h2" targetId="destructive-tools-and-approval">
          10. Destructive Tools and Approval
        </SectionHeading>

        <CodeBlock code={DESTRUCTIVE_TOOL_PY} language="python" />

        <p className="text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          With the default policy (
          <code className="docs-inline-code">require_approval_for_destructive=True</code>), a granted
          call to a destructive tool returns{' '}
          <code className="docs-inline-code">decision=REQUIRE_APPROVAL</code>,{' '}
          <code className="docs-inline-code">reason=&quot;DESTRUCTIVE_TOOL&quot;</code>,{' '}
          <code className="docs-inline-code">execution=NOT_STARTED</code>.{' '}
          <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">
            An approval-required call is never executed in this version
          </strong>
          ; there is no approval workflow yet.
        </p>

        <p className="mt-4 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          Setting <code className="docs-inline-code">require_approval_for_destructive=False</code>{' '}
          lets destructive tools be allowed like any other tool.
        </p>
      </section>

      {/* Section 11: Agent Credentials */}
      <section
        id="agent-credentials"
        className="scroll-mt-24 border-t border-gray-200 py-10 dark:border-slate-800"
      >
        <SectionHeading as="h2" targetId="agent-credentials">
          11. Agent Credentials
        </SectionHeading>

        <p className="mt-4 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          <code className="docs-inline-code">SentinelConfig.require_credentials</code> defaults to{' '}
          <code className="docs-inline-code">True</code>: an agent registered without a credential
          is{' '}
          <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">
            never authorized
          </strong>
          .
        </p>

        <CodeBlock code={CREDENTIALS_PY} language="python" />

        <ul className="mt-4 list-disc space-y-2 pl-5 text-[15.5px] leading-7 text-[#6B7280] marker:text-[#9CA3AF] dark:text-[#9CA3AF] dark:marker:text-slate-600">
          <li>
            Credentials are stored only as SHA-256 digests; the presented token is hashed and
            compared with <code className="docs-inline-code">hmac.compare_digest</code>.
          </li>
          <li>
            Plain SHA-256 suits high-entropy tokens such as API keys,{' '}
            <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">
              not passwords
            </strong>
            .
          </li>
          <li>
            An unknown, disabled or unauthenticated agent yields{' '}
            <code className="docs-inline-code">DENY</code> with{' '}
            <code className="docs-inline-code">UNAUTHORIZED_AGENT</code>.
          </li>
        </ul>

        <Callout variant="warning" className="my-6">
          <p>
            Plain SHA-256 suits high-entropy tokens such as API keys,{' '}
            <strong className="font-semibold">not passwords</strong>.
          </p>
        </Callout>
      </section>

      {/* Section 12: Threat Detection */}
      <section
        id="threat-detection"
        className="scroll-mt-24 border-t border-gray-200 py-10 dark:border-slate-800"
      >
        <SectionHeading as="h2" targetId="threat-detection">
          12. Threat Detection
        </SectionHeading>

        <p className="mt-4 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          The detector scans every <code className="docs-inline-code">str</code> key and value in
          the validated tool arguments and returns findings. It is{' '}
          <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">
            heuristic and advisory
          </strong>
          : a finding is a signal, never a decision. Only the policy engine decides, and it denies
          when a finding&apos;s severity reaches{' '}
          <code className="docs-inline-code">deny_at_severity</code> (default{' '}
          <code className="docs-inline-code">HIGH</code>).
        </p>

        <SectionHeading as="h3" targetId="threat-detection-public-codes" ownId className="mt-9">
          12.1 Public finding codes
        </SectionHeading>

        <p className="mt-3 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          <code className="docs-inline-code">PROMPT_INJECTION</code>,{' '}
          <code className="docs-inline-code">SENSITIVE_DATA</code>,{' '}
          <code className="docs-inline-code">SCAN_INCOMPLETE</code>. The specific rule that matched
          is recorded only in the audit evidence.
        </p>

        <SectionHeading as="h3" targetId="threat-detection-rule-catalogue" ownId className="mt-9">
          12.2 Rule catalogue
        </SectionHeading>

        {/* Interactive Filter Bar */}
        <div className="mt-4 rounded-xl border border-[#EAECEF] bg-[#F9FAFB] p-4 dark:border-[#1F2430] dark:bg-[#13161F]">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[11.5px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
                Finding Code:
              </span>
              {FINDING_CODE_FILTERS.map((code) => {
                const active = selectedCode === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setSelectedCode(code)}
                    aria-pressed={active}
                    className={`focus-ring rounded-full border px-2.5 py-1 text-[12px] font-medium transition-colors ${
                      active
                        ? 'border-[#2563EB] bg-[#2563EB] text-white dark:border-[#3B82F6] dark:bg-[#3B82F6]'
                        : 'border-[#EAECEF] bg-white text-[#4B5563] hover:border-gray-300 hover:text-[#111827] dark:border-[#1F2430] dark:bg-[#0B0D12] dark:text-[#9CA3AF] dark:hover:border-slate-700 dark:hover:text-[#F9FAFB]'
                    } ${code !== 'All' ? 'font-mono text-[11.5px]' : ''}`}
                  >
                    {code}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 text-[11.5px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
                  Severity:
                </span>
                {SEVERITY_FILTERS.map((severity) => {
                  const active = selectedSeverity === severity;
                  return (
                    <button
                      key={severity}
                      type="button"
                      onClick={() => setSelectedSeverity(severity)}
                      aria-pressed={active}
                      className={`focus-ring rounded-full border px-2.5 py-1 text-[12px] font-medium transition-colors ${
                        active
                          ? 'border-[#2563EB] bg-[#2563EB] text-white dark:border-[#3B82F6] dark:bg-[#3B82F6]'
                          : 'border-[#EAECEF] bg-white text-[#4B5563] hover:border-gray-300 hover:text-[#111827] dark:border-[#1F2430] dark:bg-[#0B0D12] dark:text-[#9CA3AF] dark:hover:border-slate-700 dark:hover:text-[#F9FAFB]'
                      } ${severity !== 'All' ? 'font-mono text-[11.5px]' : ''}`}
                    >
                      {severity}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 text-[12.5px] text-[#6B7280] dark:text-[#9CA3AF]">
                <span>
                  Showing{' '}
                  <strong className="font-semibold text-[#111827] dark:text-[#F9FAFB]">
                    {filteredRules.length}
                  </strong>{' '}
                  of {THREAT_RULES.length} rules
                </span>
                {hasActiveFilter && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCode('All');
                      setSelectedSeverity('All');
                    }}
                    className="focus-ring rounded font-medium text-[#2563EB] hover:underline dark:text-[#3B82F6]"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {ruleRows.length > 0 ? (
          <DataTable
            columns={RULE_COLUMNS}
            rows={ruleRows}
            caption="Threat detection rule catalogue"
          />
        ) : (
          <div className="my-5 rounded-xl border border-[#EAECEF] bg-[#F9FAFB] px-4 py-8 text-center text-sm text-[#6B7280] dark:border-[#1F2430] dark:bg-[#13161F] dark:text-[#9CA3AF]">
            No detection rules match the selected filter combination.
          </div>
        )}

        <SectionHeading as="h3" targetId="threat-detection-scan-limits" ownId className="mt-9">
          12.3 Scan limits (fixed, not configurable)
        </SectionHeading>

        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15.5px] leading-7 text-[#6B7280] marker:text-[#9CA3AF] dark:text-[#9CA3AF] dark:marker:text-slate-600">
          <li>1,000,000 normalised characters in total</li>
          <li>10,000 values/keys/containers visited</li>
          <li>32 levels of nesting</li>
        </ul>

        <p className="mt-3 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          If a request exceeds a limit, or contains a value the scanner cannot inspect, a{' '}
          <code className="docs-inline-code">SCAN_INCOMPLETE</code> finding of{' '}
          <code className="docs-inline-code">CRITICAL</code> severity is produced and every
          threshold denies it. Nothing is truncated and passed on.
        </p>

        <SectionHeading as="h3" targetId="threat-detection-behaviour" ownId className="mt-9">
          12.4 Behaviour details
        </SectionHeading>

        <ul className="mt-3 list-disc space-y-2 pl-5 text-[15.5px] leading-7 text-[#6B7280] marker:text-[#9CA3AF] dark:text-[#9CA3AF] dark:marker:text-slate-600">
          <li>Text is NFKC-normalised and invisible characters are removed before matching.</li>
          <li>
            Keys are visited in sorted order; one finding per rule; matching is deterministic and
            bounded.
          </li>
          <li>
            Evidence holds{' '}
            <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">
              no argument content
            </strong>
            : the rule, match count, first location, and offset and length. Locations use sanitised
            labels from the tool&apos;s schema, or sorted position (
            <code className="docs-inline-code">#n</code>) otherwise.
          </li>
        </ul>

        <SectionHeading as="h3" targetId="threat-detection-example" ownId className="mt-9">
          12.5 Example
        </SectionHeading>

        <CodeBlock code={DETECTION_EXAMPLE_PY} language="python" />

        <p className="text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          Observed behaviour with the default policy:
        </p>

        <DataTable
          columns={OBSERVED_COLUMNS}
          rows={observedRows}
          caption="Observed threat detection behaviour"
        />

        <SectionHeading as="h3" targetId="threat-detection-limitations" ownId className="mt-9">
          12.6 What detection does not do
        </SectionHeading>

        <Callout variant="danger" className="mt-4">
          <p>
            It does not prevent prompt injection or data leakage. It sees only tool-call arguments
            (not model context, retrieved documents or tool outputs). Rephrasing, other languages,
            encodings and split text evade it, and it can flag legitimate text. There is no
            Tool-Abuse detector and no anomaly detection.
          </p>
        </Callout>
      </section>

      {/* Section 13: Tuning the Policy */}
      <section
        id="tuning-the-policy"
        className="scroll-mt-24 border-t border-gray-200 py-10 dark:border-slate-800"
      >
        <SectionHeading as="h2" targetId="tuning-the-policy">
          13. Tuning the Policy
        </SectionHeading>

        <CodeBlock code={TUNING_POLICY_PY} language="python" />

        <DataTable
          columns={POLICY_FIELD_COLUMNS}
          rows={policyFields}
          caption="SecurityPolicy fields"
        />

        <p className="text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          Invalid values raise <code className="docs-inline-code">ConfigurationError</code>; there
          is no permissive fallback.
        </p>

        <SectionHeading as="h3" targetId="tuning-policy-decision-order" ownId className="mt-9">
          Decision order (first matching row wins)
        </SectionHeading>

        <ol className="mt-4 space-y-2.5">
          <li className="flex flex-wrap items-center gap-2 rounded-lg border border-[#EAECEF] bg-[#F9FAFB] px-4 py-2.5 text-[14.5px] text-[#374151] dark:border-[#1F2430] dark:bg-[#13161F] dark:text-[#E5E7EB]">
            <span className="font-mono text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
              1.
            </span>
            <span>Agent not authorized →</span>
            <StatusPill label="DENY" tone="deny" />
            <span className="text-[#6B7280] dark:text-[#9CA3AF]">/</span>
            <code className="docs-inline-code">UNAUTHORIZED_AGENT</code>
          </li>
          <li className="flex flex-wrap items-center gap-2 rounded-lg border border-[#EAECEF] bg-[#F9FAFB] px-4 py-2.5 text-[14.5px] text-[#374151] dark:border-[#1F2430] dark:bg-[#13161F] dark:text-[#E5E7EB]">
            <span className="font-mono text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
              2.
            </span>
            <span>No grant for the tool →</span>
            <StatusPill label="DENY" tone="deny" />
            <span className="text-[#6B7280] dark:text-[#9CA3AF]">/</span>
            <code className="docs-inline-code">UNAUTHORIZED_TOOL</code>
          </li>
          <li className="flex flex-wrap items-center gap-2 rounded-lg border border-[#EAECEF] bg-[#F9FAFB] px-4 py-2.5 text-[14.5px] text-[#374151] dark:border-[#1F2430] dark:bg-[#13161F] dark:text-[#E5E7EB]">
            <span className="font-mono text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
              3.
            </span>
            <span>A path argument outside the grant&apos;s prefixes →</span>
            <StatusPill label="DENY" tone="deny" />
            <span className="text-[#6B7280] dark:text-[#9CA3AF]">/</span>
            <code className="docs-inline-code">RESTRICTED_PATH</code>
          </li>
          <li className="flex flex-wrap items-center gap-2 rounded-lg border border-[#EAECEF] bg-[#F9FAFB] px-4 py-2.5 text-[14.5px] text-[#374151] dark:border-[#1F2430] dark:bg-[#13161F] dark:text-[#E5E7EB]">
            <span className="font-mono text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
              4.
            </span>
            <span>
              A finding with severity ≥ <code className="docs-inline-code">deny_at_severity</code> →
            </span>
            <StatusPill label="DENY" tone="deny" />
            <span className="text-[#6B7280] dark:text-[#9CA3AF]">
              with the code of the highest-severity finding (ties go to the alphabetically smallest
              code)
            </span>
          </li>
          <li className="flex flex-wrap items-center gap-2 rounded-lg border border-[#EAECEF] bg-[#F9FAFB] px-4 py-2.5 text-[14.5px] text-[#374151] dark:border-[#1F2430] dark:bg-[#13161F] dark:text-[#E5E7EB]">
            <span className="font-mono text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
              5.
            </span>
            <span>Rate limits (not yet evaluated)</span>
          </li>
          <li className="flex flex-wrap items-center gap-2 rounded-lg border border-[#EAECEF] bg-[#F9FAFB] px-4 py-2.5 text-[14.5px] text-[#374151] dark:border-[#1F2430] dark:bg-[#13161F] dark:text-[#E5E7EB]">
            <span className="font-mono text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
              6.
            </span>
            <span>Destructive tool with approval required →</span>
            <StatusPill label="REQUIRE_APPROVAL" tone="require_approval" />
            <span className="text-[#6B7280] dark:text-[#9CA3AF]">/</span>
            <code className="docs-inline-code">DESTRUCTIVE_TOOL</code>
          </li>
          <li className="flex flex-wrap items-center gap-2 rounded-lg border border-[#EAECEF] bg-[#F9FAFB] px-4 py-2.5 text-[14.5px] text-[#374151] dark:border-[#1F2430] dark:bg-[#13161F] dark:text-[#E5E7EB]">
            <span className="font-mono text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
              7.
            </span>
            <span>Otherwise →</span>
            <StatusPill label="ALLOW" tone="allow" />
            <span className="text-[#6B7280] dark:text-[#9CA3AF]">/</span>
            <code className="docs-inline-code">ALLOWED</code>
          </li>
        </ol>

        <p className="mt-4 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          Policy evaluation is pure: no I/O, clock, randomness or logging.
        </p>

        <SectionHeading as="h3" targetId="tuning-policy-client-config" ownId className="mt-9">
          Client configuration: <code className="docs-inline-code">SentinelConfig</code>
        </SectionHeading>

        <CodeBlock code={SENTINEL_CONFIG_PY} language="python" />

        <DataTable
          columns={POLICY_FIELD_COLUMNS}
          rows={configFields}
          caption="SentinelConfig fields"
        />

        <p className="text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          The config is frozen, strict and rejects unknown fields; invalid values raise{' '}
          <code className="docs-inline-code">ConfigurationError</code>.
        </p>
      </section>
    </>
  );
};
