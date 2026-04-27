// --- Accounts --- //

export type DashboardAccountRow = {
  id: string;
  name: string;
  status: string;
  campaigns: number;
  issues: number;
  latestCheck: { status: string; finishedAt: Date | null } | null;
};

export type AccountsListRow = {
  id: string;
  name: string;
  status: string;
  externalId: string | null;
  campaigns: number;
  issues: number;
  latestCheckStatus: string | null;
  latestCheckDate: Date | null;
};

// --- Details --- //

export type AccountIssueRow = {
  id: string;
  rule: string;
  severity: string;
  trigger: string;
  message: string;
  currentValue: number | null;
  previousValue: number | null;
  detectedAt: Date;
  campaignName: string;
};

export type AccountCheckRow = {
  id: string;
  status: string;
  trigger: string;
  startedAt: Date;
  finishedAt: Date | null;
};

// --- Check Runs --- //

export type CheckRow = {
  id: string;
  accountId: string;
  accountName: string;
  status: string;
  trigger: string;
  startedAt: Date;
  finishedAt: Date | null;
  issues: number;
  logs: number;
};

// --- Global Issues List --- //

export type IssueRow = {
  id: string;
  detectedAt: Date;
  accountId: string;
  accountName: string;
  campaignName: string;
  rule: string;
  severity: string;
  trigger: string;
  message: string;
  currentValue: number | null;
  previousValue: number | null;
};
