import { CheckTrigger } from "@prisma/client";
import { prisma } from "../lib/prisma";
import {
  buildImportedAccounts,
  buildImportedCampaigns,
  buildImportedStatSnapshots,
  loadImportedRows
} from "./csvImport";
import { runCheckService } from "../modules/check/checkService";

async function main() {
  const existingAccounts = await prisma.account.count();

  if (existingAccounts > 0) {
    console.log("Seed skipped: data already exists.");
    return;
  }

  const rows = loadImportedRows();
  const accounts = buildImportedAccounts(rows);
  const campaigns = buildImportedCampaigns(rows);
  const statSnapshots = buildImportedStatSnapshots(rows);

  for (const account of accounts) {
    await prisma.account.create({
      data: {
        externalId: account.externalId,
        name: account.name,
        status: "ACTIVE",
        csvSource: account.csvSource
      }
    });
  }

  const accountRecords = await prisma.account.findMany({
    select: {
      id: true,
      externalId: true
    }
  });

  const accountIdByExternalId = new Map(
    accountRecords.map((record) => [record.externalId, record.id] as const)
  );

  for (const campaign of campaigns) {
    const accountId = accountIdByExternalId.get(campaign.accountExternalId);

    if (!accountId) {
      throw new Error(`Missing account for campaign ${campaign.externalId}.`);
    }

    await prisma.campaign.create({
      data: {
        externalId: campaign.externalId,
        accountId,
        name: campaign.name,
        status: "ACTIVE"
      }
    });
  }

  const campaignRecords = await prisma.campaign.findMany({
    select: {
      id: true,
      externalId: true
    }
  });

  const campaignIdByExternalId = new Map(
    campaignRecords.map((record) => [record.externalId, record.id] as const)
  );

  await prisma.stats.createMany({
    data: statSnapshots.map((snapshot) => {
      const accountId = accountIdByExternalId.get(snapshot.accountExternalId);

      if (!accountId) {
        throw new Error(`Missing account mapping for ${snapshot.accountExternalId}.`);
      }

      const campaignId = snapshot.campaignExternalId
        ? campaignIdByExternalId.get(snapshot.campaignExternalId) ?? null
        : null;

      if (snapshot.campaignExternalId && !campaignId) {
        throw new Error(`Missing campaign mapping for ${snapshot.campaignExternalId}.`);
      }

      return {
        accountId,
        campaignId,
        externalObjectId: snapshot.externalObjectId,
        externalObjectName: snapshot.externalObjectName,
        externalObjectType: snapshot.externalObjectType,
        detectedAt: snapshot.detectedAt,
        source: snapshot.source,
        cost: snapshot.cost,
        impressions: snapshot.impressions,
        clicks: snapshot.clicks,
        conversions: snapshot.conversions,
        groupName: snapshot.groupName,
        groupValue: snapshot.groupValue,
        groupNameN: snapshot.groupNameN,
        groupValueN: snapshot.groupValueN,
        parentObjectType: snapshot.parentObjectType,
        parentObjectId: snapshot.parentObjectId,
        metaValue: snapshot.metaValue,
        last7Impressions: snapshot.last7Impressions,
        prev7Impressions: snapshot.prev7Impressions,
        last7Clicks: snapshot.last7Clicks,
        prev7Clicks: snapshot.prev7Clicks,
        last7Cost: snapshot.last7Cost,
        prev7Cost: snapshot.prev7Cost,
        last7Conversions: snapshot.last7Conversions,
        prev7Conversions: snapshot.prev7Conversions
      };
    })
  });

  const summary = await runCheckService(CheckTrigger.SEED);

  console.log("Seed completed from local data.json.");
  console.log(
    `Accounts: ${accounts.length}, campaigns: ${campaigns.length}, stats: ${statSnapshots.length}, checks: ${summary.checksCreated}, issues: ${summary.issuesCreated}`
  );
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
