export type Organization = {
  id: string;
  name: string;
  planType: string;
  samlEnabled: boolean;
  smtpConfigured: boolean;
  usernamePasswordEnabled: boolean;
  domains: string[];
};

export type Team = {
  id: string;
  name: string;
  usersCount: number;
  isDefaultTeam: boolean;
};

export type User = {
  id: string;
  username: string;
  email: string;
  role: string;
  active: boolean;
  verified: boolean;
  team?: {
    id: string;
    name: string;
  } | null;
};

export type UsageBucket = {
  from: string;
  to: string;
  activeUsers: number;
  codeCompletions?: {
    completions: number;
    charsCompleted: number;
    keystrokes: number;
    lines: number;
  };
  chat?: {
    messages: number;
    linesAdded: number;
  };
  agent?: {
    messages: number;
    linesAdded: number;
    linesAddedAccepted: number;
    linesRemoved: number;
    linesRemovedAccepted: number;
  };
  ides?: string;
  languages?: string;
};

export type OrganizationUsageResponse = {
  organizationId: string;
  from: string;
  to: string;
  usage: {
    granularity: string;
    data: UsageBucket[];
  };
};

export type AgentUsageBucket = {
  from: string;
  to: string;
  activeUsers: number;
  totalTokensConsumed: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  totalCost: number;
};

export type OrganizationAgentUsageResponse = {
  organizationId: string;
  from: string;
  to: string;
  usage: {
    granularity: string;
    data: AgentUsageBucket[];
  };
};
