export const REPO_URL = 'https://github.com/Soham-Pasalkar/Sentinel';

export type TopNavGroupId = 'getting-started' | 'security-controls' | 'api-reference';

export interface TopNavTab {
  id: TopNavGroupId;
  label: string;
  targetId: string;
}

export interface SidebarItem {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  groupId: string;
  topNavGroup: TopNavGroupId;
}

export interface SidebarGroup {
  id: string;
  label: string;
  items: SidebarItem[];
}

export interface TocItem {
  id: string;
  label: string;
  level: 2 | 3;
  sectionId: string;
}

export const TOP_NAV_TABS: TopNavTab[] = [
  {
    id: 'getting-started',
    label: 'Getting Started',
    targetId: 'introduction',
  },
  {
    id: 'security-controls',
    label: 'Security Controls',
    targetId: 'path-constrained-tools',
  },
  {
    id: 'api-reference',
    label: 'API & Reference',
    targetId: 'api-reference',
  },
];

export const SIDEBAR_GROUPS: SidebarGroup[] = [
  {
    id: 'group-getting-started',
    label: 'Getting Started',
    items: [
      {
        id: 'introduction',
        number: 1,
        title: '1. Introduction',
        shortTitle: 'Introduction',
        groupId: 'group-getting-started',
        topNavGroup: 'getting-started',
      },
      {
        id: 'requirements-and-installation',
        number: 2,
        title: '2. Requirements & Installation',
        shortTitle: 'Requirements & Installation',
        groupId: 'group-getting-started',
        topNavGroup: 'getting-started',
      },
      {
        id: 'quickstart',
        number: 3,
        title: '3. Quickstart',
        shortTitle: 'Quickstart',
        groupId: 'group-getting-started',
        topNavGroup: 'getting-started',
      },
    ],
  },
  {
    id: 'group-core-architecture',
    label: 'Core Architecture',
    items: [
      {
        id: 'core-concepts',
        number: 4,
        title: '4. Core Concepts',
        shortTitle: 'Core Concepts',
        groupId: 'group-core-architecture',
        topNavGroup: 'getting-started',
      },
      {
        id: 'registering-tools',
        number: 5,
        title: '5. Registering Tools',
        shortTitle: 'Registering Tools',
        groupId: 'group-core-architecture',
        topNavGroup: 'getting-started',
      },
      {
        id: 'registering-agents-and-grants',
        number: 6,
        title: '6. Registering Agents & Grants',
        shortTitle: 'Registering Agents & Grants',
        groupId: 'group-core-architecture',
        topNavGroup: 'getting-started',
      },
      {
        id: 'evaluating-requests',
        number: 7,
        title: '7. Evaluating Requests',
        shortTitle: 'Evaluating Requests',
        groupId: 'group-core-architecture',
        topNavGroup: 'getting-started',
      },
      {
        id: 'understanding-results',
        number: 8,
        title: '8. Understanding Results',
        shortTitle: 'Understanding Results',
        groupId: 'group-core-architecture',
        topNavGroup: 'getting-started',
      },
    ],
  },
  {
    id: 'group-security-controls',
    label: 'Security Controls',
    items: [
      {
        id: 'path-constrained-tools',
        number: 9,
        title: '9. Path-Constrained Tools',
        shortTitle: 'Path-Constrained Tools',
        groupId: 'group-security-controls',
        topNavGroup: 'security-controls',
      },
      {
        id: 'destructive-tools-and-approval',
        number: 10,
        title: '10. Destructive Tools & Approval',
        shortTitle: 'Destructive Tools & Approval',
        groupId: 'group-security-controls',
        topNavGroup: 'security-controls',
      },
      {
        id: 'agent-credentials',
        number: 11,
        title: '11. Agent Credentials',
        shortTitle: 'Agent Credentials',
        groupId: 'group-security-controls',
        topNavGroup: 'security-controls',
      },
      {
        id: 'threat-detection',
        number: 12,
        title: '12. Threat Detection',
        shortTitle: 'Threat Detection',
        groupId: 'group-security-controls',
        topNavGroup: 'security-controls',
      },
      {
        id: 'tuning-the-policy',
        number: 13,
        title: '13. Tuning the Policy',
        shortTitle: 'Tuning the Policy',
        groupId: 'group-security-controls',
        topNavGroup: 'security-controls',
      },
    ],
  },
  {
    id: 'group-audit-operations',
    label: 'Audit & Operations',
    items: [
      {
        id: 'the-audit-log',
        number: 14,
        title: '14. The Audit Log',
        shortTitle: 'The Audit Log',
        groupId: 'group-audit-operations',
        topNavGroup: 'security-controls',
      },
      {
        id: 'advanced-topics',
        number: 15,
        title: '15. Advanced Topics',
        shortTitle: 'Advanced Topics',
        groupId: 'group-audit-operations',
        topNavGroup: 'security-controls',
      },
    ],
  },
  {
    id: 'group-reference',
    label: 'Reference',
    items: [
      {
        id: 'api-reference',
        number: 16,
        title: '16. API Reference',
        shortTitle: 'API Reference',
        groupId: 'group-reference',
        topNavGroup: 'api-reference',
      },
      {
        id: 'reason-and-error-codes',
        number: 17,
        title: '17. Reason & Error Codes',
        shortTitle: 'Reason & Error Codes',
        groupId: 'group-reference',
        topNavGroup: 'api-reference',
      },
      {
        id: 'known-limitations',
        number: 18,
        title: '18. Known Limitations',
        shortTitle: 'Known Limitations',
        groupId: 'group-reference',
        topNavGroup: 'api-reference',
      },
      {
        id: 'development-testing-and-ci',
        number: 19,
        title: '19. Development, Testing & CI',
        shortTitle: 'Development, Testing & CI',
        groupId: 'group-reference',
        topNavGroup: 'api-reference',
      },
      {
        id: 'project-status-naming-and-license',
        number: 20,
        title: '20. Project Status, Naming & License',
        shortTitle: 'Project Status, Naming & License',
        groupId: 'group-reference',
        topNavGroup: 'api-reference',
      },
    ],
  },
];

export const ALL_SECTIONS: SidebarItem[] = SIDEBAR_GROUPS.flatMap((g) => g.items);

export const ON_THIS_PAGE_ITEMS: TocItem[] = [
  // Section 1
  { id: 'introduction', label: '1. Introduction', level: 2, sectionId: 'introduction' },
  { id: 'intro-explore', label: 'Key Documentation Areas', level: 3, sectionId: 'introduction' },
  { id: 'intro-pipeline', label: 'Request Pipeline', level: 3, sectionId: 'introduction' },
  // Section 2
  {
    id: 'requirements-and-installation',
    label: '2. Requirements & Installation',
    level: 2,
    sectionId: 'requirements-and-installation',
  },
  {
    id: 'install-environment',
    label: 'Virtual Environment Setup',
    level: 3,
    sectionId: 'requirements-and-installation',
  },
  // Section 3
  { id: 'quickstart', label: '3. Quickstart', level: 2, sectionId: 'quickstart' },
  { id: 'the-full-example', label: 'The full example', level: 3, sectionId: 'quickstart' },
  // Section 4
  { id: 'core-concepts', label: '4. Core Concepts', level: 2, sectionId: 'core-concepts' },
  { id: 'core-concepts-pipeline', label: '4.1 The request pipeline', level: 3, sectionId: 'core-concepts' },
  { id: 'core-concepts-trust-model', label: '4.2 Trust model', level: 3, sectionId: 'core-concepts' },
  { id: 'core-concepts-default-deny', label: '4.3 Default deny', level: 3, sectionId: 'core-concepts' },
  { id: 'core-concepts-strict-validation', label: '4.4 Strict validation', level: 3, sectionId: 'core-concepts' },
  {
    id: 'core-concepts-decision-binding',
    label: '4.5 Decision binding & single use',
    level: 3,
    sectionId: 'core-concepts',
  },
  {
    id: 'core-concepts-audit-before-action',
    label: '4.6 Audit before action',
    level: 3,
    sectionId: 'core-concepts',
  },
  {
    id: 'core-concepts-decision-vs-outcome',
    label: '4.7 Decision vs. outcome',
    level: 3,
    sectionId: 'core-concepts',
  },
  // Section 5
  { id: 'registering-tools', label: '5. Registering Tools', level: 2, sectionId: 'registering-tools' },
  // Section 6
  {
    id: 'registering-agents-and-grants',
    label: '6. Registering Agents & Grants',
    level: 2,
    sectionId: 'registering-agents-and-grants',
  },
  {
    id: 'tool-grant',
    label: 'ToolGrant',
    level: 3,
    sectionId: 'registering-agents-and-grants',
  },
  // Section 7
  { id: 'evaluating-requests', label: '7. Evaluating Requests', level: 2, sectionId: 'evaluating-requests' },
  // Section 8
  { id: 'understanding-results', label: '8. Understanding Results', level: 2, sectionId: 'understanding-results' },
  // Section 9
  {
    id: 'path-constrained-tools',
    label: '9. Path-Constrained Tools',
    level: 2,
    sectionId: 'path-constrained-tools',
  },
  // Section 10
  {
    id: 'destructive-tools-and-approval',
    label: '10. Destructive Tools & Approval',
    level: 2,
    sectionId: 'destructive-tools-and-approval',
  },
  // Section 11
  { id: 'agent-credentials', label: '11. Agent Credentials', level: 2, sectionId: 'agent-credentials' },
  // Section 12
  { id: 'threat-detection', label: '12. Threat Detection', level: 2, sectionId: 'threat-detection' },
  {
    id: 'threat-detection-public-codes',
    label: '12.1 Public finding codes',
    level: 3,
    sectionId: 'threat-detection',
  },
  {
    id: 'threat-detection-rule-catalogue',
    label: '12.2 Rule catalogue',
    level: 3,
    sectionId: 'threat-detection',
  },
  {
    id: 'threat-detection-scan-limits',
    label: '12.3 Scan limits',
    level: 3,
    sectionId: 'threat-detection',
  },
  {
    id: 'threat-detection-behaviour',
    label: '12.4 Behaviour details',
    level: 3,
    sectionId: 'threat-detection',
  },
  {
    id: 'threat-detection-example',
    label: '12.5 Example',
    level: 3,
    sectionId: 'threat-detection',
  },
  {
    id: 'threat-detection-limitations',
    label: '12.6 What detection does not do',
    level: 3,
    sectionId: 'threat-detection',
  },
  // Section 13
  { id: 'tuning-the-policy', label: '13. Tuning the Policy', level: 2, sectionId: 'tuning-the-policy' },
  {
    id: 'tuning-policy-decision-order',
    label: 'Decision order',
    level: 3,
    sectionId: 'tuning-the-policy',
  },
  {
    id: 'tuning-policy-client-config',
    label: 'Client configuration: SentinelConfig',
    level: 3,
    sectionId: 'tuning-the-policy',
  },
  // Section 14
  { id: 'the-audit-log', label: '14. The Audit Log', level: 2, sectionId: 'the-audit-log' },
  { id: 'audit-log-event-types', label: '14.1 Event types', level: 3, sectionId: 'the-audit-log' },
  { id: 'audit-log-reading-events', label: '14.2 Reading events', level: 3, sectionId: 'the-audit-log' },
  { id: 'audit-event-fields', label: 'AuditEvent fields', level: 3, sectionId: 'the-audit-log' },
  {
    id: 'audit-log-stored-data',
    label: '14.3 What the audit stores',
    level: 3,
    sectionId: 'the-audit-log',
  },
  { id: 'audit-log-integrity', label: '14.4 Integrity', level: 3, sectionId: 'the-audit-log' },
  { id: 'audit-log-masking', label: '14.5 Masking', level: 3, sectionId: 'the-audit-log' },
  { id: 'audit-log-older-databases', label: '14.6 Older databases', level: 3, sectionId: 'the-audit-log' },
  // Section 15
  { id: 'advanced-topics', label: '15. Advanced Topics', level: 2, sectionId: 'advanced-topics' },
  {
    id: 'advanced-topics-duplicate-call-guard',
    label: '15.1 Duplicate-call guard',
    level: 3,
    sectionId: 'advanced-topics',
  },
  {
    id: 'advanced-topics-single-use-decisions',
    label: '15.2 Single-use decisions',
    level: 3,
    sectionId: 'advanced-topics',
  },
  {
    id: 'advanced-topics-failure-semantics',
    label: '15.3 Failure semantics',
    level: 3,
    sectionId: 'advanced-topics',
  },
  {
    id: 'advanced-topics-closing-client',
    label: '15.4 Closing the client',
    level: 3,
    sectionId: 'advanced-topics',
  },
  {
    id: 'advanced-topics-in-memory-audit',
    label: '15.5 In-memory audit',
    level: 3,
    sectionId: 'advanced-topics',
  },
  { id: 'advanced-topics-async', label: '15.6 Async', level: 3, sectionId: 'advanced-topics' },
  // Section 16
  { id: 'api-reference', label: '16. API Reference', level: 2, sectionId: 'api-reference' },
  {
    id: 'api-reference-sentinel-client',
    label: 'SentinelClient',
    level: 3,
    sectionId: 'api-reference',
  },
  {
    id: 'api-reference-models',
    label: 'Config & Data Models',
    level: 3,
    sectionId: 'api-reference',
  },
  { id: 'api-reference-exceptions', label: 'Exceptions', level: 3, sectionId: 'api-reference' },
  // Section 17
  {
    id: 'reason-and-error-codes',
    label: '17. Reason & Error Codes',
    level: 2,
    sectionId: 'reason-and-error-codes',
  },
  // Section 18
  { id: 'known-limitations', label: '18. Known Limitations', level: 2, sectionId: 'known-limitations' },
  // Section 19
  {
    id: 'development-testing-and-ci',
    label: '19. Development, Testing & CI',
    level: 2,
    sectionId: 'development-testing-and-ci',
  },
  // Section 20
  {
    id: 'project-status-naming-and-license',
    label: '20. Project Status, Naming & License',
    level: 2,
    sectionId: 'project-status-naming-and-license',
  },
];
