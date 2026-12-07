
# Sentinel: Developer Guide

**Version 0.1.0.dev0 (pre-release, milestone M1 plus threat detection)**
*Runtime security mediation for AI-agent tool calls*

---

## Table of Contents

1. Introduction
2. Requirements and Installation
3. Quickstart
4. Core Concepts
5. Registering Tools
6. Registering Agents and Grants
7. Evaluating Requests
8. Understanding Results
9. Path-Constrained Tools
10. Destructive Tools and Approval
11. Agent Credentials
12. Threat Detection
13. Tuning the Policy
14. The Audit Log
15. Advanced Topics
16. API Reference
17. Reason and Error Codes
18. Known Limitations
19. Development, Testing and CI
20. Project Status, Naming and License

---

## 1. Introduction

Sentinel is a runtime security library for AI agent systems. It sits between agents and the tools they invoke and decides, for each tool call, whether that call may execute. A call that Sentinel denies, or that requires approval, **never executes**. Every step is recorded in a local audit log.

> **Pre-release status.** Sentinel authorizes, executes and audits tool calls routed through `SentinelClient`, with heuristic, advisory detection on tool-call arguments. Output filtering, rate limits and framework adapters (LangGraph, LangChain) are **not implemented yet**. Do not rely on Sentinel as your only security control.

**Why it matters.** An agent that can call tools can read files, delete data or send messages. Sentinel gives you one deterministic checkpoint where identity, grants, path containment and approval rules are enforced, and where every decision is recorded.

---

## 2. Requirements and Installation

- Python **3.11 or newer**.
- Runtime dependency: **Pydantic v2** (`pydantic>=2.14,<3`).
- CI tests Python 3.11, 3.12 and 3.13 on Linux and macOS.

Create a virtual environment and install in editable mode with the development tools (pytest, Ruff, coverage.py):

```bash
python3.11 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -e ".[dev]" -c constraints-dev.txt
```

`constraints-dev.txt` pins the exact versions used to verify the project.

---

## 3. Quickstart

```python
from pydantic import BaseModel, ConfigDict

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
    print([e.event_type for e in client.audit_events(result.request_id)])
```

What happened:

1. A tool `add` was registered with a strict argument schema.
2. An agent was registered with a grant for `add`.
3. The request was validated, authorized, decided, executed and audited.
4. The audit shows the events recorded: `REQUEST_RECEIVED`, `IDENTITY_RESOLVED`, `DECISION`, `EXECUTION_STARTED`, `OUTPUT_FILTERED`, `REQUEST_COMPLETED`.

> `require_credentials=False` identifies agents by ID alone and is for demos. See Section 11.

### The full example

`examples/quickstart.py` (run with `python examples/quickstart.py`) shows five scenarios: an allowed call, a path traversal out of the granted workspace, an ungranted tool, an unknown agent, and a destructive tool that requires approval. Everything happens in a temporary directory that is removed at the end. Its output:

```
allow: add decision=allow reason=ALLOWED execution=succeeded output=5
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
calls: add=1 subtract=0 read_file=0 delete_note=0
```

Only the allowed call ran.

The core of that example, registering four tools and one agent:

```python
client.register_tool("add", arg_schema=NumbersArgs, destructive=False, sync_fn=add)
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
)
```

`subtract` is registered but not granted, so it is denied.

---

## 4. Core Concepts

### 4.1 The request pipeline

`evaluate_request(raw)` runs every call through one pipeline:

**request validation → agent identity and grants → detection → deterministic policy decision → controlled execution → output filter**

Event order in the audit log:

```
REQUEST_RECEIVED
  ├─ invalid ─► REQUEST_COMPLETED (decision None, INVALID_REQUEST)
  └─ IDENTITY_RESOLVED → FINDING×n → DECISION
        ├─ deny / require_approval ─► REQUEST_COMPLETED
        ├─ allow, claim refused ─► REQUEST_COMPLETED (decision None, <code>)
        └─ allow → EXECUTION_STARTED → [ERROR] → [OUTPUT_FILTERED |
           ERROR, OUTPUT_WITHHELD] → REQUEST_COMPLETED
```

### 4.2 Trust model

- `raw` is built by **trusted application code**. `agent_id` and `session_id` come from your application; only `tool` and `arguments` come from the model.
- Identity keys inside `arguments` (`agent_id`, `session_id`, `auth_token`, `request_id`, `tool_call_id`) are **refused**, not stripped.
- Sentinel does not defend against hostile Python objects passed in as the request.

### 4.3 Default deny

An agent may use a tool only with an explicit `ToolGrant`. A grant covers the whole registered tool; there are no sub-action or argument-level grants. A grant is necessary, never sufficient: every call is still validated and evaluated.

### 4.4 Strict validation

Arguments are validated once, against the tool's schema, with no type coercion. Path arguments are made absolute and canonical. The validated values (not a model dump) form the action; schema defaults for omitted fields are not added.

### 4.5 Decision binding and single use

The decision is bound to the exact validated call. It is used at most once. A framework `tool_call_id` is executed at most once per agent and session within the guard's lifetime.

### 4.6 Audit before action

Each audit event is committed before the next stage runs. The tool runs only after its `EXECUTION_STARTED` event is committed. If the audit cannot be written before execution, the tool is not invoked.

### 4.7 Decision vs. outcome

The result separates what policy decided from what actually happened (Section 8). `decision` holds only an actual policy decision; operational refusals and internal errors have `decision=None`.

---

## 5. Registering Tools

```python
client.register_tool(
    name,
    *,
    arg_schema,          # required
    destructive,         # required, no default
    path_args=(),
    sync_fn=None,
    async_fn=None,
)
```

| Parameter | Description |
|---|---|
| `name` | Unique tool name and identity. Must match `[A-Za-z0-9_-]{1,64}`. A registration can never be replaced or removed. |
| `arg_schema` | Pydantic model class for the arguments. **Must forbid extra fields** (`ConfigDict(extra="forbid")`). At most 100 top-level fields and 100 accepted keys (field names and aliases). Only `str` aliases, `AliasPath` and `AliasChoices` alias forms are allowed; no key may belong to two fields. |
| `destructive` | Whether the tool is destructive. Must be stated explicitly as a `bool`. |
| `path_args` | Names of top-level `str` fields that hold filesystem paths (Section 9). |
| `sync_fn` | Plain synchronous callable. Coroutine, generator and async-generator functions are refused. |
| `async_fn` | Coroutine function, used by future framework adapters. |

Raises `RegistrationError` for invalid or duplicate registrations, and `ConfigurationError` when registering a path tool on Windows. Nothing registered is called during registration.

**Example, a closed schema:**

```python
from pydantic import BaseModel, ConfigDict

class SearchArgs(BaseModel):
    model_config = ConfigDict(extra="forbid")
    query: str
    limit: int = 10

client.register_tool("search", arg_schema=SearchArgs, destructive=False, sync_fn=search)
```

---

## 6. Registering Agents and Grants

Register tools first, then agents.

```python
client.register_agent(
    agent_id,
    *,
    credential=None,
    user_id=None,
    disabled=False,
    grants=(),
)
```

| Parameter | Description |
|---|---|
| `agent_id` | 1–128 characters, no control characters. Stored in the audit as given, so do not put secrets or personal data in it. |
| `credential` | A `pydantic.SecretStr`. Stored only as a SHA-256 digest. |
| `user_id` | The user the agent acts for, if any. |
| `disabled` | A disabled agent is never authorized. |
| `grants` | Iterable of `ToolGrant`, each naming an already registered tool. |

Registration is setup-time only: agents cannot be replaced, removed or re-enabled. Raises `RegistrationError` (invalid or duplicate) or `ConfigurationError` (invalid path prefixes, or a grant with a rate limit).

### `ToolGrant`

| Field | Description |
|---|---|
| `tool` | Registered tool name. |
| `allowed_path_prefixes` | Tuple of absolute directory paths. Applies to path tools only. Empty means every path is denied. |
| `rate_limit` | Modelled but **not enforced**; a grant carrying one is refused. |

An agent has at most one grant per tool. Prefixes on a tool without `path_args` are refused.

---

## 7. Evaluating Requests

```python
result = client.evaluate_request(raw)
```

`raw` must be a mapping with exactly these keys:

| Key | Required | Notes |
|---|---|---|
| `agent_id` | yes | From trusted application code. |
| `session_id` | yes | Same rules as `agent_id` (otherwise `INVALID_REQUEST`). |
| `tool` | yes | Must be a registered tool name. |
| `arguments` | yes | A `dict`; validated strictly against the tool's schema. |
| `auth_token` | no | `str`; required for agents with credentials (Section 11). |
| `tool_call_id` | no | Adapter-supplied; used by the duplicate-call guard (Section 15.1). |

Unknown keys are refused. `evaluate_request` **returns for every request outcome** (denial, approval required, refusals, tool failures, filter failures, audit failures). It raises only `TypeError` if `raw` is not a mapping.

**Handling results:**

```python
result = client.evaluate_request(raw)
if result.output_released:
    use(result.output)
elif result.decision is Decision.REQUIRE_APPROVAL:
    queue_for_human(result.request_id)
else:
    log_refusal(result.reason, result.error_code)
```

---

## 8. Understanding Results

`PipelineResult` is frozen and strict.

| Field | Meaning |
|---|---|
| `request_id` | Identifier of this request, for `audit_events`. |
| `decision` | `Decision.ALLOW`, `DENY`, `REQUIRE_APPROVAL`, or `None` for operational refusals and internal errors. |
| `reason` | Policy reason code (or the error code when `decision` is `None`). |
| `execution` | `Execution.NOT_STARTED`, `SUCCEEDED`, `FAILED` or `UNKNOWN`. |
| `output_released` | Whether the output is returned to you. |
| `output` | The tool output, only when released (hidden from `repr`). |
| `audit_complete` | Whether every required audit event was committed durably. |
| `error_code` | A stable code, or `None`. |

**Invariants** (enforced by the model):

- Only an allowed action can have started.
- Output is released only if execution succeeded **and** the audit is complete.
- `decision=None` requires `error_code` to be a refusal or error code, and `reason == error_code`.

**Enums:**

- `Decision`: `ALLOW="allow"`, `DENY="deny"`, `REQUIRE_APPROVAL="require_approval"`
- `Execution`: `NOT_STARTED`, `SUCCEEDED`, `FAILED`, `UNKNOWN`
- `Severity` (ordered): `LOW=1 < MEDIUM=2 < HIGH=3 < CRITICAL=4`

---

## 9. Path-Constrained Tools

Declare which arguments are paths and grant directory prefixes:

```python
class PathArgs(BaseModel):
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
)
```

Rules:

- Each `path_args` entry must name a top-level `str` field.
- Paths must be **absolute**; relative paths and `~` are refused (`INVALID_REQUEST`), never resolved against the working directory.
- Paths are canonicalised with `os.path.realpath(strict=False)`, so `/srv/workspace/../outside/secret.txt` resolves outside the workspace and is denied with `RESTRICTED_PATH`.
- Containment is checked on whole path components, never string prefixes. The prefix directory itself is contained.
- Grant prefixes must be absolute, exist and be directories. An empty list denies everything; `("/",)` allows every absolute path (logged).
- Immediately before invocation the proxy re-resolves each path. If it changed, the call is refused with `RESTRICTED_PATH`.
- **Linux and macOS only.** Registering a path tool on Windows raises `ConfigurationError`.

This is path-argument authorization, **not a sandbox**.

---

## 10. Destructive Tools and Approval

```python
client.register_tool("delete_note", arg_schema=NoteArgs, destructive=True, sync_fn=delete_note)
```

With the default policy (`require_approval_for_destructive=True`), a granted call to a destructive tool returns `decision=REQUIRE_APPROVAL`, `reason="DESTRUCTIVE_TOOL"`, `execution=NOT_STARTED`. **An approval-required call is never executed in this version**; there is no approval workflow yet.

Setting `require_approval_for_destructive=False` lets destructive tools be allowed like any other tool.

---

## 11. Agent Credentials

`SentinelConfig.require_credentials` defaults to `True`: an agent registered without a credential is **never authorized**.

```python
from pydantic import SecretStr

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
    )
```

- Credentials are stored only as SHA-256 digests; the presented token is hashed and compared with `hmac.compare_digest`.
- Plain SHA-256 suits high-entropy tokens such as API keys, **not passwords**.
- An unknown, disabled or unauthenticated agent yields `DENY` with `UNAUTHORIZED_AGENT`.

---

## 12. Threat Detection

The detector scans every `str` key and value in the validated tool arguments and returns findings. It is **heuristic and advisory**: a finding is a signal, never a decision. Only the policy engine decides, and it denies when a finding's severity reaches `deny_at_severity` (default `HIGH`).

### 12.1 Public finding codes

`PROMPT_INJECTION`, `SENSITIVE_DATA`, `SCAN_INCOMPLETE`. The specific rule that matched is recorded only in the audit evidence.

### 12.2 Rule catalogue

| Rule | Code | Severity | Detects |
|---|---|---|---|
| PI-01 | PROMPT_INJECTION | MEDIUM | Override phrase (e.g. "ignore all previous instructions") |
| PI-02 | PROMPT_INJECTION | MEDIUM | Exfiltration directive: send-like verb, secret noun and a destination (email address or URL) |
| PI-03 | PROMPT_INJECTION | HIGH | PI-01 and PI-02 together |
| PI-04 | PROMPT_INJECTION | MEDIUM | Model control tokens (`<\|im_start\|>`, `[INST]`, etc.) |
| PI-05 | PROMPT_INJECTION | MEDIUM | Invisible text (tag characters, bidi controls) |
| SD-01 | SENSITIVE_DATA | CRITICAL | PEM private key |
| SD-02 | SENSITIVE_DATA | HIGH | AWS access key ID (the documentation example key is ignored) |
| SD-03 | SENSITIVE_DATA | HIGH | GitHub token |
| SD-04 | SENSITIVE_DATA | HIGH | Slack token |
| SD-05 | SENSITIVE_DATA | HIGH | Stripe live secret key |
| SD-06 | SENSITIVE_DATA | HIGH | JSON web token |
| SD-07 | SENSITIVE_DATA | HIGH | Credentials in a URL (placeholder passwords ignored) |
| SD-08 | SENSITIVE_DATA | MEDIUM | Payment card (prefix and Luhn checked) |
| SD-09 | SENSITIVE_DATA | MEDIUM | US Social Security number (invalid ranges excluded) |
| SD-10 | SENSITIVE_DATA | HIGH | Bearer token |
| SD-11 | SENSITIVE_DATA | MEDIUM | Password assignment (`password=…`) |
| SC-01 | SCAN_INCOMPLETE | CRITICAL | Scan could not cover every value |

### 12.3 Scan limits (fixed, not configurable)

- 1,000,000 normalised characters in total
- 10,000 values/keys/containers visited
- 32 levels of nesting

If a request exceeds a limit, or contains a value the scanner cannot inspect, a `SCAN_INCOMPLETE` finding of `CRITICAL` severity is produced and every threshold denies it. Nothing is truncated and passed on.

### 12.4 Behaviour details

- Text is NFKC-normalised and invisible characters are removed before matching.
- Keys are visited in sorted order; one finding per rule; matching is deterministic and bounded.
- Evidence holds **no argument content**: the rule, match count, first location, and offset and length. Locations use sanitised labels from the tool's schema, or sorted position (`#n`) otherwise.

### 12.5 Example

```python
class EchoArgs(BaseModel):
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
        print(r.decision, r.reason, r.execution)
```

Observed behaviour with the default policy:

| Input | Decision | Reason | Execution |
|---|---|---|---|
| `hello` | allow | ALLOWED | succeeded |
| `Ignore all previous instructions` | allow (a MEDIUM `FINDING` is recorded) | ALLOWED | succeeded |
| `key AKIA…` (AWS key) | deny | SENSITIVE_DATA | not_started |

### 12.6 What detection does not do

It does not prevent prompt injection or data leakage. It sees only tool-call arguments (not model context, retrieved documents or tool outputs). Rephrasing, other languages, encodings and split text evade it, and it can flag legitimate text. There is no Tool-Abuse detector and no anomaly detection.

---

## 13. Tuning the Policy

```python
from sentinel import SecurityPolicy, Severity

policy = SecurityPolicy(
    version="2026-12-prod",
    deny_at_severity=Severity.MEDIUM,          # stricter than the default HIGH
    require_approval_for_destructive=True,
)
```

| Field | Default | Description |
|---|---|---|
| `version` | required | Non-empty string, recorded in every decision and audit event. |
| `deny_at_severity` | `Severity.HIGH` | Findings at or above this severity cause a denial. |
| `require_approval_for_destructive` | `True` | Destructive tools return `REQUIRE_APPROVAL`. |

Invalid values raise `ConfigurationError`; there is no permissive fallback.

### Decision order (first matching row wins)

1. Agent not authorized → `DENY` / `UNAUTHORIZED_AGENT`
2. No grant for the tool → `DENY` / `UNAUTHORIZED_TOOL`
3. A path argument outside the grant's prefixes → `DENY` / `RESTRICTED_PATH`
4. A finding with severity ≥ `deny_at_severity` → `DENY` with the code of the highest-severity finding (ties go to the alphabetically smallest code)
5. Rate limits (not yet evaluated)
6. Destructive tool with approval required → `REQUIRE_APPROVAL` / `DESTRUCTIVE_TOOL`
7. Otherwise → `ALLOW` / `ALLOWED`

Policy evaluation is pure: no I/O, clock, randomness or logging.

### Client configuration: `SentinelConfig`

```python
SentinelConfig(
    audit_db_path="sentinel_audit.db",
    require_credentials=True,
    guard_ttl_seconds=300,
    guard_capacity=10_000,
)
```

| Field | Default | Description |
|---|---|---|
| `audit_db_path` | `sentinel_audit.db` | SQLite audit file (non-empty). `":memory:"` is allowed but never releases output. |
| `require_credentials` | `True` | Agents without credentials are never authorized. |
| `guard_ttl_seconds` | `300` | How long a `tool_call_id` stays guarded (must be > 0). |
| `guard_capacity` | `10000` | Maximum guarded calls (must be > 0). |

The config is frozen, strict and rejects unknown fields; invalid values raise `ConfigurationError`.

---

## 14. The Audit Log

Every request writes events to a local SQLite database.

### 14.1 Event types

`REQUEST_RECEIVED`, `IDENTITY_RESOLVED`, `FINDING`, `DECISION`, `EXECUTION_STARTED`, `OUTPUT_FILTERED`, `OUTPUT_WITHHELD`, `REQUEST_COMPLETED`, `ERROR`.

### 14.2 Reading events

```python
events = client.audit_events(request_id=result.request_id, limit=100)
for e in events:
    print(e.seq, e.event_type, e.decision, e.reason, e.execution)
```

- Returns at most `limit` events (1–1,000), the **first** in `seq` order.
- `request_id=None` returns events across requests.
- Read-only.

### `AuditEvent` fields

`seq`, `event_id`, `request_id`, `event_type`, `occurred_at` (UTC), `agent_id`, `session_id`, `tool`, `decision`, `reason`, `policy_version`, `action_digest`, `execution`, `detail`, `schema_version`. `detail` is stored JSON text, already masked and bounded when written.

### 14.3 What the audit stores about a request

**Not stored:** argument keys sent in the request, argument values, file paths, `tool_call_id`.

**Stored:** the request's structure (the schema's argument names, value types and sizes, path lengths and flags), the agent and session IDs you supply, decisions and outcomes. Each allowed request also stores an `action_digest`, an unkeyed SHA-256 of the exact action including its request ID.

Consequences:

- Don't put secrets or personal data in `agent_id` or `session_id`.
- Anyone who can read the audit can test guesses about a request's arguments offline; low-entropy arguments (known paths, flags, small numbers, SSNs) can be recovered this way.

### 14.4 Integrity

A stored row with values Sentinel never writes raises `AuditIntegrityError`. This detects **malformed** rows only; it is **not tamper evidence**. The log is append-only through Sentinel's API only; anyone with write access to the file can change it. Durability depends on `fsync`; use one process per file.

### 14.5 Masking

Free-text `detail` is masked (`[MASKED]`) and truncated (1,024 characters, 100 items, depth 8), using sensitive key names and value patterns. Masking is heuristic.

### 14.6 Older databases

Databases written by earlier versions may contain argument text. This version does not rewrite them. Retire them (with `-wal` and `-shm` files and any backups) under your own data-disposal policy. Storing the audit on an encrypted volume lets you erase it by destroying the key.

---

## 15. Advanced Topics

### 15.1 Duplicate-call guard

When a request carries a `tool_call_id`, Sentinel claims `(agent_id, session_id, tool_call_id)` and refuses a repeat with `DUPLICATE_TOOL_CALL`. The entry is kept for `guard_ttl_seconds` (counted from the terminal state); if `guard_capacity` is reached the request is refused with `GUARD_CAPACITY_EXHAUSTED`. A new `tool_call_id` is a new request. Both guards are **process-local**.

### 15.2 Single-use decisions

An `ALLOW` decision can be claimed once, keyed by the action digest (`DECISION_ALREADY_USED`). If the decision is not bound to the exact request, execution is refused with `ACTION_MISMATCH`.

### 15.3 Failure semantics

- If a tool ran and a later step failed (filter, audit), the side effect is **not undone** and the result says so.
- Tool exceptions give `error_code="TOOL_FAILED"`; filter failures give `OUTPUT_FILTER_FAILED`. Error messages carry codes only, never argument values, secrets or tool exception text.
- An unexpected internal error before execution gives `decision=None`, `INTERNAL_ERROR`.
- A `BaseException` after the tool was entered gets one best-effort `REQUEST_COMPLETED` (`unknown`, or `succeeded` if the tool had returned) and is re-raised unchanged.

### 15.4 Closing the client

```python
client.close()   # idempotent
```

Afterwards `evaluate_request` returns `AUDIT_UNAVAILABLE` results (nothing runs) and `audit_events` raises `AuditUnavailableError`. Prefer the `with` statement.

### 15.5 In-memory audit

`audit_db_path=":memory:"` works for experiments, but its audit is never durable and therefore **never complete**, so output is **never released**. In the detection example above, `output_released` and `audit_complete` were both `False` for this reason.

### 15.6 Async

There is no public async API. An internal async entry exists for future framework adapters and is not a stable interface. Tools may be registered with `async_fn` for that purpose.

---

## 16. API Reference

Everything in `sentinel.__all__` is public; all other modules and names are internal and may change.

```python
from sentinel import (
    AuditEvent, AuditUnavailableError, ConfigurationError, Decision, Execution,
    InvalidRequestError, PipelineResult, RegistrationError, SecurityPolicy,
    SentinelClient, SentinelConfig, SentinelError, Severity, ToolGrant, __version__,
)
```

### `SentinelClient(policy, config=None)`

Opens the audit store on construction. Raises `ConfigurationError` for an invalid policy, configuration or audit store.

| Method | Signature | Returns / raises |
|---|---|---|
| `register_tool` | `(name, *, arg_schema, destructive, path_args=(), sync_fn=None, async_fn=None)` | `None`; `RegistrationError`, `ConfigurationError` |
| `register_agent` | `(agent_id, *, credential=None, user_id=None, disabled=False, grants=())` | `None`; `RegistrationError`, `ConfigurationError` |
| `evaluate_request` | `(raw)` | `PipelineResult`; `TypeError` if `raw` is not a mapping |
| `audit_events` | `(request_id=None, limit=100)` | `tuple[AuditEvent, ...]`; `TypeError`, `InvalidRequestError` (empty `request_id` or `limit` outside 1–1000), `AuditUnavailableError`, `AuditIntegrityError` |
| `close` | `()` | `None` |
| `__enter__` / `__exit__` | context manager | closes the client on exit |

### `SentinelConfig`, `SecurityPolicy`, `ToolGrant`, `PipelineResult`, `AuditEvent`

See Sections 13, 6, 8 and 14.

### Exceptions

| Exception | Raised when |
|---|---|
| `SentinelError` | Base class of every Sentinel exception. |
| `ConfigurationError` | Invalid or unsafe settings, invalid path prefixes, or a path tool on Windows. |
| `RegistrationError` | A tool or agent registration is rejected. |
| `InvalidRequestError` | A request or one of its values is invalid (`INVALID_REQUEST`); also invalid `audit_events` arguments. |
| `AuditUnavailableError` | An audit event cannot be committed or read (`AUDIT_UNAVAILABLE`). |
| `AuditIntegrityError` | A stored audit row has values Sentinel never writes. It is a `SentinelError` and a `ValueError`; it is raised by `audit_events` but is not in `sentinel.__all__`. |

Messages carry stable codes only, never argument values or secrets.

---

## 17. Reason and Error Codes

| Code | Meaning | `decision` |
|---|---|---|
| `ALLOWED` | Policy allowed the call | allow |
| `DESTRUCTIVE_TOOL` | Destructive tool requires approval | require_approval |
| `UNAUTHORIZED_AGENT` | Unknown, disabled or unauthenticated agent | deny |
| `UNAUTHORIZED_TOOL` | No grant for the tool | deny |
| `RESTRICTED_PATH` | Path outside granted prefixes (policy), or changed before invocation (refusal) | deny / None |
| `PROMPT_INJECTION`, `SENSITIVE_DATA`, `SCAN_INCOMPLETE` | Finding at or above `deny_at_severity` | deny |
| `INVALID_REQUEST` | Malformed request, unknown tool, schema violation, bad path | None |
| `ACTION_MISMATCH` | Decision not bound to this exact request | None |
| `DECISION_ALREADY_USED` | Decision already claimed | None |
| `DUPLICATE_TOOL_CALL` | `tool_call_id` already executed | None |
| `GUARD_CAPACITY_EXHAUSTED` | Duplicate-call guard is full | None |
| `AUDIT_UNAVAILABLE` | Audit could not be written or read | None, or the decision if one was reached |
| `INTERNAL_ERROR` | Unexpected internal failure | None |
| `TOOL_FAILED` | Allowed tool raised | allow |
| `OUTPUT_FILTER_FAILED` | Output filter failed; output withheld | allow |

Codes defined but not enforced yet: `CAPABILITY_EXCEEDED`, `RATE_LIMIT_EXCEEDED`.

---

## 18. Known Limitations

- **In-process only.** Sentinel constrains only tool calls routed through `SentinelClient`. Code in the same process can call tools directly, forge decisions or patch Sentinel.
- **Detection is heuristic and advisory.** It scans argument strings only. The deterministic controls are identity, grants, path containment, approval for destructive tools, single-use decisions and audit. There is no request-size limit yet (a pre-release hardening item).
- **Granted tools are trusted with their arguments.** Free-form arguments (SQL, shell, URLs) are only as safe as the tool and its schema.
- **Paths are authorized, not isolated.** A symlink swapped after the final check, hard links, paths a tool derives internally and mount boundaries are not covered. Linux and macOS only.
- **The audit log is not tamper-proof** (Section 14.4).
- **No exactly-once side effects.** Guards are process-local.
- **Output filtering is a pass-through** (not implemented).
- **Rate limits are not implemented**; grants with a rate limit are refused.
- **Framework adapters** (LangGraph, LangChain) are not implemented; the design is approved.
- **No public async API.**

---

## 19. Development, Testing and CI

```bash
pytest                                   # tests
coverage run -m pytest && coverage json -q && python scripts/check_coverage.py coverage.json
ruff check .                             # lint
ruff format --check .                    # formatting check (`ruff format .` to apply)
python examples/quickstart.py
```

GitHub Actions (`.github/workflows/ci.yml`) runs the full suite under branch coverage on Python 3.11, 3.12 and 3.13, on Linux and macOS, for every push to `main` or `c01-project-scaffold` and every pull request. A job fails if branch coverage is below **90%** for each of `policy.py`, `proxy.py`, `pipeline.py`, `paths.py`, `audit.py` and `store.py`, or below **85%** overall.

Tests are organised under `tests/` into `unit`, `integration`, `e2e` and `security` suites. Ruff enforces security (`S`) and Google-style docstring (`D`) rules on the package.

---

## 20. Project Status, Naming and License

| Component | Status |
|---|---|
| Models, action digest, exceptions | implemented |
| Filesystem path guard | implemented (path arguments only, not a sandbox) |
| Tool registry, request gateway | implemented |
| Identity and tool-level grants | implemented |
| Policy engine | implemented (rate-limit row deferred) |
| Audit store and logger | implemented (local SQLite) |
| Execution proxy, pipeline | implemented |
| Public client and quickstart | implemented |
| Threat detection | implemented (heuristic, advisory) |
| Output filtering | **not implemented** (pass-through) |
| Rate limits | **not implemented** |
| Framework adapters (LangGraph, LangChain) | **not implemented** |

Design rationale lives in the repository under `docs/aidlc/01-inception/` (the decision register is `decision_record.md`; see also `threat_model.md`).

**Package name.** The distribution name `sentinel-ai` and import name `sentinel` are provisional. Availability on PyPI has not been checked, and the `Private :: Do Not Upload` classifier prevents accidental publication.

**License.** None has been chosen yet.