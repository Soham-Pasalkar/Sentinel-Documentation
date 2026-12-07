import {
  API_CLIENT_METHODS,
  API_EXCEPTIONS,
  REASON_AND_ERROR_CODES,
  THREAT_RULES,
} from './sentinelData';

export type SearchCategory = 'Section' | 'Rule' | 'API' | 'Error Code';

export interface SearchEntry {
  id: string;
  category: SearchCategory;
  title: string;
  sectionLabel: string;
  targetId: string;
  body: string;
  keywords?: string;
}

export interface SearchResult {
  entry: SearchEntry;
  score: number;
  snippet: string;
}

const SECTION_ENTRIES: SearchEntry[] = [
  {
    id: 'sec-1',
    category: 'Section',
    title: '1. Introduction',
    sectionLabel: 'Getting Started',
    targetId: 'introduction',
    body: 'Sentinel is a runtime security library for AI agent systems. A call that Sentinel denies, or that requires approval, never executes. Pre-release status: output filtering, rate limits and framework adapters (LangGraph, LangChain) are not implemented yet. Why it matters: one deterministic checkpoint for identity, grants, path containment and approval rules.',
    keywords: 'overview pre-release langgraph langchain quickstart',
  },
  {
    id: 'sec-2',
    category: 'Section',
    title: '2. Requirements and Installation',
    sectionLabel: 'Getting Started',
    targetId: 'requirements-and-installation',
    body: 'Python 3.11 or newer. Runtime dependency: Pydantic v2 (pydantic>=2.14,<3). CI tests Python 3.11, 3.12 and 3.13 on Linux and macOS. Virtual environment venv pip install -e .[dev] -c constraints-dev.txt pytest ruff coverage.py.',
    keywords: 'install pip venv python 3.11 pydantic constraints-dev.txt',
  },
  {
    id: 'sec-3',
    category: 'Section',
    title: '3. Quickstart',
    sectionLabel: 'Getting Started',
    targetId: 'quickstart',
    body: 'Register tool AddArgs with ConfigDict(extra="forbid"), register_agent with ToolGrant, evaluate_request, audit_events. require_credentials=False is for demos. examples/quickstart.py runs five scenarios: allowed call, path traversal, ungranted subtract, unknown agent, destructive delete_note requiring approval.',
    keywords: 'examples/quickstart.py AddArgs calculator_agent REQUEST_RECEIVED',
  },
  {
    id: 'sec-4',
    category: 'Section',
    title: '4. Core Concepts',
    sectionLabel: 'Core Architecture',
    targetId: 'core-concepts',
    body: 'Request pipeline, trust model, default deny, strict validation, decision binding and single use, audit before action, and decision vs. outcome.',
  },
  {
    id: 'sec-4-1',
    category: 'Section',
    title: '4.1 The request pipeline',
    sectionLabel: '4. Core Concepts',
    targetId: 'core-concepts-pipeline',
    body: 'evaluate_request(raw) runs every call through request validation, agent identity and grants, detection, deterministic policy decision, controlled execution, and output filter. Event order: REQUEST_RECEIVED, IDENTITY_RESOLVED, FINDING, DECISION, EXECUTION_STARTED, OUTPUT_FILTERED, OUTPUT_WITHHELD, REQUEST_COMPLETED.',
  },
  {
    id: 'sec-4-2',
    category: 'Section',
    title: '4.2 Trust model',
    sectionLabel: '4. Core Concepts',
    targetId: 'core-concepts-trust-model',
    body: 'raw is built by trusted application code. agent_id and session_id come from your application; only tool and arguments come from the model. Identity keys inside arguments (agent_id, session_id, auth_token, request_id, tool_call_id) are refused, not stripped.',
  },
  {
    id: 'sec-4-3',
    category: 'Section',
    title: '4.3 Default deny',
    sectionLabel: '4. Core Concepts',
    targetId: 'core-concepts-default-deny',
    body: 'An agent may use a tool only with an explicit ToolGrant. A grant covers the whole registered tool; no sub-action or argument-level grants. Necessary, never sufficient.',
  },
  {
    id: 'sec-4-4',
    category: 'Section',
    title: '4.4 Strict validation',
    sectionLabel: '4. Core Concepts',
    targetId: 'core-concepts-strict-validation',
    body: 'Arguments are validated once against the schema with no type coercion. Path arguments are made absolute and canonical. Validated values form the action; schema defaults for omitted fields are not added.',
  },
  {
    id: 'sec-4-5',
    category: 'Section',
    title: '4.5 Decision binding and single use',
    sectionLabel: '4. Core Concepts',
    targetId: 'core-concepts-decision-binding',
    body: 'The decision is bound to the exact validated call and used at most once. A framework tool_call_id is executed at most once per agent and session within the guard lifetime.',
  },
  {
    id: 'sec-4-6',
    category: 'Section',
    title: '4.6 Audit before action',
    sectionLabel: '4. Core Concepts',
    targetId: 'core-concepts-audit-before-action',
    body: 'Each audit event is committed before the next stage runs. The tool runs only after EXECUTION_STARTED is committed. If audit cannot be written before execution, the tool is not invoked.',
  },
  {
    id: 'sec-4-7',
    category: 'Section',
    title: '4.7 Decision vs. outcome',
    sectionLabel: '4. Core Concepts',
    targetId: 'core-concepts-decision-vs-outcome',
    body: 'Separates what policy decided from what actually happened. decision holds only an actual policy decision; operational refusals and internal errors have decision=None.',
  },
  {
    id: 'sec-5',
    category: 'Section',
    title: '5. Registering Tools',
    sectionLabel: 'Core Architecture',
    targetId: 'registering-tools',
    body: 'client.register_tool(name, *, arg_schema, destructive, path_args=(), sync_fn=None, async_fn=None). Name matches [A-Za-z0-9_-]{1,64}. arg_schema must forbid extra fields ConfigDict(extra="forbid"), max 100 fields and 100 keys, AliasPath, AliasChoices. Raises RegistrationError or ConfigurationError.',
    keywords: 'SearchArgs AliasPath AliasChoices sync_fn async_fn extra=forbid',
  },
  {
    id: 'sec-6',
    category: 'Section',
    title: '6. Registering Agents and Grants',
    sectionLabel: 'Core Architecture',
    targetId: 'registering-agents-and-grants',
    body: 'Register tools first, then agents. client.register_agent(agent_id, *, credential=None, user_id=None, disabled=False, grants=()). agent_id 1-128 characters, no control characters. credential is pydantic.SecretStr stored as SHA-256 digest. Setup-time only.',
    keywords: 'ToolGrant allowed_path_prefixes rate_limit user_id disabled',
  },
  {
    id: 'sec-6-grant',
    category: 'Section',
    title: 'ToolGrant',
    sectionLabel: '6. Registering Agents & Grants',
    targetId: 'tool-grant',
    body: 'ToolGrant fields: tool, allowed_path_prefixes (tuple of absolute directory paths; empty denies all), rate_limit (modelled but not enforced; grants carrying one are refused). At most one grant per tool.',
  },
  {
    id: 'sec-7',
    category: 'Section',
    title: '7. Evaluating Requests',
    sectionLabel: 'Core Architecture',
    targetId: 'evaluating-requests',
    body: 'result = client.evaluate_request(raw). Required keys: agent_id, session_id, tool, arguments. Optional keys: auth_token, tool_call_id. Unknown keys refused. Returns for every request outcome; raises only TypeError if raw is not a mapping.',
  },
  {
    id: 'sec-8',
    category: 'Section',
    title: '8. Understanding Results',
    sectionLabel: 'Core Architecture',
    targetId: 'understanding-results',
    body: 'PipelineResult is frozen and strict. Fields: request_id, decision, reason, execution, output_released, output, audit_complete, error_code. Invariants: only allowed action starts; output released only if succeeded and audit complete. Enums: Decision, Execution, Severity.',
  },
  {
    id: 'sec-9',
    category: 'Section',
    title: '9. Path-Constrained Tools',
    sectionLabel: 'Security Controls',
    targetId: 'path-constrained-tools',
    body: 'path_args names top-level str fields. Paths must be absolute (relative and ~ refused with INVALID_REQUEST). Canonicalised with os.path.realpath(strict=False). Containment checked on whole path components. Proxy re-resolves before invocation. Linux and macOS only; Windows raises ConfigurationError. Not a sandbox.',
    keywords: 'realpath symlink traversal RESTRICTED_PATH Windows ConfigurationError',
  },
  {
    id: 'sec-10',
    category: 'Section',
    title: '10. Destructive Tools and Approval',
    sectionLabel: 'Security Controls',
    targetId: 'destructive-tools-and-approval',
    body: 'destructive=True with require_approval_for_destructive=True returns decision=REQUIRE_APPROVAL, reason="DESTRUCTIVE_TOOL", execution=NOT_STARTED. Approval-required calls are never executed in this version; no approval workflow yet.',
  },
  {
    id: 'sec-11',
    category: 'Section',
    title: '11. Agent Credentials',
    sectionLabel: 'Security Controls',
    targetId: 'agent-credentials',
    body: 'SentinelConfig.require_credentials defaults to True. Credentials are SecretStr stored as SHA-256 digests and verified with hmac.compare_digest. Plain SHA-256 suits high-entropy tokens such as API keys, not passwords. Unauthenticated agents yield DENY UNAUTHORIZED_AGENT.',
  },
  {
    id: 'sec-12',
    category: 'Section',
    title: '12. Threat Detection',
    sectionLabel: 'Security Controls',
    targetId: 'threat-detection',
    body: 'Detector scans every str key and value in validated arguments. Heuristic and advisory: findings are signals, never decisions. Policy denies when severity reaches deny_at_severity (default HIGH).',
  },
  {
    id: 'sec-12-1',
    category: 'Section',
    title: '12.1 Public finding codes',
    sectionLabel: '12. Threat Detection',
    targetId: 'threat-detection-public-codes',
    body: 'PROMPT_INJECTION, SENSITIVE_DATA, SCAN_INCOMPLETE. Specific rule matched is recorded only in audit evidence.',
  },
  {
    id: 'sec-12-3',
    category: 'Section',
    title: '12.3 Scan limits (fixed, not configurable)',
    sectionLabel: '12. Threat Detection',
    targetId: 'threat-detection-scan-limits',
    body: '1,000,000 normalised characters in total, 10,000 values/keys/containers visited, 32 levels of nesting. Exceeding limits produces SCAN_INCOMPLETE CRITICAL finding and every threshold denies it.',
  },
  {
    id: 'sec-12-4',
    category: 'Section',
    title: '12.4 Behaviour details',
    sectionLabel: '12. Threat Detection',
    targetId: 'threat-detection-behaviour',
    body: 'NFKC-normalised and invisible characters removed. Keys visited in sorted order; one finding per rule. Evidence holds no argument content: rule, match count, first location, offset and length.',
  },
  {
    id: 'sec-12-6',
    category: 'Section',
    title: '12.6 What detection does not do',
    sectionLabel: '12. Threat Detection',
    targetId: 'threat-detection-limitations',
    body: 'Does not prevent prompt injection or data leakage. Sees only tool-call arguments. Rephrasing, other languages, encodings and split text evade it. No Tool-Abuse detector or anomaly detection.',
  },
  {
    id: 'sec-13',
    category: 'Section',
    title: '13. Tuning the Policy',
    sectionLabel: 'Security Controls',
    targetId: 'tuning-the-policy',
    body: 'SecurityPolicy(version, deny_at_severity=Severity.HIGH, require_approval_for_destructive=True). Decision order (1-7): agent, grant, path, finding severity, rate limits, destructive approval, allow. Policy evaluation is pure.',
    keywords: 'SentinelConfig audit_db_path guard_ttl_seconds guard_capacity',
  },
  {
    id: 'sec-13-order',
    category: 'Section',
    title: 'Decision order (first matching row wins)',
    sectionLabel: '13. Tuning the Policy',
    targetId: 'tuning-policy-decision-order',
    body: '1. UNAUTHORIZED_AGENT, 2. UNAUTHORIZED_TOOL, 3. RESTRICTED_PATH, 4. finding >= deny_at_severity, 5. Rate limits (not yet evaluated), 6. DESTRUCTIVE_TOOL / REQUIRE_APPROVAL, 7. ALLOW / ALLOWED.',
  },
  {
    id: 'sec-13-config',
    category: 'Section',
    title: 'Client configuration: SentinelConfig',
    sectionLabel: '13. Tuning the Policy',
    targetId: 'tuning-policy-client-config',
    body: 'SentinelConfig(audit_db_path="sentinel_audit.db", require_credentials=True, guard_ttl_seconds=300, guard_capacity=10_000). Frozen, strict, rejects unknown fields; invalid values raise ConfigurationError.',
  },
  {
    id: 'sec-14',
    category: 'Section',
    title: '14. The Audit Log',
    sectionLabel: 'Audit & Operations',
    targetId: 'the-audit-log',
    body: 'Every request writes events to a local SQLite database. Event types, audit_events, AuditEvent fields, stored vs non-stored fields, integrity, masking, older databases.',
  },
  {
    id: 'sec-14-1',
    category: 'Section',
    title: '14.1 Event types',
    sectionLabel: '14. The Audit Log',
    targetId: 'audit-log-event-types',
    body: 'REQUEST_RECEIVED, IDENTITY_RESOLVED, FINDING, DECISION, EXECUTION_STARTED, OUTPUT_FILTERED, OUTPUT_WITHHELD, REQUEST_COMPLETED, ERROR.',
  },
  {
    id: 'sec-14-2',
    category: 'Section',
    title: '14.2 Reading events & AuditEvent fields',
    sectionLabel: '14. The Audit Log',
    targetId: 'audit-log-reading-events',
    body: 'client.audit_events(request_id=..., limit=100) returns up to 1000 events in seq order. AuditEvent fields: seq, event_id, request_id, event_type, occurred_at, agent_id, session_id, tool, decision, reason, policy_version, action_digest, execution, detail, schema_version.',
  },
  {
    id: 'sec-14-3',
    category: 'Section',
    title: '14.3 What the audit stores about a request',
    sectionLabel: '14. The Audit Log',
    targetId: 'audit-log-stored-data',
    body: 'Not stored: argument keys sent, argument values, file paths, tool_call_id. Stored: schema structure, agent_id, session_id, decisions, outcomes, action_digest (unkeyed SHA-256). Offline guessing warning for low-entropy arguments.',
  },
  {
    id: 'sec-14-4',
    category: 'Section',
    title: '14.4 Integrity',
    sectionLabel: '14. The Audit Log',
    targetId: 'audit-log-integrity',
    body: 'Malformed stored row raises AuditIntegrityError. Detects malformed rows only, not tamper evidence. Durability depends on fsync; use one process per file.',
  },
  {
    id: 'sec-14-5',
    category: 'Section',
    title: '14.5 Masking',
    sectionLabel: '14. The Audit Log',
    targetId: 'audit-log-masking',
    body: 'Free-text detail is masked ([MASKED]) and truncated (1,024 characters, 100 items, depth 8) using sensitive key names and value patterns. Heuristic.',
  },
  {
    id: 'sec-14-6',
    category: 'Section',
    title: '14.6 Older databases',
    sectionLabel: '14. The Audit Log',
    targetId: 'audit-log-older-databases',
    body: 'Databases written by earlier versions may contain argument text. Retire them with -wal and -shm files under data-disposal policy or store on an encrypted volume.',
  },
  {
    id: 'sec-15',
    category: 'Section',
    title: '15. Advanced Topics',
    sectionLabel: 'Audit & Operations',
    targetId: 'advanced-topics',
    body: 'Duplicate-call guard, single-use decisions, failure semantics, closing the client, in-memory audit, async entry.',
  },
  {
    id: 'sec-15-1',
    category: 'Section',
    title: '15.1 Duplicate-call guard',
    sectionLabel: '15. Advanced Topics',
    targetId: 'advanced-topics-duplicate-call-guard',
    body: 'Claims (agent_id, session_id, tool_call_id) for guard_ttl_seconds and refuses repeats with DUPLICATE_TOOL_CALL or GUARD_CAPACITY_EXHAUSTED. Process-local.',
  },
  {
    id: 'sec-15-2',
    category: 'Section',
    title: '15.2 Single-use decisions',
    sectionLabel: '15. Advanced Topics',
    targetId: 'advanced-topics-single-use-decisions',
    body: 'ALLOW decision can be claimed once keyed by action digest (DECISION_ALREADY_USED) or refused with ACTION_MISMATCH.',
  },
  {
    id: 'sec-15-3',
    category: 'Section',
    title: '15.3 Failure semantics',
    sectionLabel: '15. Advanced Topics',
    targetId: 'advanced-topics-failure-semantics',
    body: 'Side effects are not undone on post-execution failure. TOOL_FAILED, OUTPUT_FILTER_FAILED, INTERNAL_ERROR, and BaseException handling with REQUEST_COMPLETED.',
  },
  {
    id: 'sec-15-4',
    category: 'Section',
    title: '15.4 Closing the client',
    sectionLabel: '15. Advanced Topics',
    targetId: 'advanced-topics-closing-client',
    body: 'client.close() is idempotent. Afterwards evaluate_request returns AUDIT_UNAVAILABLE and audit_events raises AuditUnavailableError. Prefer the with statement.',
  },
  {
    id: 'sec-15-5',
    category: 'Section',
    title: '15.5 In-memory audit',
    sectionLabel: '15. Advanced Topics',
    targetId: 'advanced-topics-in-memory-audit',
    body: 'audit_db_path=":memory:" works for experiments, but audit is never durable and never complete, so output is never released (output_released and audit_complete are False).',
  },
  {
    id: 'sec-15-6',
    category: 'Section',
    title: '15.6 Async',
    sectionLabel: '15. Advanced Topics',
    targetId: 'advanced-topics-async',
    body: 'No public async API. Internal async entry exists for future framework adapters. Tools may be registered with async_fn.',
  },
  {
    id: 'sec-16',
    category: 'Section',
    title: '16. API Reference',
    sectionLabel: 'Reference',
    targetId: 'api-reference',
    body: 'Everything in sentinel.__all__ is public: AuditEvent, AuditUnavailableError, ConfigurationError, Decision, Execution, InvalidRequestError, PipelineResult, RegistrationError, SecurityPolicy, SentinelClient, SentinelConfig, SentinelError, Severity, ToolGrant, __version__.',
  },
  {
    id: 'sec-17',
    category: 'Section',
    title: '17. Reason and Error Codes',
    sectionLabel: 'Reference',
    targetId: 'reason-and-error-codes',
    body: 'Interactive reference of all policy reason codes, operational refusal codes, error codes, and deferred codes CAPABILITY_EXCEEDED and RATE_LIMIT_EXCEEDED.',
  },
  {
    id: 'sec-18',
    category: 'Section',
    title: '18. Known Limitations',
    sectionLabel: 'Reference',
    targetId: 'known-limitations',
    body: '10 known limitations: in-process only, heuristic advisory detection with no request-size limit yet, trusted granted tools, paths authorized not isolated, non-tamper-proof audit log, process-local guards, pass-through output filtering, unimplemented rate limits and framework adapters, no public async API.',
  },
  {
    id: 'sec-19',
    category: 'Section',
    title: '19. Development, Testing and CI',
    sectionLabel: 'Reference',
    targetId: 'development-testing-and-ci',
    body: 'pytest, coverage run -m pytest, check_coverage.py, ruff check ., ruff format --check ., python examples/quickstart.py. GitHub Actions CI (.github/workflows/ci.yml) enforces 90% branch coverage on policy.py, proxy.py, pipeline.py, paths.py, audit.py, store.py and 85% overall. Ruff S and D rules.',
  },
  {
    id: 'sec-20',
    category: 'Section',
    title: '20. Project Status, Naming and License',
    sectionLabel: 'Reference',
    targetId: 'project-status-naming-and-license',
    body: 'Component implementation matrix (implemented vs not implemented), docs/aidlc/01-inception/ decision_record.md and threat_model.md, provisional distribution name sentinel-ai and import sentinel (Private :: Do Not Upload), license not chosen yet.',
  },
];

const RULE_ENTRIES: SearchEntry[] = THREAT_RULES.map((r) => ({
  id: `rule-${r.rule}`,
  category: 'Rule',
  title: `${r.rule} — ${r.code}`,
  sectionLabel: `12.2 Rule catalogue · ${r.severity}`,
  targetId: 'threat-detection-rule-catalogue',
  body: `${r.rule} (${r.code}, ${r.severity}): ${r.detects}`,
  keywords: `${r.rule} ${r.code} ${r.severity} threat detection`,
}));

const API_METHOD_ENTRIES: SearchEntry[] = API_CLIENT_METHODS.map((m) => ({
  id: `api-method-${m.method}`,
  category: 'API',
  title: `SentinelClient.${m.method}`,
  sectionLabel: '16. API Reference · Method',
  targetId: 'api-reference-sentinel-client',
  body: `${m.method}${m.signature} → ${m.returnsOrRaises}`,
  keywords: `SentinelClient ${m.method}`,
}));

const API_SYMBOL_ENTRIES: SearchEntry[] = [
  {
    id: 'api-class-sentinel-client',
    category: 'API',
    title: 'SentinelClient(policy, config=None)',
    sectionLabel: '16. API Reference · Class',
    targetId: 'api-reference-sentinel-client',
    body: 'Opens the audit store on construction. Raises ConfigurationError for an invalid policy, configuration or audit store.',
  },
  {
    id: 'api-class-security-policy',
    category: 'API',
    title: 'SecurityPolicy',
    sectionLabel: '13. Tuning the Policy',
    targetId: 'tuning-the-policy',
    body: 'Policy configuration: version, deny_at_severity (default Severity.HIGH), require_approval_for_destructive (default True).',
  },
  {
    id: 'api-class-sentinel-config',
    category: 'API',
    title: 'SentinelConfig',
    sectionLabel: '13. Tuning the Policy',
    targetId: 'tuning-policy-client-config',
    body: 'Client configuration: audit_db_path, require_credentials, guard_ttl_seconds, guard_capacity. Frozen and strict.',
  },
  {
    id: 'api-class-tool-grant',
    category: 'API',
    title: 'ToolGrant',
    sectionLabel: '6. Registering Agents & Grants',
    targetId: 'tool-grant',
    body: 'Per-tool agent authorization grant: tool, allowed_path_prefixes, rate_limit (not enforced).',
  },
  {
    id: 'api-class-pipeline-result',
    category: 'API',
    title: 'PipelineResult',
    sectionLabel: '8. Understanding Results',
    targetId: 'understanding-results',
    body: 'Frozen strict result: request_id, decision, reason, execution, output_released, output, audit_complete, error_code.',
  },
  {
    id: 'api-class-audit-event',
    category: 'API',
    title: 'AuditEvent',
    sectionLabel: '14. The Audit Log',
    targetId: 'audit-event-fields',
    body: 'Audit record fields: seq, event_id, request_id, event_type, occurred_at, agent_id, session_id, tool, decision, reason, policy_version, action_digest, execution, detail, schema_version.',
  },
  {
    id: 'api-enums',
    category: 'API',
    title: 'Decision, Execution, Severity, __version__',
    sectionLabel: '8. Understanding Results',
    targetId: 'understanding-results',
    body: 'Enums exported in sentinel.__all__: Decision (ALLOW, DENY, REQUIRE_APPROVAL), Execution (NOT_STARTED, SUCCEEDED, FAILED, UNKNOWN), Severity (LOW < MEDIUM < HIGH < CRITICAL).',
  },
];

const API_EXCEPTION_ENTRIES: SearchEntry[] = API_EXCEPTIONS.map((ex) => ({
  id: `api-exc-${ex.exception}`,
  category: 'API',
  title: ex.exception,
  sectionLabel: '16. API Reference · Exception',
  targetId: 'api-reference-exceptions',
  body: ex.raisedWhen,
  keywords: `${ex.exception} exception error`,
}));

const ERROR_CODE_ENTRIES: SearchEntry[] = [
  ...REASON_AND_ERROR_CODES.flatMap((row) =>
    row.codes.map((code) => ({
      id: `code-${code}`,
      category: 'Error Code' as const,
      title: code,
      sectionLabel: `17. Reason & Error Codes · decision=${row.decisionDisplay}`,
      targetId: 'reason-and-error-codes',
      body: `${code} (decision: ${row.decisionDisplay}) — ${row.meaning}`,
      keywords: `${code} ${row.decisionDisplay}`,
    })),
  ),
  {
    id: 'code-CAPABILITY_EXCEEDED',
    category: 'Error Code',
    title: 'CAPABILITY_EXCEEDED',
    sectionLabel: '17. Reason & Error Codes · Defined, not enforced',
    targetId: 'reason-and-error-codes',
    body: 'Code defined in Sentinel but not enforced yet.',
  },
  {
    id: 'code-RATE_LIMIT_EXCEEDED',
    category: 'Error Code',
    title: 'RATE_LIMIT_EXCEEDED',
    sectionLabel: '17. Reason & Error Codes · Defined, not enforced',
    targetId: 'reason-and-error-codes',
    body: 'Code defined in Sentinel but not enforced yet.',
  },
];

export const SEARCH_INDEX: SearchEntry[] = [
  ...SECTION_ENTRIES,
  ...RULE_ENTRIES,
  ...API_METHOD_ENTRIES,
  ...API_SYMBOL_ENTRIES,
  ...API_EXCEPTION_ENTRIES,
  ...ERROR_CODE_ENTRIES,
];

function isSubsequence(needle: string, haystack: string): boolean {
  if (needle.length === 0 || needle.length > haystack.length) return false;
  let i = 0;
  for (let j = 0; j < haystack.length && i < needle.length; j += 1) {
    if (needle[i] === haystack[j]) i += 1;
  }
  return i === needle.length;
}

function buildSnippet(text: string, terms: string[]): string {
  if (text.length <= 145) return text;
  const lower = text.toLowerCase();
  let firstMatch = -1;
  for (const term of terms) {
    const idx = lower.indexOf(term);
    if (idx !== -1 && (firstMatch === -1 || idx < firstMatch)) {
      firstMatch = idx;
    }
  }
  if (firstMatch === -1) {
    return `${text.slice(0, 140).trimEnd()}…`;
  }
  const start = Math.max(0, firstMatch - 45);
  const end = Math.min(text.length, start + 145);
  const prefix = start > 0 ? '…' : '';
  const suffix = end < text.length ? '…' : '';
  return `${prefix}${text.slice(start, end).trim()}${suffix}`;
}

export function searchDocs(
  rawQuery: string,
  categoryFilter: 'All' | SearchCategory = 'All',
): SearchResult[] {
  const normalized = rawQuery.trim().toLowerCase();
  const candidates =
    categoryFilter === 'All'
      ? SEARCH_INDEX
      : SEARCH_INDEX.filter((e) => e.category === categoryFilter);

  if (!normalized) {
    return candidates
      .filter((e) => categoryFilter !== 'All' || e.id.startsWith('sec-'))
      .slice(0, 24)
      .map((entry) => ({
        entry,
        score: 1,
        snippet: buildSnippet(entry.body, []),
      }));
  }

  const terms = normalized.split(/\s+/).filter(Boolean);
  const results: SearchResult[] = [];

  for (const entry of candidates) {
    const titleLower = entry.title.toLowerCase();
    const sectionLower = entry.sectionLabel.toLowerCase();
    const bodyLower = entry.body.toLowerCase();
    const keywordsLower = (entry.keywords ?? '').toLowerCase();
    const combined = `${titleLower} ${sectionLower} ${bodyLower} ${keywordsLower}`;

    let score = 0;

    if (titleLower === normalized) {
      score += 120;
    } else if (titleLower.startsWith(normalized)) {
      score += 85;
    } else if (titleLower.includes(normalized)) {
      score += 65;
    }

    let matchedAllTerms = true;
    for (const term of terms) {
      if (titleLower.includes(term)) {
        score += 30;
      } else if (keywordsLower.includes(term)) {
        score += 20;
      } else if (sectionLower.includes(term)) {
        score += 16;
      } else if (bodyLower.includes(term)) {
        score += 12;
      } else {
        matchedAllTerms = false;
      }
    }

    if (!matchedAllTerms) {
      // Fuzzy fallback for compact identifier queries (e.g. "auditevt" or "rstpath")
      if (terms.length === 1 && terms[0].length >= 4 && isSubsequence(terms[0], titleLower)) {
        score = Math.max(score, 18);
      } else if (
        terms.length === 1 &&
        terms[0].length >= 5 &&
        isSubsequence(terms[0], combined.replace(/\s+/g, ''))
      ) {
        score = Math.max(score, 8);
      } else {
        continue;
      }
    }

    if (entry.category === 'Error Code' || entry.category === 'Rule') {
      score += 2;
    }

    results.push({
      entry,
      score,
      snippet: buildSnippet(entry.body, terms),
    });
  }

  results.sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title));
  return results.slice(0, 30);
}
