import rawRows from "./data.json";

export type ImportedCsvRow = {
  id: number;
  stat_date: string;
  external_object_id: string | number;
  external_object_name: string;
  external_object_type: "account" | "campaign";
  account_id: number | string;
  cost: number | null;
  impressions: number | null;
  clicks: number | null;
  conversions: number | null;
  source: string;
  group_name: string | null;
  group_value: string | null;
  created_date: string;
  updated_date: string;
  group_name_n: string | null;
  group_value_n: string | null;
  parent_object_type: string | null;
  parent_object_id: string | number | null;
  meta_value: string | null;
};

export type ImportedAccountInput = {
  externalId: string;
  name: string;
  csvSource: string;
};

export type ImportedCampaignInput = {
  externalId: string;
  accountExternalId: string;
  name: string;
};

export type ImportedStatSnapshot = {
  accountExternalId: string;
  campaignExternalId: string | null;
  externalObjectId: string;
  externalObjectName: string;
  externalObjectType: "ACCOUNT" | "CAMPAIGN";
  detectedAt: Date;
  source: string;
  cost: number | null;
  impressions: number | null;
  clicks: number | null;
  conversions: number | null;
  groupName: string | null;
  groupValue: string | null;
  groupNameN: string | null;
  groupValueN: string | null;
  parentObjectType: string | null;
  parentObjectId: string | null;
  metaValue: string | null;
  last7Impressions: number | null;
  prev7Impressions: number | null;
  last7Clicks: number | null;
  prev7Clicks: number | null;
  last7Cost: number | null;
  prev7Cost: number | null;
  last7Conversions: number | null;
  prev7Conversions: number | null;
};

type MetricWindow = {
  cost: number | null;
  impressions: number | null;
  clicks: number | null;
  conversions: number | null;
};

function loadRows(): ImportedCsvRow[] {
  return rawRows as unknown as ImportedCsvRow[];
}

function parseDate(value: string) {
  return new Date(`${value}T00:00:00Z`);
}

function addUtcDays(date: Date, days: number) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

function isWithinWindow(candidate: string, start: Date, end: Date) {
  const date = parseDate(candidate);
  return date >= start && date <= end;
}

function sumWindow(rows: ImportedCsvRow[]): MetricWindow {
  if (rows.length === 0) {
    return {
      cost: null,
      impressions: null,
      clicks: null,
      conversions: null
    };
  }

  return rows.reduce<MetricWindow>(
    (acc, row) => ({
      cost: (acc.cost ?? 0) + (row.cost ?? 0),
      impressions: (acc.impressions ?? 0) + (row.impressions ?? 0),
      clicks: (acc.clicks ?? 0) + (row.clicks ?? 0),
      conversions: (acc.conversions ?? 0) + (row.conversions ?? 0)
    }),
    {
      cost: 0,
      impressions: 0,
      clicks: 0,
      conversions: 0
    }
  );
}

function dedupeByKey<T>(items: T[], keyFn: (item: T) => string) {
  const map = new Map<string, T>();
  for (const item of items) {
    map.set(keyFn(item), item);
  }
  return [...map.values()];
}

function toExternalId(value: string | number) {
  return String(value);
}

export function buildImportedAccounts(rows: ImportedCsvRow[]): ImportedAccountInput[] {
  return dedupeByKey(
    rows
      .filter((row) => row.external_object_type === "account")
      .map((row) => ({
        externalId: toExternalId(row.external_object_id),
        name: row.external_object_name,
        csvSource: row.source
      })),
    (item) => item.externalId
  );
}

export function buildImportedCampaigns(rows: ImportedCsvRow[]): ImportedCampaignInput[] {
  return dedupeByKey(
    rows
      .filter((row) => row.external_object_type === "campaign")
      .map((row) => {
        if (!row.parent_object_id) {
          throw new Error(`Campaign row ${row.id} is missing parent_object_id.`);
        }

        return {
          externalId: toExternalId(row.external_object_id),
          accountExternalId: toExternalId(row.parent_object_id),
          name: row.external_object_name
        };
      }),
    (item) => item.externalId
  );
}

export function buildImportedStatSnapshots(rows: ImportedCsvRow[]): ImportedStatSnapshot[] {
  const grouped = new Map<string, ImportedCsvRow[]>();

  for (const row of rows) {
    const key = `${row.external_object_type}:${row.external_object_id}`;
    const existing = grouped.get(key) ?? [];
    existing.push(row);
    grouped.set(key, existing);
  }

  const snapshots: ImportedStatSnapshot[] = [];

  for (const groupRows of grouped.values()) {
    const ordered = [...groupRows].sort(
      (left, right) => parseDate(left.stat_date).getTime() - parseDate(right.stat_date).getTime()
    );

    for (const row of ordered) {
      const detectedAt = parseDate(row.stat_date);
      const last7Start = addUtcDays(detectedAt, -6);
      const prev7Start = addUtcDays(detectedAt, -13);
      const prev7End = addUtcDays(detectedAt, -7);

      const last7Rows = ordered.filter((candidate) =>
        isWithinWindow(candidate.stat_date, last7Start, detectedAt)
      );
      const prev7Rows = ordered.filter((candidate) =>
        isWithinWindow(candidate.stat_date, prev7Start, prev7End)
      );

      const last7 = sumWindow(last7Rows);
      const prev7 = sumWindow(prev7Rows);

      snapshots.push({
        accountExternalId: row.external_object_type === "account"
          ? toExternalId(row.external_object_id)
          : toExternalId(row.parent_object_id ?? row.external_object_id),
        campaignExternalId: row.external_object_type === "campaign" ? toExternalId(row.external_object_id) : null,
        externalObjectId: toExternalId(row.external_object_id),
        externalObjectName: row.external_object_name,
        externalObjectType:
          row.external_object_type === "account" ? "ACCOUNT" : "CAMPAIGN",
        detectedAt,
        source: row.source,
        cost: row.cost,
        impressions: row.impressions,
        clicks: row.clicks,
        conversions: row.conversions,
        groupName: row.group_name,
        groupValue: row.group_value,
        groupNameN: row.group_name_n,
        groupValueN: row.group_value_n,
        parentObjectType: row.parent_object_type,
        parentObjectId: row.parent_object_id == null ? null : toExternalId(row.parent_object_id),
        metaValue: row.meta_value,
        last7Impressions: last7.impressions,
        prev7Impressions: prev7Rows.length > 0 ? prev7.impressions : null,
        last7Clicks: last7.clicks,
        prev7Clicks: prev7Rows.length > 0 ? prev7.clicks : null,
        last7Cost: last7.cost,
        prev7Cost: prev7Rows.length > 0 ? prev7.cost : null,
        last7Conversions: last7.conversions,
        prev7Conversions: prev7Rows.length > 0 ? prev7.conversions : null
      });
    }
  }

  return snapshots;
}

export function loadImportedRows() {
  return loadRows();
}
