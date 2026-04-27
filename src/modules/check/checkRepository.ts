import { CheckStatus, CheckTrigger, LogLevel, Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import type { CheckCampaignInput } from "./checkEngine";
import type { CheckIssueDraft } from "./checkEngine";

type LatestStats = CheckCampaignInput["latestStats"];

export type AccountForChecks = {
  accountId: string;
  accountName: string;
  campaigns: Array<{
    campaignId: string;
    campaignName: string;
    latestStats: LatestStats;
  }>;
};

export async function getAccountsForChecks(): Promise<AccountForChecks[]> {
  const accounts = await prisma.account.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      campaigns: {
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          stats: {
            orderBy: { detectedAt: "desc" },
            take: 1,
            select: {
              detectedAt: true,
              last7Impressions: true,
              prev7Impressions: true,
              last7Clicks: true,
              prev7Clicks: true,
              last7Cost: true,
              prev7Cost: true,
              last7Conversions: true,
              prev7Conversions: true
            }
          }
        }
      }
    }
  });

  return accounts.map((account) => ({
    accountId: account.id,
    accountName: account.name,
    campaigns: account.campaigns.map((campaign) => ({
      campaignId: campaign.id,
      campaignName: campaign.name,
      latestStats: campaign.stats[0] ?? null
    }))
  }));
}

export async function createAccountCheck(input: {
  accountId: string;
  trigger: CheckTrigger;
}) {
  return prisma.accountCheck.create({
    data: {
      accountId: input.accountId,
      triggeredBy: input.trigger,
      status: CheckStatus.RUNNING
    },
    select: {
      id: true
    }
  });
}

export async function createIssues(input: {
  accountId: string;
  accountCheckId: string;
  campaignId: string;
  issues: CheckIssueDraft[];
}) {
  if (input.issues.length === 0) {
    return 0;
  }

  await prisma.issue.createMany({
    data: input.issues.map((issue) => ({
      accountId: input.accountId,
      campaignId: input.campaignId,
      accountCheckId: input.accountCheckId,
      rule: issue.rule,
      severity: issue.severity,
      message: issue.message,
      currentValue: issue.currentValue,
      previousValue: issue.previousValue,
      details: issue.details as Prisma.InputJsonValue,
      detectedAt: new Date()
    }))
  });

  return input.issues.length;
}

export async function appendAccountLog(input: {
  accountId: string;
  accountCheckId: string;
  level: LogLevel;
  message: string;
  meta?: Record<string, unknown>;
}) {
  await prisma.accountLog.create({
    data: {
      accountId: input.accountId,
      accountCheckId: input.accountCheckId,
      level: input.level,
      message: input.message,
      meta: input.meta ? (input.meta as Prisma.InputJsonValue) : undefined
    }
  });
}

export async function finishAccountCheck(input: {
  accountCheckId: string;
  status: CheckStatus;
  summary: Record<string, unknown>;
}) {
  await prisma.accountCheck.update({
    where: {
      id: input.accountCheckId
    },
    data: {
      status: input.status,
      finishedAt: new Date(),
      summary: input.summary as Prisma.InputJsonValue
    }
  });
}
