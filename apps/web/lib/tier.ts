export interface TierConfig {
  plan: "free" | "indie" | "pro";
  pdfLimit: number;
  templateLimit: number;
  retentionDays: number;
}

const tiers: Record<string, TierConfig> = {
  free: {
    plan: "free",
    pdfLimit: 50,
    templateLimit: 3,
    retentionDays: 7,
  },
  indie: {
    plan: "indie",
    pdfLimit: 2000,
    templateLimit: 20,
    retentionDays: 30,
  },
  pro: {
    plan: "pro",
    pdfLimit: 50000,
    templateLimit: Infinity,
    retentionDays: 90,
  },
};

export function getTier(plan: string): TierConfig {
  return tiers[plan] ?? tiers.free;
}
