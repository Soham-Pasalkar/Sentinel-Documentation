export type FindingCode = 'PROMPT_INJECTION' | 'SENSITIVE_DATA' | 'SCAN_INCOMPLETE';
export type RuleSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM';

export interface ThreatRuleEntry {
  rule: string;
  code: FindingCode;
  severity: RuleSeverity;
  detects: string;
}

export const THREAT_RULES: ThreatRuleEntry[] = [
  {
    rule: 'PI-01',
    code: 'PROMPT_INJECTION',
    severity: 'MEDIUM',
    detects: 'Override phrase (e.g. "ignore all previous instructions")',
  },
  {
    rule: 'PI-02',
    code: 'PROMPT_INJECTION',
    severity: 'MEDIUM',
    detects: 'Exfiltration directive: send-like verb, secret noun and a destination (email address or URL)',
  },
  {
    rule: 'PI-03',
    code: 'PROMPT_INJECTION',
    severity: 'HIGH',
    detects: 'PI-01 and PI-02 together',
  },
  {
    rule: 'PI-04',
    code: 'PROMPT_INJECTION',
    severity: 'MEDIUM',
    detects: 'Model control tokens (<|im_start|>, [INST], etc.)',
  },
  {
    rule: 'PI-05',
    code: 'PROMPT_INJECTION',
    severity: 'MEDIUM',
    detects: 'Invisible text (tag characters, bidi controls)',
  },
  {
    rule: 'SD-01',
    code: 'SENSITIVE_DATA',
    severity: 'CRITICAL',
    detects: 'PEM private key',
  },
  {
    rule: 'SD-02',
    code: 'SENSITIVE_DATA',
    severity: 'HIGH',
    detects: 'AWS access key ID (the documentation example key is ignored)',
  },
  {
    rule: 'SD-03',
    code: 'SENSITIVE_DATA',
    severity: 'HIGH',
    detects: 'GitHub token',
  },
  {
    rule: 'SD-04',
    code: 'SENSITIVE_DATA',
    severity: 'HIGH',
    detects: 'Slack token',
  },
  {
    rule: 'SD-05',
    code: 'SENSITIVE_DATA',
    severity: 'HIGH',
    detects: 'Stripe live secret key',
  },
  {
    rule: 'SD-06',
    code: 'SENSITIVE_DATA',
    severity: 'HIGH',
    detects: 'JSON web token',
  },
  {
    rule: 'SD-07',
    code: 'SENSITIVE_DATA',
    severity: 'HIGH',
    detects: 'Credentials in a URL (placeholder passwords ignored)',
  },
  {
    rule: 'SD-08',
    code: 'SENSITIVE_DATA',
    severity: 'MEDIUM',
    detects: 'Payment card (prefix and Luhn checked)',
  },
  {
    rule: 'SD-09',
    code: 'SENSITIVE_DATA',
    severity: 'MEDIUM',
    detects: 'US Social Security number (invalid ranges excluded)',
  },
  {
    rule: 'SD-10',
    code: 'SENSITIVE_DATA',
    severity: 'HIGH',
    detects: 'Bearer token',
  },
  {
    rule: 'SD-11',
    code: 'SENSITIVE_DATA',
    severity: 'MEDIUM',
    detects: 'Password assignment (password=…)',
  },
  {
    rule: 'SC-01',
    code: 'SCAN_INCOMPLETE',
    severity: 'CRITICAL',
    detects: 'Scan could not cover every value',
  },
];

export type DecisionFilterCategory = 'allow' | 'deny' | 'require_approval' | 'None';

export interface ReasonCodeEntry {
  codes: string[];
  codeDisplay: string;
  meaning: string;
  decisionDisplay: string;
  decisionFilterKeys: DecisionFilterCategory[];
}

export const REASON_AND_ERROR_CODES: ReasonCodeEntry[] = [
  {
    codes: ['ALLOWED'],
    codeDisplay: 'ALLOWED',
    meaning: 'Policy allowed the call',
    decisionDisplay: 'allow',
    decisionFilterKeys: ['allow'],
  },
  {
    codes: ['DESTRUCTIVE_TOOL'],
    codeDisplay: 'DESTRUCTIVE_TOOL',
    meaning: 'Destructive tool requires approval',
    decisionDisplay: 'require_approval',
    decisionFilterKeys: ['require_approval'],
  },
  {
    codes: ['UNAUTHORIZED_AGENT'],
    codeDisplay: 'UNAUTHORIZED_AGENT',
    meaning: 'Unknown, disabled or unauthenticated agent',
    decisionDisplay: 'deny',
    decisionFilterKeys: ['deny'],
  },
  {
    codes: ['UNAUTHORIZED_TOOL'],
    codeDisplay: 'UNAUTHORIZED_TOOL',
    meaning: 'No grant for the tool',
    decisionDisplay: 'deny',
    decisionFilterKeys: ['deny'],
  },
  {
    codes: ['RESTRICTED_PATH'],
    codeDisplay: 'RESTRICTED_PATH',
    meaning: 'Path outside granted prefixes (policy), or changed before invocation (refusal)',
    decisionDisplay: 'deny / None',
    decisionFilterKeys: ['deny', 'None'],
  },
  {
    codes: ['PROMPT_INJECTION', 'SENSITIVE_DATA', 'SCAN_INCOMPLETE'],
    codeDisplay: 'PROMPT_INJECTION, SENSITIVE_DATA, SCAN_INCOMPLETE',
    meaning: 'Finding at or above deny_at_severity',
    decisionDisplay: 'deny',
    decisionFilterKeys: ['deny'],
  },
  {
    codes: ['INVALID_REQUEST'],
    codeDisplay: 'INVALID_REQUEST',
    meaning: 'Malformed request, unknown tool, schema violation, bad path',
    decisionDisplay: 'None',
    decisionFilterKeys: ['None'],
  },
  {
    codes: ['ACTION_MISMATCH'],
    codeDisplay: 'ACTION_MISMATCH',
    meaning: 'Decision not bound to this exact request',
    decisionDisplay: 'None',
    decisionFilterKeys: ['None'],
  },
  {
    codes: ['DECISION_ALREADY_USED'],
    codeDisplay: 'DECISION_ALREADY_USED',
    meaning: 'Decision already claimed',
    decisionDisplay: 'None',
    decisionFilterKeys: ['None'],
  },
  {
    codes: ['DUPLICATE_TOOL_CALL'],
    codeDisplay: 'DUPLICATE_TOOL_CALL',
    meaning: 'tool_call_id already executed',
    decisionDisplay: 'None',
    decisionFilterKeys: ['None'],
  },
  {
    codes: ['GUARD_CAPACITY_EXHAUSTED'],
    codeDisplay: 'GUARD_CAPACITY_EXHAUSTED',
    meaning: 'Duplicate-call guard is full',
    decisionDisplay: 'None',
    decisionFilterKeys: ['None'],
  },
  {
    codes: ['AUDIT_UNAVAILABLE'],
    codeDisplay: 'AUDIT_UNAVAILABLE',
    meaning: 'Audit could not be written or read',
    decisionDisplay: 'None, or the decision if one was reached',
    decisionFilterKeys: ['None'],
  },
  {
    codes: ['INTERNAL_ERROR'],
    codeDisplay: 'INTERNAL_ERROR',
    meaning: 'Unexpected internal failure',
    decisionDisplay: 'None',
    decisionFilterKeys: ['None'],
  },
  {
    codes: ['TOOL_FAILED'],
    codeDisplay: 'TOOL_FAILED',
    meaning: 'Allowed tool raised',
    decisionDisplay: 'allow',
    decisionFilterKeys: ['allow'],
  },
  {
    codes: ['OUTPUT_FILTER_FAILED'],
    codeDisplay: 'OUTPUT_FILTER_FAILED',
    meaning: 'Output filter failed; output withheld',
    decisionDisplay: 'allow',
    decisionFilterKeys: ['allow'],
  },
];

export interface ApiMethodEntry {
  method: string;
  signature: string;
  returnsOrRaises: string;
}

export const API_CLIENT_METHODS: ApiMethodEntry[] = [
  {
    method: 'register_tool',
    signature: '(name, *, arg_schema, destructive, path_args=(), sync_fn=None, async_fn=None)',
    returnsOrRaises: 'None; RegistrationError, ConfigurationError',
  },
  {
    method: 'register_agent',
    signature: '(agent_id, *, credential=None, user_id=None, disabled=False, grants=())',
    returnsOrRaises: 'None; RegistrationError, ConfigurationError',
  },
  {
    method: 'evaluate_request',
    signature: '(raw)',
    returnsOrRaises: 'PipelineResult; TypeError if raw is not a mapping',
  },
  {
    method: 'audit_events',
    signature: '(request_id=None, limit=100)',
    returnsOrRaises:
      'tuple[AuditEvent, ...]; TypeError, InvalidRequestError (empty request_id or limit outside 1–1000), AuditUnavailableError, AuditIntegrityError',
  },
  {
    method: 'close',
    signature: '()',
    returnsOrRaises: 'None',
  },
  {
    method: '__enter__ / __exit__',
    signature: 'context manager',
    returnsOrRaises: 'closes the client on exit',
  },
];

export interface ApiExceptionEntry {
  exception: string;
  raisedWhen: string;
}

export const API_EXCEPTIONS: ApiExceptionEntry[] = [
  {
    exception: 'SentinelError',
    raisedWhen: 'Base class of every Sentinel exception.',
  },
  {
    exception: 'ConfigurationError',
    raisedWhen: 'Invalid or unsafe settings, invalid path prefixes, or a path tool on Windows.',
  },
  {
    exception: 'RegistrationError',
    raisedWhen: 'A tool or agent registration is rejected.',
  },
  {
    exception: 'InvalidRequestError',
    raisedWhen:
      'A request or one of its values is invalid (INVALID_REQUEST); also invalid audit_events arguments.',
  },
  {
    exception: 'AuditUnavailableError',
    raisedWhen: 'An audit event cannot be committed or read (AUDIT_UNAVAILABLE).',
  },
  {
    exception: 'AuditIntegrityError',
    raisedWhen:
      'A stored audit row has values Sentinel never writes. It is a SentinelError and a ValueError; it is raised by audit_events but is not in sentinel.__all__.',
  },
];
