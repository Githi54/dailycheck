import { prisma } from "../lib/prisma";
import {
  buildImportedAccounts,
  buildImportedCampaigns,
  buildImportedStatSnapshots,
  loadImportedRows
} from "./csvImport";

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

  console.log(`Seeding ${accounts.length} accounts...`);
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
    select: { id: true, externalId: true }
  });

  const accountIdByExternalId = new Map(
    accountRecords.map((record) => [record.externalId, record.id] as const)
  );

  console.log(`Seeding ${campaigns.length} campaigns...`);
  for (const campaign of campaigns) {
    const accountId = accountIdByExternalId.get(campaign.accountExternalId);
    if (!accountId) continue;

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
    select: { id: true, externalId: true }
  });

  const campaignIdByExternalId = new Map(
    campaignRecords.map((record) => [record.externalId, record.id] as const)
  );

  console.log(`Seeding ${statSnapshots.length} stat snapshots...`);
  await prisma.stats.createMany({
    data: statSnapshots.map((snapshot) => {
      const accountId = accountIdByExternalId.get(snapshot.accountExternalId);
      const campaignId = snapshot.campaignExternalId
        ? campaignIdByExternalId.get(snapshot.campaignExternalId) ?? null
        : null;

      return {
        accountId: accountId!,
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

  console.log("Seed completed. Run your n8n workflow to generate the first set of issues.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
