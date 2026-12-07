import React from 'react';
import { BookOpen, GitBranch, ShieldAlert, Zap } from 'lucide-react';
import {
  Accordion,
  AccordionItem,
  Callout,
  CodeBlock,
  DataTable,
  FeatureGrid,
  PipelineDiagram,
  SectionHeading,
  type DataTableColumn,
  type FeatureGridItem,
} from '../docs';

interface GettingStartedSectionsProps {
  onNavigate: (targetId: string) => void;
}

const INSTALL_BASH = `python3.11 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -e ".[dev]" -c constraints-dev.txt`;

const QUICKSTART_MINIMAL_PY = `from pydantic import BaseModel, ConfigDict

from sentinel import SecurityPolicy, SentinelClient, SentinelConfig, ToolGrant


class AddArgs(BaseModel):
    model_config = ConfigDict(extra="forbid")  # required: unknown keys are refused
    a: int
    b: int


def add(a: int, b: int) -> int:
    return a + b


config = SentinelConfig(audit_db_path="audit.db", require_credentials=False)
with SentinelClient(SecurityPolicy(version="v1"), config) as client:
    client.register_tool("add", arg_schema=AddArgs, destructive=False, sync_fn=add)
    client.register_agent("calculator_agent", grants=(ToolGrant(tool="add"),))
    result = client.evaluate_request(
        {
            "agent_id": "calculator_agent",
            "session_id": "s1",
            "tool": "add",
            "arguments": {"a": 2, "b": 3},
        }
    )
    print(result.decision, result.execution, result.output)  # allow succeeded 5
    print([e.event_type for e in client.audit_events(result.request_id)])`;

const QUICKSTART_OUTPUT = `allow: add decision=allow reason=ALLOWED execution=succeeded output=5
  audit: REQUEST_RECEIVED
  audit: IDENTITY_RESOLVED
  audit: DECISION decision=allow reason=ALLOWED
  audit: EXECUTION_STARTED
  audit: OUTPUT_FILTERED
  audit: REQUEST_COMPLETED decision=allow reason=ALLOWED execution=succeeded
traversal: read_file decision=deny reason=RESTRICTED_PATH execution=not_started output=None
  ...
ungranted: subtract decision=deny reason=UNAUTHORIZED_TOOL execution=not_started output=None
unknown agent: add decision=deny reason=UNAUTHORIZED_AGENT execution=not_started output=None
approval: delete_note decision=require_approval reason=DESTRUCTIVE_TOOL execution=not_started output=None
calls: add=1 subtract=0 read_file=0 delete_note=0`;

const QUICKSTART_FULL_PY = `client.register_tool("add", arg_schema=NumbersArgs, destructive=False, sync_fn=add)
client.register_tool("subtract", arg_schema=NumbersArgs, destructive=False, sync_fn=subtract)
client.register_tool(
    "read_file",
    arg_schema=PathArgs,
    destructive=False,
    path_args=("path",),
    sync_fn=read_file,
)
client.register_tool("delete_note", arg_schema=NoteArgs, destructive=True, sync_fn=delete_note)

client.register_agent(
    "calculator_agent",
    grants=(
        ToolGrant(tool="add"),
        ToolGrant(tool="read_file", allowed_path_prefixes=(str(workspace),)),
        ToolGrant(tool="delete_note"),
    ),
)`;

interface ScenarioRow {
  scenario: string;
  tool: React.ReactNode;
  decision: string;
  reason: React.ReactNode;
  execution: string;
  [key: string]: React.ReactNode;
}

const SCENARIO_COLUMNS: DataTableColumn<ScenarioRow>[] = [
  { key: 'scenario', header: 'Scenario' },
  { key: 'tool', header: 'Tool' },
  { key: 'decision', header: 'Decision' },
  { key: 'reason', header: 'Reason' },
  { key: 'execution', header: 'Execution' },
];

const SCENARIO_ROWS: ScenarioRow[] = [
  {
    scenario: 'allow',
    tool: <code className="docs-inline-code">add</code>,
    decision: 'allow',
    reason: <code className="docs-inline-code">ALLOWED</code>,
    execution: 'succeeded',
  },
  {
    scenario: 'traversal',
    tool: <code className="docs-inline-code">read_file</code>,
    decision: 'deny',
    reason: <code className="docs-inline-code">RESTRICTED_PATH</code>,
    execution: 'not_started',
  },
  {
    scenario: 'ungranted',
    tool: <code className="docs-inline-code">subtract</code>,
    decision: 'deny',
    reason: <code className="docs-inline-code">UNAUTHORIZED_TOOL</code>,
    execution: 'not_started',
  },
  {
    scenario: 'unknown agent',
    tool: <code className="docs-inline-code">add</code>,
    decision: 'deny',
    reason: <code className="docs-inline-code">UNAUTHORIZED_AGENT</code>,
    execution: 'not_started',
  },
  {
    scenario: 'approval',
    tool: <code className="docs-inline-code">delete_note</code>,
    decision: 'require_approval',
    reason: <code className="docs-inline-code">DESTRUCTIVE_TOOL</code>,
    execution: 'not_started',
  },
];

const INTRO_FEATURE_ITEMS: FeatureGridItem[] = [
  {
    title: 'Quickstart',
    description:
      'Install Sentinel, register strict Pydantic tool schemas, and mediate your first tool call in minutes.',
    targetId: 'quickstart',
    icon: <Zap className="h-4 w-4" />,
  },
  {
    title: 'Core Pipeline',
    description:
      'Follow every request from validation and identity grants through policy decisions and SQLite audit commits.',
    targetId: 'core-concepts',
    icon: <GitBranch className="h-4 w-4" />,
  },
  {
    title: 'Threat Detection',
    description:
      'Review heuristic, advisory rules for prompt injection, sensitive data patterns, and scan completeness limits.',
    targetId: 'threat-detection',
    icon: <ShieldAlert className="h-4 w-4" />,
  },
  {
    title: 'API Reference',
    description:
      'Inspect SentinelClient methods, SecurityPolicy, ToolGrant, PipelineResult, exceptions, and reason codes.',
    targetId: 'api-reference',
    icon: <BookOpen className="h-4 w-4" />,
  },
];

export const GettingStartedSections: React.FC<GettingStartedSectionsProps> = ({
  onNavigate,
}) => {
  return (
    <>
      {/* Document Header */}
      <header className="pb-8">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#EAECEF] bg-[#F9FAFB] px-3 py-1 text-xs font-medium text-[#374151] dark:border-[#1F2430] dark:bg-[#13161F] dark:text-[#E5E7EB]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB] dark:bg-[#3B82F6]" />
          <span>Version 0.1.0.dev0 (pre-release, milestone M1 plus threat detection)</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl dark:text-[#F9FAFB]">
          Sentinel: Developer Guide
        </h1>
        <p className="mt-2.5 text-lg italic text-[#6B7280] dark:text-[#9CA3AF]">
          Runtime security mediation for AI-agent tool calls
        </p>
      </header>

      {/* Section 1: Introduction */}
      <section
        id="introduction"
        className="scroll-mt-24 border-t border-gray-200 py-10 dark:border-slate-800"
      >
        <SectionHeading as="h2" targetId="introduction">
          1. Introduction
        </SectionHeading>

        <p className="mt-4 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          Sentinel is a runtime security library for AI agent systems. It sits between agents
          and the tools they invoke and decides, for each tool call, whether that call may
          execute. A call that Sentinel denies, or that requires approval,{' '}
          <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">
            never executes
          </strong>
          . Every step is recorded in a local audit log.
        </p>

        <Callout variant="warning" className="my-6">
          <p>
            <strong className="font-semibold">Pre-release status.</strong> Sentinel authorizes,
            executes and audits tool calls routed through{' '}
            <code className="docs-inline-code">SentinelClient</code>, with heuristic, advisory
            detection on tool-call arguments. Output filtering, rate limits and framework
            adapters (LangGraph, LangChain) are{' '}
            <strong className="font-semibold">not implemented yet</strong>. Do not rely on
            Sentinel as your only security control.
          </p>
        </Callout>

        <p className="text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">
            Why it matters.
          </strong>{' '}
          An agent that can call tools can read files, delete data or send messages. Sentinel
          gives you one deterministic checkpoint where identity, grants, path containment and
          approval rules are enforced, and where every decision is recorded.
        </p>

        <div id="intro-explore" className="mt-8 scroll-mt-24">
          <FeatureGrid items={INTRO_FEATURE_ITEMS} onNavigate={onNavigate} />
        </div>

        <div id="intro-pipeline" className="mt-8 scroll-mt-24">
          <PipelineDiagram />
        </div>
      </section>

      {/* Section 2: Requirements and Installation */}
      <section
        id="requirements-and-installation"
        className="scroll-mt-24 border-t border-gray-200 py-10 dark:border-slate-800"
      >
        <SectionHeading as="h2" targetId="requirements-and-installation">
          2. Requirements and Installation
        </SectionHeading>

        <ul className="mt-4 list-disc space-y-2 pl-5 text-[15.5px] leading-7 text-[#6B7280] marker:text-[#9CA3AF] dark:text-[#9CA3AF] dark:marker:text-slate-600">
          <li>
            Python <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">3.11 or newer</strong>.
          </li>
          <li>
            Runtime dependency:{' '}
            <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">Pydantic v2</strong>{' '}
            (<code className="docs-inline-code">pydantic&gt;=2.14,&lt;3</code>).
          </li>
          <li>CI tests Python 3.11, 3.12 and 3.13 on Linux and macOS.</li>
        </ul>

        <div id="install-environment" className="mt-6 scroll-mt-24">
          <p className="text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
            Create a virtual environment and install in editable mode with the development tools
            (pytest, Ruff, coverage.py):
          </p>

          <CodeBlock code={INSTALL_BASH} language="bash" />

          <p className="text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
            <code className="docs-inline-code">constraints-dev.txt</code> pins the exact versions
            used to verify the project.
          </p>
        </div>
      </section>

      {/* Section 3: Quickstart */}
      <section
        id="quickstart"
        className="scroll-mt-24 border-t border-gray-200 py-10 dark:border-slate-800"
      >
        <SectionHeading as="h2" targetId="quickstart">
          3. Quickstart
        </SectionHeading>

        <CodeBlock code={QUICKSTART_MINIMAL_PY} language="python" />

        <p className="mt-5 text-[15.5px] font-medium text-[#374151] dark:text-[#E5E7EB]">
          What happened:
        </p>

        <ol className="mt-3 list-decimal space-y-2 pl-5 text-[15.5px] leading-7 text-[#6B7280] marker:font-medium marker:text-[#374151] dark:text-[#9CA3AF] dark:marker:text-[#E5E7EB]">
          <li>
            A tool <code className="docs-inline-code">add</code> was registered with a strict
            argument schema.
          </li>
          <li>
            An agent was registered with a grant for <code className="docs-inline-code">add</code>.
          </li>
          <li>The request was validated, authorized, decided, executed and audited.</li>
          <li>
            The audit shows the events recorded:{' '}
            <code className="docs-inline-code">REQUEST_RECEIVED</code>,{' '}
            <code className="docs-inline-code">IDENTITY_RESOLVED</code>,{' '}
            <code className="docs-inline-code">DECISION</code>,{' '}
            <code className="docs-inline-code">EXECUTION_STARTED</code>,{' '}
            <code className="docs-inline-code">OUTPUT_FILTERED</code>,{' '}
            <code className="docs-inline-code">REQUEST_COMPLETED</code>.
          </li>
        </ol>

        <Callout variant="neutral" className="my-6">
          <p>
            <code className="docs-inline-code">require_credentials=False</code> identifies agents
            by ID alone and is for demos.{' '}
            <a
              href="#agent-credentials"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('agent-credentials');
              }}
              className="focus-ring rounded font-medium text-[#2563EB] underline decoration-[#2563EB]/40 underline-offset-2 hover:decoration-[#2563EB] dark:text-[#3B82F6] dark:decoration-[#3B82F6]/40"
            >
              See Section 11
            </a>
            .
          </p>
        </Callout>

        <SectionHeading as="h3" targetId="the-full-example" ownId className="mt-9">
          The full example
        </SectionHeading>

        <p className="mt-3 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          <code className="docs-inline-code">examples/quickstart.py</code> (run with{' '}
          <code className="docs-inline-code">python examples/quickstart.py</code>) shows five
          scenarios: an allowed call, a path traversal out of the granted workspace, an ungranted
          tool, an unknown agent, and a destructive tool that requires approval. Everything
          happens in a temporary directory that is removed at the end. Its output:
        </p>

        <CodeBlock code={QUICKSTART_OUTPUT} language="text" label="Output" />

        <p className="text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          Only the allowed call ran.
        </p>

        <p className="mt-4 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          The core of that example, registering four tools and one agent:
        </p>

        <CodeBlock code={QUICKSTART_FULL_PY} language="python" />

        <p className="text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          <code className="docs-inline-code">subtract</code> is registered but not granted, so it
          is denied.
        </p>

        <Accordion className="mt-6">
          <AccordionItem title="Quickstart scenario matrix (from examples/quickstart.py)">
            <p className="mb-3">
              Summary of the five calls observed in{' '}
              <code className="docs-inline-code">examples/quickstart.py</code>:
            </p>
            <DataTable
              columns={SCENARIO_COLUMNS}
              rows={SCENARIO_ROWS}
              caption="Quickstart scenario outcomes"
              className="my-0"
            />
          </AccordionItem>
        </Accordion>
      </section>
    </>
  );
};
