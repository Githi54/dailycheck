import { CheckStatus, IssueSeverity } from "@prisma/client";

export type CampaignStatsSnapshot = {
  detectedAt: Date;
  last7Impressions: number | null;
  prev7Impressions: number | null;
  last7Clicks: number | null;
  prev7Clicks: number | null;
  last7Cost: number | null;
  prev7Cost: number | null;
  last7Conversions: number | null;
  prev7Conversions: number | null;
};

export type CheckCampaignInput = {
  accountId: string;
  accountName: string;
  campaignId: string;
  campaignName: string;
  latestStats: CampaignStatsSnapshot | null;
};

export type CheckIssueDraft = {
  rule:
    | "CTR_DECREASE"
    | "IMPRESSIONS_DECREASE"
    | "CPC_INCREASE"
    | "CONVERSIONS_DECREASE"
    | "COST_PER_CONVERSION_INCREASE";
  severity: IssueSeverity;
  message: string;
  currentValue: number | null;
  previousValue: number | null;
  details: Record<string, unknown>;
};

export type CheckCampaignResult = {
  campaignId: string;
  campaignName: string;
  status: CheckStatus;
  issues: CheckIssueDraft[];
};

function ratio(numerator: number | null | undefined, denominator: number | null | undefined) {
  // Edge case: division by zero when impressions, clicks, or conversions are 0.
  // Edge case: null values from CSV import should be normalized before reaching this layer.
  if (numerator == null || denominator == null || denominator === 0) {
    return null;
  }

  return numerator / denominator;
}

function formatPercent(value: number | null) {
  if (value == null) {
    return "n/a";
  }

  return `${(value * 100).toFixed(2)}%`;
}

function buildIssue(input: {
  rule: CheckIssueDraft["rule"];
  severity: IssueSeverity;
  message: string;
  currentValue: number | null;
  previousValue: number | null;
  campaignId: string;
  campaignName: string;
}): CheckIssueDraft {
  return {
    rule: input.rule,
    severity: input.severity,
    message: input.message,
    currentValue: input.currentValue,
    previousValue: input.previousValue,
    details: {
      campaignId: input.campaignId,
      campaignName: input.campaignName
    }
  };
}

export function checkCampaign(input: CheckCampaignInput): CheckCampaignResult {
  const stats = input.latestStats;

  if (!stats) {
    // Edge case: missing prev_7_days should be tracked as a skipped comparison, not a hard failure.
    return {
      campaignId: input.campaignId,
      campaignName: input.campaignName,
      status: CheckStatus.PASSED,
      issues: []
    };
  }

  const issues: CheckIssueDraft[] = [];

  const currentCtr = ratio(stats.last7Clicks, stats.last7Impressions);
  const previousCtr = ratio(stats.prev7Clicks, stats.prev7Impressions);
  if (currentCtr != null && previousCtr != null && currentCtr < previousCtr) {
    issues.push(
      buildIssue({
        rule: "CTR_DECREASE",
        severity: IssueSeverity.HIGH,
        message: `CTR decreased from ${formatPercent(previousCtr)} to ${formatPercent(currentCtr)}.`,
        currentValue: currentCtr,
        previousValue: previousCtr,
        campaignId: input.campaignId,
        campaignName: input.campaignName
      })
    );
  }

  const currentImpressions = stats.last7Impressions;
  const previousImpressions = stats.prev7Impressions;
  if (
    currentImpressions != null &&
    previousImpressions != null &&
    currentImpressions < previousImpressions
  ) {
    issues.push(
      buildIssue({
        rule: "IMPRESSIONS_DECREASE",
        severity: IssueSeverity.MEDIUM,
        message: `Impressions decreased from ${previousImpressions} to ${currentImpressions}.`,
        currentValue: currentImpressions,
        previousValue: previousImpressions,
        campaignId: input.campaignId,
        campaignName: input.campaignName
      })
    );
  }

  const currentCpc = ratio(stats.last7Cost, stats.last7Clicks);
  const previousCpc = ratio(stats.prev7Cost, stats.prev7Clicks);
  if (currentCpc != null && previousCpc != null && currentCpc > previousCpc) {
    issues.push(
      buildIssue({
        rule: "CPC_INCREASE",
        severity: IssueSeverity.HIGH,
        message: `CPC increased from ${previousCpc.toFixed(2)} to ${currentCpc.toFixed(2)}.`,
        currentValue: currentCpc,
        previousValue: previousCpc,
        campaignId: input.campaignId,
        campaignName: input.campaignName
      })
    );
  }

  const currentConversions = stats.last7Conversions;
  const previousConversions = stats.prev7Conversions;
  if (
    currentConversions != null &&
    previousConversions != null &&
    currentConversions < previousConversions
  ) {
    issues.push(
      buildIssue({
        rule: "CONVERSIONS_DECREASE",
        severity: IssueSeverity.HIGH,
        message: `Conversions decreased from ${previousConversions} to ${currentConversions}.`,
        currentValue: currentConversions,
        previousValue: previousConversions,
        campaignId: input.campaignId,
        campaignName: input.campaignName
      })
    );
  }

  const currentCostPerConversion = ratio(stats.last7Cost, stats.last7Conversions);
  const previousCostPerConversion = ratio(stats.prev7Cost, stats.prev7Conversions);
  if (
    currentCostPerConversion != null &&
    previousCostPerConversion != null &&
    currentCostPerConversion > previousCostPerConversion
  ) {
    issues.push(
      buildIssue({
        rule: "COST_PER_CONVERSION_INCREASE",
        severity: IssueSeverity.HIGH,
        message: `Cost per conversion increased from ${previousCostPerConversion.toFixed(2)} to ${currentCostPerConversion.toFixed(2)}.`,
        currentValue: currentCostPerConversion,
        previousValue: previousCostPerConversion,
        campaignId: input.campaignId,
        campaignName: input.campaignName
      })
    );
  }

  return {
    campaignId: input.campaignId,
    campaignName: input.campaignName,
    status: issues.length > 0 ? CheckStatus.FAILED : CheckStatus.PASSED,
    issues
  };
}

export function runChecks(campaigns: CheckCampaignInput[]): CheckCampaignResult[] {
  return campaigns.map((campaign) => checkCampaign(campaign));
}
