import React from 'react';
import {
  Callout,
  CodeBlock,
  DataTable,
  PipelineDiagram,
  SectionHeading,
  StatusPill,
  type DataTableColumn,
} from '../docs';

interface CoreArchitectureSectionsProps {
  onNavigate: (targetId: string) => void;
}

const AUDIT_EVENT_ORDER_TREE = `REQUEST_RECEIVED
  ├─ invalid ─► REQUEST_COMPLETED (decision None, INVALID_REQUEST)
  └─ IDENTITY_RESOLVED → FINDING×n → DECISION
        ├─ deny / require_approval ─► REQUEST_COMPLETED
        ├─ allow, claim refused ─► REQUEST_COMPLETED (decision None, <code>)
        └─ allow → EXECUTION_STARTED → [ERROR] → [OUTPUT_FILTERED |
           ERROR, OUTPUT_WITHHELD] → REQUEST_COMPLETED`;

const REGISTER_TOOL_SIG = `client.register_tool(
    name,
    *,
    arg_schema,          # required
    destructive,         # required, no default
    path_args=(),
    sync_fn=None,
    async_fn=None,
)`;

const SEARCH_ARGS_EXAMPLE = `from pydantic import BaseModel, ConfigDict

class SearchArgs(BaseModel):
    model_config = ConfigDict(extra="forbid")
    query: str
    limit: int = 10

client.register_tool("search", arg_schema=SearchArgs, destructive=False, sync_fn=search)`;

const REGISTER_AGENT_SIG = `client.register_agent(
    agent_id,
    *,
    credential=None,
    user_id=None,
    disabled=False,
    grants=(),
)`;

const EVALUATE_REQUEST_CALL = `result = client.evaluate_request(raw)`;

const HANDLING_RESULTS_PY = `result = client.evaluate_request(raw)
if result.output_released:
    use(result.output)
elif result.decision is Decision.REQUIRE_APPROVAL:
    queue_for_human(result.request_id)
else:
    log_refusal(result.reason, result.error_code)`;

interface ParamRow {
  parameter: React.ReactNode;
  description: React.ReactNode;
  [key: string]: React.ReactNode;
}

const PARAM_COLUMNS: DataTableColumn<ParamRow>[] = [
  { key: 'parameter', header: 'Parameter' },
  { key: 'description', header: 'Description' },
];

interface FieldRow {
  field: React.ReactNode;
  description: React.ReactNode;
  [key: string]: React.ReactNode;
}

const TOOL_GRANT_COLUMNS: DataTableColumn<FieldRow>[] = [
  { key: 'field', header: 'Field' },
  { key: 'description', header: 'Description' },
];

interface RequestKeyRow {
  keyName: React.ReactNode;
  required: string;
  notes: React.ReactNode;
  [key: string]: React.ReactNode;
}

const REQUEST_KEY_COLUMNS: DataTableColumn<RequestKeyRow>[] = [
  { key: 'keyName', header: 'Key' },
  { key: 'required', header: 'Required' },
  { key: 'notes', header: 'Notes' },
];

interface ResultFieldRow {
  field: React.ReactNode;
  meaning: React.ReactNode;
  [key: string]: React.ReactNode;
}

const RESULT_FIELD_COLUMNS: DataTableColumn<ResultFieldRow>[] = [
  { key: 'field', header: 'Field' },
  { key: 'meaning', header: 'Meaning' },
];

export const CoreArchitectureSections: React.FC<CoreArchitectureSectionsProps> = ({
  onNavigate,
}) => {
  const toolParams: ParamRow[] = [
    {
      parameter: <code className="docs-inline-code">name</code>,
      description: (
        <>
          Unique tool name and identity. Must match{' '}
          <code className="docs-inline-code">[A-Za-z0-9_-]{'{1,64}'}</code>. A registration can
          never be replaced or removed.
        </>
      ),
    },
    {
      parameter: <code className="docs-inline-code">arg_schema</code>,
      description: (
        <>
          Pydantic model class for the arguments.{' '}
          <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">
            Must forbid extra fields
          </strong>{' '}
          (<code className="docs-inline-code">ConfigDict(extra=&quot;forbid&quot;)</code>). At
          most 100 top-level fields and 100 accepted keys (field names and aliases). Only{' '}
          <code className="docs-inline-code">str</code> aliases,{' '}
          <code className="docs-inline-code">AliasPath</code> and{' '}
          <code className="docs-inline-code">AliasChoices</code> alias forms are allowed; no key
          may belong to two fields.
        </>
      ),
    },
    {
      parameter: <code className="docs-inline-code">destructive</code>,
      description: (
        <>
          Whether the tool is destructive. Must be stated explicitly as a{' '}
          <code className="docs-inline-code">bool</code>.
        </>
      ),
    },
    {
      parameter: <code className="docs-inline-code">path_args</code>,
      description: (
        <>
          Names of top-level <code className="docs-inline-code">str</code> fields that hold
          filesystem paths (
          <a
            href="#path-constrained-tools"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('path-constrained-tools');
            }}
            className="focus-ring rounded font-medium text-[#2563EB] underline decoration-[#2563EB]/40 underline-offset-2 hover:decoration-[#2563EB] dark:text-[#3B82F6] dark:decoration-[#3B82F6]/40"
          >
            Section 9
          </a>
          ).
        </>
      ),
    },
    {
      parameter: <code className="docs-inline-code">sync_fn</code>,
      description:
        'Plain synchronous callable. Coroutine, generator and async-generator functions are refused.',
    },
    {
      parameter: <code className="docs-inline-code">async_fn</code>,
      description: 'Coroutine function, used by future framework adapters.',
    },
  ];

  const agentParams: ParamRow[] = [
    {
      parameter: <code className="docs-inline-code">agent_id</code>,
      description:
        '1–128 characters, no control characters. Stored in the audit as given, so do not put secrets or personal data in it.',
    },
    {
      parameter: <code className="docs-inline-code">credential</code>,
      description: (
        <>
          A <code className="docs-inline-code">pydantic.SecretStr</code>. Stored only as a
          SHA-256 digest.
        </>
      ),
    },
    {
      parameter: <code className="docs-inline-code">user_id</code>,
      description: 'The user the agent acts for, if any.',
    },
    {
      parameter: <code className="docs-inline-code">disabled</code>,
      description: 'A disabled agent is never authorized.',
    },
    {
      parameter: <code className="docs-inline-code">grants</code>,
      description: (
        <>
          Iterable of <code className="docs-inline-code">ToolGrant</code>, each naming an already
          registered tool.
        </>
      ),
    },
  ];

  const toolGrantFields: FieldRow[] = [
    {
      field: <code className="docs-inline-code">tool</code>,
      description: 'Registered tool name.',
    },
    {
      field: <code className="docs-inline-code">allowed_path_prefixes</code>,
      description:
        'Tuple of absolute directory paths. Applies to path tools only. Empty means every path is denied.',
    },
    {
      field: <code className="docs-inline-code">rate_limit</code>,
      description: (
        <>
          Modelled but{' '}
          <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">not enforced</strong>
          ; a grant carrying one is refused.
        </>
      ),
    },
  ];

  const requestKeys: RequestKeyRow[] = [
    {
      keyName: <code className="docs-inline-code">agent_id</code>,
      required: 'yes',
      notes: 'From trusted application code.',
    },
    {
      keyName: <code className="docs-inline-code">session_id</code>,
      required: 'yes',
      notes: (
        <>
          Same rules as <code className="docs-inline-code">agent_id</code> (otherwise{' '}
          <code className="docs-inline-code">INVALID_REQUEST</code>).
        </>
      ),
    },
    {
      keyName: <code className="docs-inline-code">tool</code>,
      required: 'yes',
      notes: 'Must be a registered tool name.',
    },
    {
      keyName: <code className="docs-inline-code">arguments</code>,
      required: 'yes',
      notes: (
        <>
          A <code className="docs-inline-code">dict</code>; validated strictly against the
          tool&apos;s schema.
        </>
      ),
    },
    {
      keyName: <code className="docs-inline-code">auth_token</code>,
      required: 'no',
      notes: (
        <>
          <code className="docs-inline-code">str</code>; required for agents with credentials (
          <a
            href="#agent-credentials"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('agent-credentials');
            }}
            className="focus-ring rounded font-medium text-[#2563EB] underline decoration-[#2563EB]/40 underline-offset-2 hover:decoration-[#2563EB] dark:text-[#3B82F6] dark:decoration-[#3B82F6]/40"
          >
            Section 11
          </a>
          ).
        </>
      ),
    },
    {
      keyName: <code className="docs-inline-code">tool_call_id</code>,
      required: 'no',
      notes: (
        <>
          Adapter-supplied; used by the duplicate-call guard (
          <a
            href="#advanced-topics-duplicate-call-guard"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('advanced-topics-duplicate-call-guard');
            }}
            className="focus-ring rounded font-medium text-[#2563EB] underline decoration-[#2563EB]/40 underline-offset-2 hover:decoration-[#2563EB] dark:text-[#3B82F6] dark:decoration-[#3B82F6]/40"
          >
            Section 15.1
          </a>
          ).
        </>
      ),
    },
  ];

  const resultFields: ResultFieldRow[] = [
    {
      field: <code className="docs-inline-code">request_id</code>,
      meaning: (
        <>
          Identifier of this request, for{' '}
          <code className="docs-inline-code">audit_events</code>.
        </>
      ),
    },
    {
      field: <code className="docs-inline-code">decision</code>,
      meaning: (
        <>
          <code className="docs-inline-code">Decision.ALLOW</code>,{' '}
          <code className="docs-inline-code">DENY</code>,{' '}
          <code className="docs-inline-code">REQUIRE_APPROVAL</code>, or{' '}
          <code className="docs-inline-code">None</code> for operational refusals and internal
          errors.
        </>
      ),
    },
    {
      field: <code className="docs-inline-code">reason</code>,
      meaning: (
        <>
          Policy reason code (or the error code when{' '}
          <code className="docs-inline-code">decision</code> is{' '}
          <code className="docs-inline-code">None</code>).
        </>
      ),
    },
    {
      field: <code className="docs-inline-code">execution</code>,
      meaning: (
        <>
          <code className="docs-inline-code">Execution.NOT_STARTED</code>,{' '}
          <code className="docs-inline-code">SUCCEEDED</code>,{' '}
          <code className="docs-inline-code">FAILED</code> or{' '}
          <code className="docs-inline-code">UNKNOWN</code>.
        </>
      ),
    },
    {
      field: <code className="docs-inline-code">output_released</code>,
      meaning: 'Whether the output is returned to you.',
    },
    {
      field: <code className="docs-inline-code">output</code>,
      meaning: (
        <>
          The tool output, only when released (hidden from{' '}
          <code className="docs-inline-code">repr</code>).
        </>
      ),
    },
    {
      field: <code className="docs-inline-code">audit_complete</code>,
      meaning: 'Whether every required audit event was committed durably.',
    },
    {
      field: <code className="docs-inline-code">error_code</code>,
      meaning: (
        <>
          A stable code, or <code className="docs-inline-code">None</code>.
        </>
      ),
    },
  ];

  return (
    <>
      {/* Section 4: Core Concepts */}
      <section
        id="core-concepts"
        className="scroll-mt-24 border-t border-gray-200 py-10 dark:border-slate-800"
      >
        <SectionHeading as="h2" targetId="core-concepts">
          4. Core Concepts
        </SectionHeading>

        <SectionHeading as="h3" targetId="core-concepts-pipeline" ownId className="mt-7">
          4.1 The request pipeline
        </SectionHeading>

        <p className="mt-3 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          <code className="docs-inline-code">evaluate_request(raw)</code> runs every call through
          one pipeline:
        </p>

        <p className="mt-3 text-[15.5px] font-semibold leading-7 text-[#374151] dark:text-[#E5E7EB]">
          request validation → agent identity and grants → detection → deterministic policy decision
          → controlled execution → output filter
        </p>

        <PipelineDiagram />

        <p className="mt-4 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          Event order in the audit log:
        </p>

        <div className="my-4 overflow-x-auto rounded-xl border border-[#EAECEF] bg-[#F9FAFB] p-4 dark:border-[#1F2430] dark:bg-[#13161F]">
          <pre className="font-mono text-[13px] leading-[1.65] text-[#1F2937] dark:text-[#E5E7EB]">
            <code>{AUDIT_EVENT_ORDER_TREE}</code>
          </pre>
        </div>

        <SectionHeading as="h3" targetId="core-concepts-trust-model" ownId className="mt-9">
          4.2 Trust model
        </SectionHeading>

        <ul className="mt-3 list-disc space-y-2 pl-5 text-[15.5px] leading-7 text-[#6B7280] marker:text-[#9CA3AF] dark:text-[#9CA3AF] dark:marker:text-slate-600">
          <li>
            <code className="docs-inline-code">raw</code> is built by{' '}
            <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">
              trusted application code
            </strong>
            . <code className="docs-inline-code">agent_id</code> and{' '}
            <code className="docs-inline-code">session_id</code> come from your application; only{' '}
            <code className="docs-inline-code">tool</code> and{' '}
            <code className="docs-inline-code">arguments</code> come from the model.
          </li>
          <li>
            Identity keys inside <code className="docs-inline-code">arguments</code> (
            <code className="docs-inline-code">agent_id</code>,{' '}
            <code className="docs-inline-code">session_id</code>,{' '}
            <code className="docs-inline-code">auth_token</code>,{' '}
            <code className="docs-inline-code">request_id</code>,{' '}
            <code className="docs-inline-code">tool_call_id</code>) are{' '}
            <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">refused</strong>,
            not stripped.
          </li>
          <li>Sentinel does not defend against hostile Python objects passed in as the request.</li>
        </ul>

        <SectionHeading as="h3" targetId="core-concepts-default-deny" ownId className="mt-9">
          4.3 Default deny
        </SectionHeading>

        <p className="mt-3 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          An agent may use a tool only with an explicit{' '}
          <code className="docs-inline-code">ToolGrant</code>. A grant covers the whole registered
          tool; there are no sub-action or argument-level grants. A grant is necessary, never
          sufficient: every call is still validated and evaluated.
        </p>

        <SectionHeading as="h3" targetId="core-concepts-strict-validation" ownId className="mt-9">
          4.4 Strict validation
        </SectionHeading>

        <p className="mt-3 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          Arguments are validated once, against the tool&apos;s schema, with no type coercion.
          Path arguments are made absolute and canonical. The validated values (not a model dump)
          form the action; schema defaults for omitted fields are not added.
        </p>

        <SectionHeading as="h3" targetId="core-concepts-decision-binding" ownId className="mt-9">
          4.5 Decision binding and single use
        </SectionHeading>

        <p className="mt-3 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          The decision is bound to the exact validated call. It is used at most once. A framework{' '}
          <code className="docs-inline-code">tool_call_id</code> is executed at most once per agent
          and session within the guard&apos;s lifetime.
        </p>

        <SectionHeading as="h3" targetId="core-concepts-audit-before-action" ownId className="mt-9">
          4.6 Audit before action
        </SectionHeading>

        <p className="mt-3 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          Each audit event is committed before the next stage runs. The tool runs only after its{' '}
          <code className="docs-inline-code">EXECUTION_STARTED</code> event is committed. If the
          audit cannot be written before execution, the tool is not invoked.
        </p>

        <SectionHeading as="h3" targetId="core-concepts-decision-vs-outcome" ownId className="mt-9">
          4.7 Decision vs. outcome
        </SectionHeading>

        <p className="mt-3 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          The result separates what policy decided from what actually happened (
          <a
            href="#understanding-results"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('understanding-results');
            }}
            className="focus-ring rounded font-medium text-[#2563EB] underline decoration-[#2563EB]/40 underline-offset-2 hover:decoration-[#2563EB] dark:text-[#3B82F6] dark:decoration-[#3B82F6]/40"
          >
            Section 8
          </a>
          ). <code className="docs-inline-code">decision</code> holds only an actual policy
          decision; operational refusals and internal errors have{' '}
          <code className="docs-inline-code">decision=None</code>.
        </p>
      </section>

      {/* Section 5: Registering Tools */}
      <section
        id="registering-tools"
        className="scroll-mt-24 border-t border-gray-200 py-10 dark:border-slate-800"
      >
        <SectionHeading as="h2" targetId="registering-tools">
          5. Registering Tools
        </SectionHeading>

        <CodeBlock code={REGISTER_TOOL_SIG} language="python" />

        <DataTable columns={PARAM_COLUMNS} rows={toolParams} caption="register_tool parameters" />

        <p className="text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          Raises <code className="docs-inline-code">RegistrationError</code> for invalid or
          duplicate registrations, and <code className="docs-inline-code">ConfigurationError</code>{' '}
          when registering a path tool on Windows. Nothing registered is called during
          registration.
        </p>

        <p className="mt-6 text-[15.5px] font-semibold text-[#374151] dark:text-[#E5E7EB]">
          Example, a closed schema:
        </p>

        <CodeBlock code={SEARCH_ARGS_EXAMPLE} language="python" />
      </section>

      {/* Section 6: Registering Agents and Grants */}
      <section
        id="registering-agents-and-grants"
        className="scroll-mt-24 border-t border-gray-200 py-10 dark:border-slate-800"
      >
        <SectionHeading as="h2" targetId="registering-agents-and-grants">
          6. Registering Agents and Grants
        </SectionHeading>

        <p className="mt-4 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          Register tools first, then agents.
        </p>

        <CodeBlock code={REGISTER_AGENT_SIG} language="python" />

        <DataTable
          columns={PARAM_COLUMNS}
          rows={agentParams}
          caption="register_agent parameters"
        />

        <p className="text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          Registration is setup-time only: agents cannot be replaced, removed or re-enabled. Raises{' '}
          <code className="docs-inline-code">RegistrationError</code> (invalid or duplicate) or{' '}
          <code className="docs-inline-code">ConfigurationError</code> (invalid path prefixes, or a
          grant with a rate limit).
        </p>

        <SectionHeading as="h3" targetId="tool-grant" ownId className="mt-9">
          <code className="docs-inline-code">ToolGrant</code>
        </SectionHeading>

        <DataTable
          columns={TOOL_GRANT_COLUMNS}
          rows={toolGrantFields}
          caption="ToolGrant fields"
        />

        <p className="text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          An agent has at most one grant per tool. Prefixes on a tool without{' '}
          <code className="docs-inline-code">path_args</code> are refused.
        </p>
      </section>

      {/* Section 7: Evaluating Requests */}
      <section
        id="evaluating-requests"
        className="scroll-mt-24 border-t border-gray-200 py-10 dark:border-slate-800"
      >
        <SectionHeading as="h2" targetId="evaluating-requests">
          7. Evaluating Requests
        </SectionHeading>

        <CodeBlock code={EVALUATE_REQUEST_CALL} language="python" />

        <p className="text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          <code className="docs-inline-code">raw</code> must be a mapping with exactly these keys:
        </p>

        <DataTable
          columns={REQUEST_KEY_COLUMNS}
          rows={requestKeys}
          caption="evaluate_request raw mapping keys"
        />

        <p className="text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          Unknown keys are refused. <code className="docs-inline-code">evaluate_request</code>{' '}
          <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">
            returns for every request outcome
          </strong>{' '}
          (denial, approval required, refusals, tool failures, filter failures, audit failures). It
          raises only <code className="docs-inline-code">TypeError</code> if{' '}
          <code className="docs-inline-code">raw</code> is not a mapping.
        </p>

        <p className="mt-6 text-[15.5px] font-semibold text-[#374151] dark:text-[#E5E7EB]">
          Handling results:
        </p>

        <CodeBlock code={HANDLING_RESULTS_PY} language="python" />
      </section>

      {/* Section 8: Understanding Results */}
      <section
        id="understanding-results"
        className="scroll-mt-24 border-t border-gray-200 py-10 dark:border-slate-800"
      >
        <SectionHeading as="h2" targetId="understanding-results">
          8. Understanding Results
        </SectionHeading>

        <p className="mt-4 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          <code className="docs-inline-code">PipelineResult</code> is frozen and strict.
        </p>

        <DataTable
          columns={RESULT_FIELD_COLUMNS}
          rows={resultFields}
          caption="PipelineResult fields"
        />

        <Callout variant="neutral" title="Invariants (enforced by the model)" className="my-6">
          <ul className="mt-1 list-disc space-y-1.5 pl-5">
            <li>Only an allowed action can have started.</li>
            <li>
              Output is released only if execution succeeded{' '}
              <strong className="font-semibold">and</strong> the audit is complete.
            </li>
            <li>
              <code className="docs-inline-code">decision=None</code> requires{' '}
              <code className="docs-inline-code">error_code</code> to be a refusal or error code,
              and <code className="docs-inline-code">reason == error_code</code>.
            </li>
          </ul>
        </Callout>

        <div className="mt-6 rounded-xl border border-[#EAECEF] bg-[#F9FAFB] p-5 dark:border-[#1F2430] dark:bg-[#13161F]">
          <p className="text-[13px] font-semibold uppercase tracking-wider text-[#374151] dark:text-[#E5E7EB]">
            Enums
          </p>
          <ul className="mt-3 space-y-3 text-[14.5px] text-[#6B7280] dark:text-[#9CA3AF]">
            <li className="flex flex-wrap items-center gap-2">
              <code className="docs-inline-code">Decision</code>:
              <StatusPill label='ALLOW="allow"' tone="allow" />
              <StatusPill label='DENY="deny"' tone="deny" />
              <StatusPill label='REQUIRE_APPROVAL="require_approval"' tone="require_approval" />
            </li>
            <li className="flex flex-wrap items-center gap-2">
              <code className="docs-inline-code">Execution</code>:
              <code className="docs-inline-code">NOT_STARTED</code>,{' '}
              <code className="docs-inline-code">SUCCEEDED</code>,{' '}
              <code className="docs-inline-code">FAILED</code>,{' '}
              <code className="docs-inline-code">UNKNOWN</code>
            </li>
            <li className="flex flex-wrap items-center gap-2">
              <code className="docs-inline-code">Severity</code> (ordered):
              <StatusPill label="LOW=1" tone="low" />
              <span aria-hidden="true" className="text-xs">&lt;</span>
              <StatusPill label="MEDIUM=2" tone="medium" />
              <span aria-hidden="true" className="text-xs">&lt;</span>
              <StatusPill label="HIGH=3" tone="high" />
              <span aria-hidden="true" className="text-xs">&lt;</span>
              <StatusPill label="CRITICAL=4" tone="critical" />
            </li>
          </ul>
        </div>
      </section>
    </>
  );
};
