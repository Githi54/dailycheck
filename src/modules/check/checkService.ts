import { CheckStatus, CheckTrigger, LogLevel } from "@prisma/client";
import { runChecks, type CheckCampaignInput } from "./checkEngine";
import {
  appendAccountLog,
  createAccountCheck,
  createIssues,
  finishAccountCheck,
  getAccountsForChecks
} from "./checkRepository";

export type RunChecksSummary = {
  trigger: CheckTrigger;
  startedAt: string;
  finishedAt: string;
  accountsProcessed: number;
  checksCreated: number;
  passedChecks: number;
  failedChecks: number;
  issuesCreated: number;
};

export async function runCheckService(
  trigger: CheckTrigger = CheckTrigger.MANUAL
): Promise<RunChecksSummary> {
  const startedAt = new Date();
  const accounts = await getAccountsForChecks();

  let checksCreated = 0;
  let passedChecks = 0;
  let failedChecks = 0;
  let issuesCreated = 0;

  for (const account of accounts) {
    const accountCheck = await createAccountCheck({
      accountId: account.accountId,
      trigger
    });

    checksCreated += 1;

    await appendAccountLog({
      accountId: account.accountId,
      accountCheckId: accountCheck.id,
      level: LogLevel.INFO,
      message: `Started ${trigger.toLowerCase()} check for ${account.accountName}.`,
      meta: {
        campaigns: account.campaigns.length
      }
    });

    const campaignResults = runChecks(
      account.campaigns.map(
        (campaign): CheckCampaignInput => ({
          accountId: account.accountId,
          accountName: account.accountName,
          campaignId: campaign.campaignId,
          campaignName: campaign.campaignName,
          latestStats: campaign.latestStats
        })
      )
    );

    let issuesForAccount = 0;

    for (const campaign of account.campaigns) {
      if (campaign.latestStats == null) {
        await appendAccountLog({
          accountId: account.accountId,
          accountCheckId: accountCheck.id,
          level: LogLevel.WARN,
          message: `Campaign ${campaign.campaignName} has no stats snapshot yet.`,
          meta: {
            campaignId: campaign.campaignId
          }
        });
      }
    }

    for (const result of campaignResults) {
      issuesForAccount += await createIssues({
        accountId: account.accountId,
        accountCheckId: accountCheck.id,
        campaignId: result.campaignId,
        issues: result.issues
      });
    }

    issuesCreated += issuesForAccount;

    const totalConversions = account.campaigns.reduce((sum, c) => {
      return sum + (c.latestStats?.last7Conversions ?? 0);
    }, 0);

    const accountStatus =
      totalConversions === 0 ? CheckStatus.FAILED : CheckStatus.PASSED;

    if (accountStatus === CheckStatus.PASSED) {
      passedChecks += 1;
    } else {
      failedChecks += 1;
    }

    await finishAccountCheck({
      accountCheckId: accountCheck.id,
      status: accountStatus,
      summary: {
        trigger,
        campaignsReviewed: campaignResults.length,
        issuesFound: issuesForAccount
      }
    });

    await appendAccountLog({
      accountId: account.accountId,
      accountCheckId: accountCheck.id,
      level: accountStatus === CheckStatus.PASSED ? LogLevel.INFO : LogLevel.WARN,
      message: `Finished check with ${issuesForAccount} issue(s).`,
      meta: {
        status: accountStatus,
        campaignsReviewed: campaignResults.length
      }
    });
  }

  const finishedAt = new Date();

  return {
    trigger,
    startedAt: startedAt.toISOString(),
    finishedAt: finishedAt.toISOString(),
    accountsProcessed: accounts.length,
    checksCreated,
    passedChecks,
    failedChecks,
    issuesCreated
  };
}

export { checkCampaign, runChecks } from "./checkEngine";
