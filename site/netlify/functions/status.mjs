// GET /api/status  →  whether asking is switched on, and today's spend vs the cap (password required for spend).
import { checkSetup, json, spentToday, dailyBudget } from "../lib/core.mjs";

export default async (req) => {
  const denied = checkSetup(req);
  if (denied) {
    const { error } = await denied.json();
    return json(denied.status === 401 ? 401 : 200, { ready: false, error });
  }
  let spent = null;
  try { spent = await spentToday(); } catch { /* shown as unknown */ }
  return json(200, { ready: true, spentUsd: spent, budgetUsd: dailyBudget() });
};

export const config = { path: "/api/status" };
