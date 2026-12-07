import React from 'react';
import { Callout, CodeBlock, SectionHeading } from '../docs';

const AUDIT_EVENTS_PY = `events = client.audit_events(request_id=result.request_id, limit=100)
for e in events:
    print(e.seq, e.event_type, e.decision, e.reason, e.execution)`;

const CLOSE_CLIENT_PY = `client.close()   # idempotent`;

export const AuditAndOperationsSections: React.FC = () => {
  return (
    <>
      {/* Section 14: The Audit Log */}
      <section
        id="the-audit-log"
        className="scroll-mt-24 border-t border-gray-200 py-10 dark:border-slate-800"
      >
        <SectionHeading as="h2" targetId="the-audit-log">
          14. The Audit Log
        </SectionHeading>

        <p className="mt-4 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          Every request writes events to a local SQLite database.
        </p>

        <SectionHeading as="h3" targetId="audit-log-event-types" ownId className="mt-8">
          14.1 Event types
        </SectionHeading>

        <p className="mt-3 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          <code className="docs-inline-code">REQUEST_RECEIVED</code>,{' '}
          <code className="docs-inline-code">IDENTITY_RESOLVED</code>,{' '}
          <code className="docs-inline-code">FINDING</code>,{' '}
          <code className="docs-inline-code">DECISION</code>,{' '}
          <code className="docs-inline-code">EXECUTION_STARTED</code>,{' '}
          <code className="docs-inline-code">OUTPUT_FILTERED</code>,{' '}
          <code className="docs-inline-code">OUTPUT_WITHHELD</code>,{' '}
          <code className="docs-inline-code">REQUEST_COMPLETED</code>,{' '}
          <code className="docs-inline-code">ERROR</code>.
        </p>

        <SectionHeading as="h3" targetId="audit-log-reading-events" ownId className="mt-9">
          14.2 Reading events
        </SectionHeading>

        <CodeBlock code={AUDIT_EVENTS_PY} language="python" />

        <ul className="mt-3 list-disc space-y-2 pl-5 text-[15.5px] leading-7 text-[#6B7280] marker:text-[#9CA3AF] dark:text-[#9CA3AF] dark:marker:text-slate-600">
          <li>
            Returns at most <code className="docs-inline-code">limit</code> events (1–1,000), the{' '}
            <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">first</strong> in{' '}
            <code className="docs-inline-code">seq</code> order.
          </li>
          <li>
            <code className="docs-inline-code">request_id=None</code> returns events across
            requests.
          </li>
          <li>Read-only.</li>
        </ul>

        <SectionHeading as="h3" targetId="audit-event-fields" ownId className="mt-9">
          <code className="docs-inline-code">AuditEvent</code> fields
        </SectionHeading>

        <p className="mt-3 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          <code className="docs-inline-code">seq</code>,{' '}
          <code className="docs-inline-code">event_id</code>,{' '}
          <code className="docs-inline-code">request_id</code>,{' '}
          <code className="docs-inline-code">event_type</code>,{' '}
          <code className="docs-inline-code">occurred_at</code> (UTC),{' '}
          <code className="docs-inline-code">agent_id</code>,{' '}
          <code className="docs-inline-code">session_id</code>,{' '}
          <code className="docs-inline-code">tool</code>,{' '}
          <code className="docs-inline-code">decision</code>,{' '}
          <code className="docs-inline-code">reason</code>,{' '}
          <code className="docs-inline-code">policy_version</code>,{' '}
          <code className="docs-inline-code">action_digest</code>,{' '}
          <code className="docs-inline-code">execution</code>,{' '}
          <code className="docs-inline-code">detail</code>,{' '}
          <code className="docs-inline-code">schema_version</code>.{' '}
          <code className="docs-inline-code">detail</code> is stored JSON text, already masked and
          bounded when written.
        </p>

        <SectionHeading as="h3" targetId="audit-log-stored-data" ownId className="mt-9">
          14.3 What the audit stores about a request
        </SectionHeading>

        <p className="mt-3 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">Not stored:</strong>{' '}
          argument keys sent in the request, argument values, file paths,{' '}
          <code className="docs-inline-code">tool_call_id</code>.
        </p>

        <p className="mt-3 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">Stored:</strong>{' '}
          the request&apos;s structure (the schema&apos;s argument names, value types and sizes,
          path lengths and flags), the agent and session IDs you supply, decisions and outcomes.
          Each allowed request also stores an{' '}
          <code className="docs-inline-code">action_digest</code>, an unkeyed SHA-256 of the exact
          action including its request ID.
        </p>

        <Callout variant="warning" title="Consequences" className="my-6">
          <ul className="mt-1 list-disc space-y-1.5 pl-5">
            <li>
              Don&apos;t put secrets or personal data in{' '}
              <code className="docs-inline-code">agent_id</code> or{' '}
              <code className="docs-inline-code">session_id</code>.
            </li>
            <li>
              Anyone who can read the audit can test guesses about a request&apos;s arguments
              offline; low-entropy arguments (known paths, flags, small numbers, SSNs) can be
              recovered this way.
            </li>
          </ul>
        </Callout>

        <SectionHeading as="h3" targetId="audit-log-integrity" ownId className="mt-9">
          14.4 Integrity
        </SectionHeading>

        <p className="mt-3 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          A stored row with values Sentinel never writes raises{' '}
          <code className="docs-inline-code">AuditIntegrityError</code>. This detects{' '}
          <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">malformed</strong>{' '}
          rows only; it is{' '}
          <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">
            not tamper evidence
          </strong>
          . The log is append-only through Sentinel&apos;s API only; anyone with write access to
          the file can change it. Durability depends on{' '}
          <code className="docs-inline-code">fsync</code>; use one process per file.
        </p>

        <SectionHeading as="h3" targetId="audit-log-masking" ownId className="mt-9">
          14.5 Masking
        </SectionHeading>

        <p className="mt-3 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          Free-text <code className="docs-inline-code">detail</code> is masked (
          <code className="docs-inline-code">[MASKED]</code>) and truncated (1,024 characters, 100
          items, depth 8), using sensitive key names and value patterns. Masking is heuristic.
        </p>

        <SectionHeading as="h3" targetId="audit-log-older-databases" ownId className="mt-9">
          14.6 Older databases
        </SectionHeading>

        <p className="mt-3 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          Databases written by earlier versions may contain argument text. This version does not
          rewrite them. Retire them (with <code className="docs-inline-code">-wal</code> and{' '}
          <code className="docs-inline-code">-shm</code> files and any backups) under your own
          data-disposal policy. Storing the audit on an encrypted volume lets you erase it by
          destroying the key.
        </p>
      </section>

      {/* Section 15: Advanced Topics */}
      <section
        id="advanced-topics"
        className="scroll-mt-24 border-t border-gray-200 py-10 dark:border-slate-800"
      >
        <SectionHeading as="h2" targetId="advanced-topics">
          15. Advanced Topics
        </SectionHeading>

        <SectionHeading as="h3" targetId="advanced-topics-duplicate-call-guard" ownId className="mt-7">
          15.1 Duplicate-call guard
        </SectionHeading>

        <p className="mt-3 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          When a request carries a <code className="docs-inline-code">tool_call_id</code>, Sentinel
          claims <code className="docs-inline-code">(agent_id, session_id, tool_call_id)</code>{' '}
          and refuses a repeat with <code className="docs-inline-code">DUPLICATE_TOOL_CALL</code>.
          The entry is kept for <code className="docs-inline-code">guard_ttl_seconds</code>{' '}
          (counted from the terminal state); if{' '}
          <code className="docs-inline-code">guard_capacity</code> is reached the request is refused
          with <code className="docs-inline-code">GUARD_CAPACITY_EXHAUSTED</code>. A new{' '}
          <code className="docs-inline-code">tool_call_id</code> is a new request. Both guards are{' '}
          <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">
            process-local
          </strong>
          .
        </p>

        <SectionHeading as="h3" targetId="advanced-topics-single-use-decisions" ownId className="mt-9">
          15.2 Single-use decisions
        </SectionHeading>

        <p className="mt-3 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          An <code className="docs-inline-code">ALLOW</code> decision can be claimed once, keyed by
          the action digest (<code className="docs-inline-code">DECISION_ALREADY_USED</code>). If
          the decision is not bound to the exact request, execution is refused with{' '}
          <code className="docs-inline-code">ACTION_MISMATCH</code>.
        </p>

        <SectionHeading as="h3" targetId="advanced-topics-failure-semantics" ownId className="mt-9">
          15.3 Failure semantics
        </SectionHeading>

        <ul className="mt-3 list-disc space-y-2 pl-5 text-[15.5px] leading-7 text-[#6B7280] marker:text-[#9CA3AF] dark:text-[#9CA3AF] dark:marker:text-slate-600">
          <li>
            If a tool ran and a later step failed (filter, audit), the side effect is{' '}
            <strong className="font-semibold text-[#374151] dark:text-[#E5E7EB]">not undone</strong>{' '}
            and the result says so.
          </li>
          <li>
            Tool exceptions give{' '}
            <code className="docs-inline-code">error_code=&quot;TOOL_FAILED&quot;</code>; filter
            failures give <code className="docs-inline-code">OUTPUT_FILTER_FAILED</code>. Error
            messages carry codes only, never argument values, secrets or tool exception text.
          </li>
          <li>
            An unexpected internal error before execution gives{' '}
            <code className="docs-inline-code">decision=None</code>,{' '}
            <code className="docs-inline-code">INTERNAL_ERROR</code>.
          </li>
          <li>
            A <code className="docs-inline-code">BaseException</code> after the tool was entered
            gets one best-effort <code className="docs-inline-code">REQUEST_COMPLETED</code> (
            <code className="docs-inline-code">unknown</code>, or{' '}
            <code className="docs-inline-code">succeeded</code> if the tool had returned) and is
            re-raised unchanged.
          </li>
        </ul>

        <SectionHeading as="h3" targetId="advanced-topics-closing-client" ownId className="mt-9">
          15.4 Closing the client
        </SectionHeading>

        <CodeBlock code={CLOSE_CLIENT_PY} language="python" />

        <p className="text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          Afterwards <code className="docs-inline-code">evaluate_request</code> returns{' '}
          <code className="docs-inline-code">AUDIT_UNAVAILABLE</code> results (nothing runs) and{' '}
          <code className="docs-inline-code">audit_events</code> raises{' '}
          <code className="docs-inline-code">AuditUnavailableError</code>. Prefer the{' '}
          <code className="docs-inline-code">with</code> statement.
        </p>

        <SectionHeading as="h3" targetId="advanced-topics-in-memory-audit" ownId className="mt-9">
          15.5 In-memory audit
        </SectionHeading>

        <Callout variant="warning" className="mt-4">
          <p>
            <code className="docs-inline-code">audit_db_path=&quot;:memory:&quot;</code> works for
            experiments, but its audit is never durable and therefore{' '}
            <strong className="font-semibold">never complete</strong>, so output is{' '}
            <strong className="font-semibold">never released</strong>. In the detection example
            above, <code className="docs-inline-code">output_released</code> and{' '}
            <code className="docs-inline-code">audit_complete</code> were both{' '}
            <code className="docs-inline-code">False</code> for this reason.
          </p>
        </Callout>

        <SectionHeading as="h3" targetId="advanced-topics-async" ownId className="mt-9">
          15.6 Async
        </SectionHeading>

        <p className="mt-3 text-[15.5px] leading-7 text-[#6B7280] dark:text-[#9CA3AF]">
          There is no public async API. An internal async entry exists for future framework
          adapters and is not a stable interface. Tools may be registered with{' '}
          <code className="docs-inline-code">async_fn</code> for that purpose.
        </p>
      </section>
    </>
  );
};
